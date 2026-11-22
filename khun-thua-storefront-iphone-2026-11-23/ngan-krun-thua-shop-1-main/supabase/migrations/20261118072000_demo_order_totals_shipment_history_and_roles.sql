BEGIN;

CREATE OR REPLACE FUNCTION public.import_channel_order(
  p_channel text,
  p_external_id text,
  p_customer_name text,
  p_lines jsonb,
  p_note text DEFAULT NULL::text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_order_id uuid;
  v_order_code text;
  v_line jsonb;
  v_product public.products%rowtype;
  v_qty integer;
  v_unit_price numeric;
  v_total numeric := 0;
BEGIN
  IF nullif(trim(p_channel), '') IS NULL OR length(p_channel) > 100 THEN
    RAISE EXCEPTION 'ระบุช่องทางขายไม่ถูกต้อง';
  END IF;
  IF nullif(trim(p_external_id), '') IS NULL OR length(p_external_id) > 120 THEN
    RAISE EXCEPTION 'ระบุเลขออเดอร์จากช่องทางขาย';
  END IF;
  IF p_lines IS NULL OR jsonb_typeof(p_lines) <> 'array' THEN
    RAISE EXCEPTION 'รายการสินค้าไม่ถูกต้อง';
  END IF;
  IF jsonb_array_length(p_lines) NOT BETWEEN 1 AND 50 THEN
    RAISE EXCEPTION 'รายการสินค้าไม่ถูกต้อง';
  END IF;
  IF nullif(trim(p_customer_name), '') IS NULL OR length(p_customer_name) > 120 THEN
    RAISE EXCEPTION 'ระบุชื่อลูกค้า';
  END IF;
  IF EXISTS (
    SELECT 1
    FROM public.sales_orders
    WHERE channel = trim(p_channel)
      AND channel_order_id = trim(p_external_id)
  ) THEN
    RAISE EXCEPTION 'ออเดอร์จากช่องทางนี้ถูกนำเข้าแล้ว';
  END IF;

  v_order_code := 'IMP-' || to_char(clock_timestamp() AT TIME ZONE 'Asia/Bangkok', 'YYMMDD-HH24MISS')
    || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5));

  INSERT INTO public.sales_orders(
    order_code, customer_name, channel, channel_order_id, status, payment_status, note
  )
  VALUES (
    v_order_code, trim(p_customer_name), trim(p_channel), trim(p_external_id),
    'pending', 'pending', p_note
  )
  RETURNING id INTO v_order_id;

  FOR v_line IN SELECT value FROM jsonb_array_elements(p_lines)
  LOOP
    IF (v_line->>'product_id') IS NULL
       OR coalesce(v_line->>'quantity', '') !~ '^[1-9][0-9]{0,3}$' THEN
      RAISE EXCEPTION 'รายการสินค้าไม่ถูกต้อง';
    END IF;
    IF coalesce(v_line->>'unit_price', '') <> ''
       AND (v_line->>'unit_price') !~ '^[0-9]+([.][0-9]{1,4})?$' THEN
      RAISE EXCEPTION 'ราคาสินค้าไม่ถูกต้อง';
    END IF;

    v_qty := (v_line->>'quantity')::integer;
    SELECT * INTO v_product
    FROM public.products
    WHERE id = (v_line->>'product_id')::uuid
      AND is_active = true;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'พบสินค้าที่ไม่มีอยู่หรือปิดใช้งาน';
    END IF;

    v_unit_price := coalesce(nullif(v_line->>'unit_price', '')::numeric, v_product.demo_price);
    IF v_unit_price IS NULL OR v_unit_price <= 0 THEN
      RAISE EXCEPTION 'ราคาสินค้าต้องมากกว่า 0';
    END IF;

    INSERT INTO public.sales_order_lines(order_id, product_id, quantity, unit_price)
    VALUES (v_order_id, v_product.id, v_qty, v_unit_price);
    v_total := v_total + (v_qty * v_unit_price);
  END LOOP;

  UPDATE public.sales_orders
  SET total_amount = v_total, updated_at = now()
  WHERE id = v_order_id;

  RETURN jsonb_build_object(
    'success', true,
    'order_id', v_order_id,
    'order_code', v_order_code,
    'channel_order_id', trim(p_external_id),
    'status', 'pending',
    'total_amount', v_total
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.set_order_shipping(
  p_order_id uuid,
  p_carrier text,
  p_tracking text,
  p_delivered boolean DEFAULT false
)
RETURNS void
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
DECLARE
  v_order public.sales_orders%rowtype;
  v_carrier text;
  v_tracking text;
BEGIN
  SELECT * INTO v_order
  FROM public.sales_orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'ไม่พบคำสั่งซื้อ';
  END IF;
  IF v_order.status NOT IN ('shipped', 'completed') THEN
    RAISE EXCEPTION 'บันทึกขนส่งได้เมื่อจ่ายสินค้าออกแล้วเท่านั้น';
  END IF;

  v_carrier := coalesce(nullif(trim(p_carrier), ''), nullif(trim(v_order.carrier), ''), 'ไม่ระบุ');
  v_tracking := coalesce(nullif(trim(p_tracking), ''), v_order.tracking_number);

  UPDATE public.sales_orders
  SET carrier = v_carrier,
      tracking_number = v_tracking,
      shipped_at = coalesce(shipped_at, now()),
      status = CASE WHEN p_delivered THEN 'completed' ELSE status END,
      delivered_at = CASE WHEN p_delivered THEN coalesce(delivered_at, now()) ELSE delivered_at END,
      updated_at = now()
  WHERE id = p_order_id;

  IF NOT EXISTS (
    SELECT 1 FROM public.shipment_events
    WHERE order_id = p_order_id
      AND status = 'shipped'
      AND tracking_number IS NOT DISTINCT FROM v_tracking
  ) THEN
    INSERT INTO public.shipment_events(
      order_id, carrier, tracking_number, status, event_note, created_by
    )
    VALUES (
      p_order_id, v_carrier, v_tracking, 'shipped', 'บันทึกการจัดส่ง (สถานะสาธิต)', auth.uid()
    );
  END IF;

  IF p_delivered AND NOT EXISTS (
    SELECT 1 FROM public.shipment_events
    WHERE order_id = p_order_id
      AND status = 'delivered'
      AND tracking_number IS NOT DISTINCT FROM v_tracking
  ) THEN
    INSERT INTO public.shipment_events(
      order_id, carrier, tracking_number, status, event_note, created_by
    )
    VALUES (
      p_order_id, v_carrier, v_tracking, 'delivered', 'ยืนยันส่งถึงผู้รับ (สถานะสาธิต)', auth.uid()
    );
  END IF;
END;
$function$;

CREATE OR REPLACE FUNCTION private.warehouse_dispatch(p_order_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  IF coalesce(private.current_employee_role(), '') NOT IN (
    'admin', 'manager', 'staff', 'warehouse_staff', 'warehouse_manager'
  ) THEN
    RAISE EXCEPTION 'ไม่มีสิทธิ์จ่ายสินค้า';
  END IF;
  IF EXISTS (
    SELECT 1
    FROM public.sales_order_allocations a
    JOIN public.sales_order_lines ln ON ln.id = a.sales_order_line_id
    JOIN public.inventory_lots l ON l.id = a.inventory_lot_id
    WHERE ln.order_id = p_order_id
      AND a.allocation_status = 'reserved'
      AND l.expiry_date < current_date
  ) THEN
    RAISE EXCEPTION 'ล็อตที่จองหมดอายุ กรุณาตรวจสอบก่อนจ่าย';
  END IF;
  RETURN public.post_sales_order(p_order_id);
END;
$function$;

CREATE OR REPLACE FUNCTION private.warehouse_receive(
  p_product_id uuid,
  p_location_id uuid,
  p_lot_code text,
  p_expiry_date date,
  p_quantity integer,
  p_damaged integer,
  p_quarantined integer
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_id uuid;
  v_code text;
  v_qc text;
BEGIN
  IF coalesce(private.current_employee_role(), '') NOT IN (
    'admin', 'manager', 'warehouse_manager'
  ) THEN
    RAISE EXCEPTION 'ไม่มีสิทธิ์รับสินค้า';
  END IF;
  IF p_quantity IS NULL OR p_damaged IS NULL OR p_quarantined IS NULL
     OR p_quantity <= 0 OR p_damaged < 0 OR p_quarantined < 0
     OR p_damaged + p_quarantined > p_quantity
     OR nullif(trim(p_lot_code), '') IS NULL OR p_expiry_date IS NULL THEN
    RAISE EXCEPTION 'ข้อมูลรับสินค้าไม่ถูกต้อง';
  END IF;

  v_qc := CASE
    WHEN p_damaged + p_quarantined = 0 THEN 'passed'
    WHEN p_damaged + p_quarantined = p_quantity THEN 'failed'
    ELSE 'partial'
  END;
  v_code := 'GR-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));

  INSERT INTO public.stock_receipts(receipt_code, created_by, status)
  VALUES (v_code, auth.uid(), 'draft')
  RETURNING id INTO v_id;

  INSERT INTO public.stock_receipt_lines(
    receipt_id, product_id, location_id, lot_code, expiry_date,
    quantity_received, quantity_damaged, quantity_quarantined, qc_status
  )
  VALUES (
    v_id, p_product_id, p_location_id, trim(p_lot_code), p_expiry_date,
    p_quantity, p_damaged, p_quarantined, v_qc
  );

  RETURN public.post_stock_receipt(v_id, auth.uid());
END;
$function$;

COMMIT;
