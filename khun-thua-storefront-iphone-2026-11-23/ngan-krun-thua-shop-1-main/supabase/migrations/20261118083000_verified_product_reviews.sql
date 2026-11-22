BEGIN;

CREATE TABLE public.product_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_id uuid NOT NULL REFERENCES public.sales_orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text CHECK (comment IS NULL OR char_length(comment) <= 500),
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT product_reviews_order_product_unique UNIQUE (order_id, product_id)
);

CREATE INDEX product_reviews_product_created_idx
  ON public.product_reviews (product_id, created_at DESC)
  WHERE is_visible = true;

ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY product_reviews_select_own
  ON public.product_reviews
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

REVOKE ALL ON TABLE public.product_reviews FROM anon, authenticated;
GRANT SELECT ON TABLE public.product_reviews TO authenticated;

CREATE OR REPLACE VIEW public.public_product_reviews
WITH (security_barrier = true)
AS
SELECT product_id, rating, comment, created_at
FROM public.product_reviews
WHERE is_visible = true;

GRANT SELECT ON TABLE public.public_product_reviews TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.submit_product_review(
  p_order_id uuid,
  p_product_id uuid,
  p_rating integer,
  p_comment text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_order jsonb;
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_comment text := nullif(trim(p_comment), '');
  v_review_id uuid;
  v_updated_at timestamptz;
  v_rows integer;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'กรุณาเข้าสู่ระบบก่อนส่งรีวิว';
  END IF;
  IF p_rating IS NULL OR p_rating NOT BETWEEN 1 AND 5 THEN
    RAISE EXCEPTION 'คะแนนรีวิวต้องอยู่ระหว่าง 1 ถึง 5 ดาว';
  END IF;
  IF v_comment IS NOT NULL AND char_length(v_comment) > 500 THEN
    RAISE EXCEPTION 'รีวิวต้องมีความยาวไม่เกิน 500 ตัวอักษร';
  END IF;

  SELECT to_jsonb(o)
  INTO v_order
  FROM public.sales_orders AS o
  WHERE o.id = p_order_id
  FOR UPDATE;

  IF v_order IS NULL THEN
    RAISE EXCEPTION 'ไม่พบคำสั่งซื้อ';
  END IF;

  IF NOT (
    coalesce(v_order ->> 'customer_id' = v_user_id::text, false)
    OR coalesce(v_order ->> 'user_id' = v_user_id::text, false)
    OR coalesce(v_order ->> 'customer_user_id' = v_user_id::text, false)
    OR coalesce(v_order ->> 'owner_id' = v_user_id::text, false)
    OR (
      v_email <> ''
      AND coalesce(lower(coalesce(v_order ->> 'customer_email', v_order ->> 'email', '')) = v_email, false)
    )
  ) THEN
    RAISE EXCEPTION 'คำสั่งซื้อนี้ไม่ได้เป็นของบัญชีที่เข้าสู่ระบบ';
  END IF;

  IF lower(coalesce(v_order ->> 'status', '')) NOT IN ('completed', 'delivered')
     AND nullif(v_order ->> 'delivered_at', '') IS NULL THEN
    RAISE EXCEPTION 'รีวิวได้หลังจากจัดส่งสำเร็จเท่านั้น';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.sales_order_lines AS line
    WHERE line.order_id = p_order_id
      AND line.product_id = p_product_id
  ) THEN
    RAISE EXCEPTION 'รีวิวได้เฉพาะสินค้าที่อยู่ในคำสั่งซื้อนี้';
  END IF;

  INSERT INTO public.product_reviews (user_id, order_id, product_id, rating, comment)
  VALUES (v_user_id, p_order_id, p_product_id, p_rating, v_comment)
  ON CONFLICT (order_id, product_id) DO UPDATE
    SET rating = EXCLUDED.rating,
        comment = EXCLUDED.comment,
        updated_at = now()
    WHERE public.product_reviews.user_id = v_user_id
  RETURNING id, updated_at INTO v_review_id, v_updated_at;

  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows = 0 THEN
    RAISE EXCEPTION 'ไม่สามารถแก้ไขรีวิวของบัญชีอื่นได้';
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'review_id', v_review_id,
    'updated_at', v_updated_at
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.submit_product_review(uuid, uuid, integer, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_product_review(uuid, uuid, integer, text) TO authenticated;

NOTIFY pgrst, 'reload schema';

COMMIT;
