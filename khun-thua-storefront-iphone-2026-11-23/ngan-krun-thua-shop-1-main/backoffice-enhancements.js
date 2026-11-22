(() => {
  const dashboard = document.getElementById('dashboard');
  if (!dashboard) return;

  const style = document.createElement('style');
  style.textContent = `
    :root{--brown:#38261d;--accent:#a4512c;--paper:#f5f3ef;--card:#fff;--ink:#30261f;--muted:#75695f;--line:#ddd8d1}
    body{background:var(--paper);font-size:13px}
    .side{width:222px;padding:22px 12px;background:#38261d;border-right:1px solid #5b4030}
    .brand{margin:0 5px 13px;padding:3px 8px 15px;border-bottom:1px solid #634a3a}
    .brand small{font-size:10px;letter-spacing:.02em;white-space:normal;color:#c9b8a8}
    .nav{display:flex;flex-direction:column;gap:2px}
    .nav button{position:relative;margin:0;padding:8px 10px;border-radius:3px;font-size:12px;color:#e5d7c8}
    .nav button:hover{background:#523a2b}
    .nav button.active{background:#63402e;color:#fff;border-left:3px solid #d59a68;padding-left:7px}
    .nav-label{padding:15px 10px 5px;color:#b9a18b;font-size:9px;letter-spacing:1.4px;font-weight:700;text-transform:uppercase}
    .sidefoot{border-top:1px solid #634a3a}
    .main{margin-left:222px;max-width:1700px;padding:22px 32px 48px}
    .top{align-items:center;gap:18px;margin-bottom:15px}
    .top>div:first-child{min-width:180px;flex:1}
    .crumb{font-size:10px;letter-spacing:.08em;text-transform:uppercase}
    h1{font-size:24px;letter-spacing:-.02em}
    .actions{max-width:62%;justify-content:flex-end;flex-wrap:wrap;gap:6px}
    .actions .btn{border-radius:5px;padding:8px 10px;font-size:11px}
    .actions .status{font-size:10px;padding:6px 8px}
    .employee-identity{padding:6px 9px;border-radius:5px}
    .btn{border-radius:5px;transition:background-color .15s ease,border-color .15s ease}
    .grid{gap:11px}
    .stat,.panel,.dashboard-chart{border-radius:3px;box-shadow:none}
    .panel{padding:15px}
    .stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;margin:0 0 12px;border-top:1px solid #cfc7bc;border-bottom:1px solid #cfc7bc;background:#fff}
    .stat{position:relative;padding:10px 15px;border:0;border-right:1px solid #e4ded6;background:transparent}
    .stat:last-child{border-right:0}
    .stat:before{display:none}
    .stat strong{font-size:24px;font-variant-numeric:tabular-nums}
    .label{font-size:10px;letter-spacing:.015em}
    .tag{border-radius:4px}
    .notice{border-radius:5px;line-height:1.5}
    .start-guide{border-radius:3px;box-shadow:none}
    .routine-guide{margin:10px 0;border:0;border-top:1px solid #ddd8d1;border-bottom:1px solid #ddd8d1;border-radius:0;background:transparent}
    .routine-guide>summary{padding:9px 2px;font-size:11px;font-weight:650;color:#594435;cursor:pointer}
    .routine-guide-content{padding:0 13px 13px}
    .routine-guide-content.start-guide{margin:0;padding:8px 2px;border:0;background:transparent}
    .routine-guide-content.start-guide .start-guide-head{margin-bottom:10px}
    .routine-guide-content .guide-step{min-height:120px;border-radius:3px;background:#fff}
    .role-details{margin-top:8px;border-top:1px solid #e7ddd0;padding-top:8px}
    .role-details>summary{color:#594435;font-size:10px;font-weight:650;cursor:pointer}
    .role-details .guide-note{margin-top:7px}
    .demo-start{display:flex;align-items:center;justify-content:space-between;gap:20px;background:transparent;border:0;border-bottom:1px solid #cfc7bc;border-radius:0;padding:7px 0;margin:0 0 10px}
    .demo-start h2{margin:0;font-size:12px;letter-spacing:0}
    .demo-start p{margin:2px 0 0;color:#75695f;font-size:10px;line-height:1.45}
    .demo-start-flow{display:none}
    .demo-start-actions{display:flex;flex:none;gap:6px;flex-wrap:wrap}
    .demo-start-actions .btn{padding:6px 9px}
    .dashboard-charts{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(260px,1fr);gap:0;margin:0 0 12px;border-top:1px solid #ddd8d1;border-bottom:1px solid #ddd8d1;background:#fff}
    .dashboard-chart{min-width:0;background:transparent;border:0;padding:12px 15px}
    .dashboard-chart+.dashboard-chart{border-left:1px solid #ddd8d1}
    .dashboard-chart h2{font-size:13px;margin:0}
    .dashboard-chart .sub{line-height:1.45;margin-top:3px;font-size:10px}
    .chart-empty{display:grid;place-items:center;min-height:160px;color:#75695f;text-align:center;font-size:11px}
    .chart-svg{display:block;width:100%;height:auto;min-height:170px}
    .chart-svg text{font-family:Inter,"Noto Sans Thai",system-ui,sans-serif;fill:#75695f;font-size:11px}
    .chart-bars{display:grid;gap:10px;margin-top:15px}
    .chart-bar-row{display:grid;grid-template-columns:minmax(75px,105px) minmax(60px,1fr) 28px;gap:8px;align-items:center;font-size:10px}
    .chart-bar-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#594b40}
    .chart-bar-track{height:7px;overflow:hidden;border-radius:0;background:#eeeae4}
    .chart-bar-fill{height:100%;min-width:0;border-radius:0;background:#a4512c;transition:width .25s ease}
    .chart-bar-count{text-align:right;font-weight:700;color:#493326;font-variant-numeric:tabular-nums}
    .grid.two .panel{border-top:1px solid #cfc7bc}
    .table th{font-size:10px;letter-spacing:.02em}
    .table td{padding:9px 10px}
    @media(max-width:1100px){.main{padding:20px}.actions{max-width:66%}}
    @media(max-width:900px){.side{width:auto}.main{margin-left:0}.nav{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}.nav-label{display:none}.dashboard-charts{grid-template-columns:1fr}.dashboard-chart+.dashboard-chart{border-left:0;border-top:1px solid #ddd8d1}.actions{max-width:none}}
    @media(max-width:650px){.side{padding:10px 12px}.brand{margin-bottom:8px}.main{padding:14px 12px 30px}.top{align-items:flex-start;gap:9px}.top>div:first-child{min-width:0}.actions{max-width:58%;gap:4px}.actions .btn{font-size:10px;padding:6px 7px}.stats{grid-template-columns:repeat(2,minmax(0,1fr))}.stat:nth-child(2){border-right:0}.stat:nth-child(-n+2){border-bottom:1px solid #e4ded6}.demo-start{align-items:flex-start;flex-direction:column;gap:7px}.dashboard-chart{padding:12px}.chart-bar-row{grid-template-columns:85px minmax(50px,1fr) 25px;gap:6px}.routine-guide-content .guide-steps{grid-template-columns:1fr}.routine-guide-content .guide-step:last-child{grid-column:auto}}
    @media(max-width:380px){.actions .store-link{display:none}}
    @media print{.dashboard-charts,.demo-start,.routine-guide{break-inside:avoid}}
  `;
  document.head.append(style);

  const create = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const actions = document.querySelector('.actions');
  if (actions && !document.getElementById('backofficeHelpLink')) {
    const link = create('a', 'btn', 'คู่มือ');
    link.id = 'backofficeHelpLink';
    link.href = 'backoffice-guide.html';
    link.target = '_blank';
    link.rel = 'noopener';
    link.setAttribute('aria-label', 'เปิดคู่มือเริ่มต้นใช้งานหลังบ้าน');
    actions.insertBefore(link, actions.firstChild);
  }

  const nav = document.querySelector('.nav');
  if (nav && !nav.querySelector('.nav-label')) {
    const groups = [
      { before: 'dashboard', label: 'หน้าหลัก' },
      { before: 'receiving', label: 'งานประจำวัน' },
      { before: 'locations', label: 'ตั้งค่าคลัง' },
      { before: 'reports', label: 'รายงาน' },
      { before: 'staff', label: 'ผู้ดูแล' }
    ];
    for (const group of groups) {
      const button = nav.querySelector(`[data-page="${group.before}"]`);
      if (button) nav.insertBefore(create('div', 'nav-label', group.label), button);
    }
  }

  const brand = document.querySelector('.brand');
  if (brand) {
    const subtitle = brand.querySelector('small');
    if (subtitle) subtitle.textContent = 'ระบบคลังสินค้า';
  }
  const navLabels = new Map([
    ['dashboard', 'ภาพรวมคลัง'],
    ['receiving', 'ตรวจรับสินค้า'],
    ['inventory', 'สินค้าและล็อต'],
    ['orders', 'คำสั่งซื้อ'],
    ['customers', 'ลูกค้า'],
    ['fulfillment', 'หยิบ · แพ็ก · ส่ง'],
    ['locations', 'ตำแหน่งจัดเก็บ'],
    ['products', 'ข้อมูลสินค้า'],
    ['reports', 'รายงานและประวัติ'],
    ['staff', 'พนักงานและสิทธิ์']
  ]);
  for (const button of nav?.querySelectorAll('button[data-page]') || []) {
    button.textContent = navLabels.get(button.dataset.page) || button.textContent.trim();
  }

  const crumb = document.querySelector('.crumb');
  if (crumb?.firstChild) crumb.firstChild.textContent = 'คุณถั่ว / ระบบคลังสินค้า / ';
  const storeLink = document.querySelector('.actions .store-link');
  if (storeLink) storeLink.textContent = 'หน้าร้าน';

  const start = create('section', 'demo-start');
  start.setAttribute('aria-labelledby', 'demoStartTitle');
  start.innerHTML = `
    <div><h2 id="demoStartTitle">ทดลองระบบด้วยออเดอร์ตัวอย่าง</h2>
    <p>ตรวจออเดอร์ → หยิบและแพ็ก → ปิดสถานะจัดส่งจำลอง</p></div>
    <div class="demo-start-actions">
      <button class="btn primary" type="button" data-demo-page="orders">เปิดคำสั่งซื้อ</button>
      <a class="btn" href="backoffice-guide.html" target="_blank" rel="noopener">คู่มือทีมงาน</a>
    </div>
  `;
  const firstGuide = dashboard.querySelector('.start-guide');
  if (firstGuide) dashboard.insertBefore(start, firstGuide);
  const statLabels = dashboard.querySelectorAll('.stats .label');
  if (statLabels[0]) statLabels[0].textContent = 'พร้อมหยิบ · หน่วย';
  if (statLabels[1]) statLabels[1].textContent = 'ออเดอร์รอดำเนินการ';
  const openOrderHint = dashboard.querySelector('#kpiOrders')?.nextElementSibling;
  if (openOrderHint) openOrderHint.textContent = 'รอตรวจสอบหรือยืนยันแล้ว';
  const demoNotice = dashboard.querySelector(':scope > .notice');
  if (demoNotice) {
    demoNotice.replaceChildren(
      create('strong', '', 'โหมดสาธิต: '),
      document.createTextNode('ข้อมูลชำระเงินและขนส่งเป็นสถานะจำลอง ไม่มีการเรียกบริการจริง')
    );
  }

  const ordinaryGuide = dashboard.querySelector('.start-guide');
  if (ordinaryGuide) {
    const title = ordinaryGuide.querySelector('h2');
    if (title) title.textContent = 'งานคลังทั่วไป';
    const intro = ordinaryGuide.querySelector('.start-guide-intro');
    if (intro) intro.textContent = 'ใช้เมื่อต้องรับของเข้า ตรวจออเดอร์ และจัดการงานคลังประจำวัน';
    const finalButton = ordinaryGuide.querySelector('.guide-step:last-child .btn');
    if (finalButton) {
      finalButton.textContent = 'เปิดงานหยิบ · แพ็ก';
      finalButton.onclick = () => window.go('fulfillment');
    }
    const details = create('details', 'routine-guide');
    const summary = create('summary', '', 'งานคลังประจำวัน · รับเข้า ตรวจออเดอร์ และหยิบสินค้า');
    ordinaryGuide.replaceWith(details);
    details.append(summary, ordinaryGuide);
    ordinaryGuide.classList.add('routine-guide-content');
  }

  const stats = dashboard.querySelector('.stats');
  if (stats && !document.getElementById('dashboardCharts')) {
    const charts = create('section', 'dashboard-charts');
    charts.id = 'dashboardCharts';
    charts.setAttribute('aria-label', 'กราฟสรุปออเดอร์');
    charts.innerHTML = `
      <article class="dashboard-chart" aria-labelledby="dailyOrdersTitle">
        <div class="head"><div><h2 id="dailyOrdersTitle">จำนวนออเดอร์ · 7 วันล่าสุด</h2><div class="sub">นับตามวันที่สร้างจากออเดอร์ล่าสุดที่ระบบโหลด · ใช้ดูแนวโน้ม ไม่ใช่ยอดรับเงินจริง</div></div></div>
        <div id="dailyOrdersChart" aria-live="polite"></div>
      </article>
      <article class="dashboard-chart" aria-labelledby="orderStatusTitle">
        <div class="head"><div><h2 id="orderStatusTitle">สถานะออเดอร์</h2><div class="sub">ภาพรวมออเดอร์ในรายการที่โหลดล่าสุด</div></div></div>
        <div id="orderStatusChart" class="chart-bars" aria-live="polite"></div>
      </article>
    `;
    stats.insertAdjacentElement('afterend', charts);
  }

  const operationalQueue = dashboard.querySelector('.grid.two');
  const charts = document.getElementById('dashboardCharts');
  if (operationalQueue && charts) dashboard.insertBefore(operationalQueue, charts);
  const routineGuide = dashboard.querySelector('.routine-guide');
  if (routineGuide && charts) dashboard.insertBefore(routineGuide, charts.nextSibling);
  const permissionNote = dashboard.querySelector('.grid.two .guide-note');
  if (permissionNote) {
    const details = create('details', 'role-details');
    details.append(create('summary', '', 'บทบาทผู้ใช้และสิทธิ์การทำงาน'), permissionNote);
    dashboard.querySelector('.grid.two .panel:last-child')?.append(details);
  }

  const pageHelp = document.getElementById('pageHelp');
  const setDashboardHelp = () => {
    if (pageHelp && document.getElementById('dashboard')?.classList.contains('active')) {
      pageHelp.textContent = 'ดูออเดอร์ค้างและรายการเตือนก่อนเริ่มงาน';
    }
  };
  setDashboardHelp();
  document.querySelector('.nav')?.addEventListener('click', event => {
    if (event.target.closest('[data-page="dashboard"]')) setDashboardHelp();
  });

  const statusLabels = {
    pending: 'รอดำเนินการ',
    confirmed: 'ยืนยันแล้ว',
    processing: 'กำลังจัดเตรียม',
    shipped: 'จัดส่งแล้ว',
    completed: 'สำเร็จ',
    cancelled: 'ยกเลิก'
  };
  const svgNode = (tag, attrs, text) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    return node;
  };

  function renderDailyChart(orders) {
    const target = document.getElementById('dailyOrdersChart');
    if (!target) return;
    target.replaceChildren();

    const now = new Date();
    const days = [];
    for (let offset = 6; offset >= 0; offset--) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      days.push({ key, date, count: 0 });
    }
    const byDate = new Map(days.map(day => [day.key, day]));
    for (const order of orders) {
      const date = new Date(order.created_at);
      if (Number.isNaN(date.getTime())) continue;
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const day = byDate.get(key);
      if (day) day.count++;
    }
    const max = Math.max(1, ...days.map(day => day.count));
    const svg = svgNode('svg', {
      class: 'chart-svg',
      viewBox: '0 0 620 230',
      role: 'img',
      'aria-labelledby': 'dailyOrdersSvgTitle dailyOrdersSvgDesc'
    });
    svg.append(
      svgNode('title', { id: 'dailyOrdersSvgTitle' }, 'จำนวนออเดอร์ใน 7 วันล่าสุด'),
      svgNode('desc', { id: 'dailyOrdersSvgDesc' }, days.map(day => `${day.date.toLocaleDateString('th-TH')}: ${day.count} ออเดอร์`).join(' · '))
    );
    const baseY = 184;
    const chartHeight = 140;
    const ticks = [...new Set([0, Math.ceil(max / 2), max])];
    for (const value of ticks) {
      const y = baseY - chartHeight * value / max;
      svg.append(
        svgNode('line', { x1: 48, y1: y, x2: 605, y2: y, stroke: '#eee6dd', 'stroke-width': 1 }),
        svgNode('text', { x: 38, y: y + 4, 'text-anchor': 'end' }, String(value))
      );
    }
    days.forEach((day, index) => {
      const x = 68 + index * 78;
      const height = day.count ? Math.max(3, chartHeight * day.count / max) : 0;
      svg.append(
        svgNode('rect', {
          x, y: baseY - height, width: 42, height,
          rx: 6, fill: day.count ? '#a3542f' : '#eadfd3'
        }),
        svgNode('text', { x: x + 21, y: baseY - height - 8, 'text-anchor': 'middle', fill: '#493326' }, String(day.count)),
        svgNode('text', { x: x + 21, y: 207, 'text-anchor': 'middle' }, day.date.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }))
      );
    });
    target.append(svg);
  }

  function renderStatusChart(orders) {
    const target = document.getElementById('orderStatusChart');
    if (!target) return;
    target.replaceChildren();
    const counts = new Map();
    for (const order of orders) {
      const status = order.status || 'unknown';
      counts.set(status, (counts.get(status) || 0) + 1);
    }
    const rows = [...counts.entries()].sort((a, b) => b[1] - a[1]);
    if (!rows.length) {
      target.append(create('div', 'chart-empty', 'ยังไม่มีออเดอร์ให้สรุป'));
      return;
    }
    const max = Math.max(...rows.map(([, count]) => count));
    for (const [status, count] of rows) {
      const row = create('div', 'chart-bar-row');
      const label = create('span', 'chart-bar-label', statusLabels[status] || status);
      const track = create('div', 'chart-bar-track');
      track.setAttribute('role', 'img');
      track.setAttribute('aria-label', `${statusLabels[status] || status}: ${count} ออเดอร์`);
      const fill = create('div', 'chart-bar-fill');
      fill.style.width = `${Math.max(3, count / max * 100)}%`;
      if (status === 'completed') fill.style.background = '#3d7659';
      if (status === 'cancelled') fill.style.background = '#a64d3f';
      if (status === 'pending') fill.style.background = '#c28a36';
      track.append(fill);
      row.append(label, track, create('span', 'chart-bar-count', String(count)));
      target.append(row);
    }
  }

  window.addEventListener('backoffice:dashboard-data', event => {
    const orders = Array.isArray(event.detail?.orders) ? event.detail.orders : [];
    renderDailyChart(orders);
    renderStatusChart(orders);
  });

  dashboard.addEventListener('click', event => {
    const button = event.target.closest('[data-demo-page]');
    if (button) window.go(button.dataset.demoPage);
  });
})();
