(function () {
  const { db, money, moneyShort, esc, totals, COMPANY } = GT;
  const $ = (s, el = document) => el.querySelector(s);
  const main = $('#main');
  let EXCEL_VIEW = null;

  /* ---------------- icons ---------------- */
  const P = {
    overview: '<path d="M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z" fill="currentColor"/>',
    clients: '<circle cx="9" cy="7.5" r="3.5" fill="currentColor"/><circle cx="17" cy="8.5" r="2.8" fill="currentColor"/><path d="M2 20c0-4 3.1-6.5 7-6.5s7 2.5 7 6.5zM16.5 13.6c3 .2 5.5 2.3 5.5 5.4v1h-4.6c0-2.6-.3-4.7-.9-6.4z" fill="currentColor"/>',
    procurement: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" fill="currentColor"/><path d="M3 7.5 12 12l9-4.5M12 12v9" stroke="#fbfbfd" stroke-width="1.6" fill="none"/>',
    invoices: '<path d="M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="currentColor"/><path d="M14 2v6h6M8 13h8M8 17h5" stroke="#fbfbfd" stroke-width="1.8" fill="none"/>',
    quotations: '<rect x="4" y="2" width="16" height="20" rx="2.5" fill="currentColor"/><rect x="7" y="5" width="10" height="4" rx="1" fill="#fbfbfd"/><circle cx="8.5" cy="13" r="1.2" fill="#fbfbfd"/><circle cx="12" cy="13" r="1.2" fill="#fbfbfd"/><circle cx="15.5" cy="13" r="1.2" fill="#fbfbfd"/><circle cx="8.5" cy="17" r="1.2" fill="#fbfbfd"/><rect x="11" y="15.8" width="5.7" height="2.4" rx="1.2" fill="#fbfbfd"/>',
    expenses: '<path d="M5 2h14v20l-3.5-2-3.5 2-3.5-2L5 22z" fill="currentColor"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4" stroke="#fbfbfd" stroke-width="1.8" fill="none"/>',
    payments: '<rect x="2" y="5" width="20" height="14" rx="2.5" fill="currentColor"/><path d="M2 9.5h20" stroke="#fbfbfd" stroke-width="2.2"/><rect x="5" y="13.5" width="5" height="2" rx="1" fill="#fbfbfd"/>',
    vendors: '<path d="M2 6h12v10H2zM14 9h4.5l3.5 4v3h-8z" fill="currentColor"/><circle cx="6" cy="17.5" r="2.3" fill="currentColor" stroke="#fbfbfd" stroke-width="1.4"/><circle cx="17.5" cy="17.5" r="2.3" fill="currentColor" stroke="#fbfbfd" stroke-width="1.4"/>',
    reports: '<path d="M3 21h18" stroke="currentColor" stroke-width="2"/><rect x="4" y="12" width="3.2" height="7" fill="currentColor"/><rect x="9" y="8" width="3.2" height="11" fill="currentColor"/><rect x="14" y="10" width="3.2" height="9" fill="currentColor"/><path d="M4 9l5-4 5 3 6-5" stroke="currentColor" stroke-width="1.8" fill="none"/>',
    settings: '<path d="M10.3 2h3.4l.5 2.6 1.8.8 2.2-1.5 2.4 2.4-1.5 2.2.8 1.8 2.6.5v3.4l-2.6.5-.8 1.8 1.5 2.2-2.4 2.4-2.2-1.5-1.8.8-.5 2.6h-3.4l-.5-2.6-1.8-.8-2.2 1.5-2.4-2.4 1.5-2.2-.8-1.8L2 13.7v-3.4l2.6-.5.8-1.8-1.5-2.2 2.4-2.4 2.2 1.5 1.8-.8z" fill="currentColor"/><circle cx="12" cy="12" r="3.2" fill="#fbfbfd"/>',
    doc: '<path d="M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 13h8M8 17h5" stroke="currentColor" stroke-width="1.8"/>',
    search: '<circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="m16 16 4.5 4.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
    plus: '<path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    plusC: '<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M12 7v10M7 12h10" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>',
    plusO: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    user: '<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="10" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6.5 18.5c1.3-2 3.2-3 5.5-3s4.2 1 5.5 3" fill="none" stroke="currentColor" stroke-width="2"/>',
    back: '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z" fill="currentColor"/>',
    filter: '<path d="M4 7h16M7 12h10M10 17h4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" stroke-width="2"/>',
    chevL: '<path d="M14 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    chevR: '<path d="M10 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    star: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z" fill="currentColor"/>',
  };
  const ic = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

  /* ---------------- helpers ---------------- */
  const pd = (s) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
  const today = () => GT.iso(new Date());
  const fmtD = (s) => { if (!s) return ''; const d = pd(s); return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}/${d.getFullYear()}`; };
  const fmtLong = (s) => pd(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const client = (id) => db.get('clients', id);
  const vendor = (id) => db.get('vendors', id);
  const clientName = (doc) => { const c = client(doc.clientId); return c ? (c.company || c.name) : (doc.request ? doc.request.name : 'No client'); };

  function dueDate(doc) {
    const m = /(\d+)/.exec(doc.terms || '');
    const d = pd(doc.date);
    if (/net/i.test(doc.terms) && m) d.setDate(d.getDate() + Number(m[1]));
    return GT.iso(d);
  }
  const paidFor = (inv) => db.all('payments').filter((p) => p.invoiceId === inv.id).reduce((s, p) => s + Number(p.amount || 0), 0);
  const creditFor = (inv) => db.all('credit_notes').filter((c) => c.invoiceId === inv.id && c.status === 'Applied').reduce((s, c) => s + Number(c.amount || 0), 0);
  function invState(inv) {
    const t = totals(inv).total, paid = paidFor(inv), credited = creditFor(inv), bal = Math.max(0, t - paid - credited);
    let st;
    if (inv.status === 'Draft') st = 'Draft';
    else if (t > 0 && bal <= 0.005) st = 'Paid';
    else if (dueDate(inv) < today()) st = 'Overdue';
    else if (paid + credited > 0) st = 'Partial';
    else st = 'Sent';
    let label = st;
    if (st === 'Sent') label = dueDate(inv) === today() ? 'Due Today' : 'Due ' + fmtLong(dueDate(inv));
    if (st === 'Partial') label = 'Part paid';
    return { total: t, paid, credited, bal, st, label };
  }
  const chip = (st, label) => `<span class="st st-${esc(String(st).replace(/\s+/g, '-'))}">${esc(label || st)}</span>`;

  function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2200); }

  /* ---------------- modal ---------------- */
  const modalEl = $('#modal');
  const modalParents = [];
  function modal(title, body, { wide = false, onOpen, preserveParent = false } = {}) {
    if (preserveParent && !modalEl.hidden && modalEl.firstElementChild) modalParents.push(modalEl.firstElementChild);
    else modalParents.length = 0;
    modalEl.innerHTML = `<div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h3>${esc(title)}<button type="button" data-close aria-label="Close">×</button></h3>${body}</div>`;
    modalEl.hidden = false;
    const m = $('.modal', modalEl);
    const first = m.querySelector('input:not([type=hidden]),select,textarea');
    if (first) first.focus({preventScroll:true});
    if (onOpen) onOpen(m);
    return m;
  }
  function closeModal(all = false) {
    if (all) modalParents.length = 0;
    const parent = modalParents.pop();
    if (parent) { modalEl.replaceChildren(parent); modalEl.hidden = false; return; }
    if (window.GT_MOTION && !modalEl.hidden) GT_MOTION.leave(modalEl);
    modalEl.hidden = true; modalEl.innerHTML = '';
  }
  modalEl.addEventListener('mousedown', (e) => { if (e.target === modalEl) closeModal(); });
  modalEl.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modalEl.hidden) closeModal(); });
  window.addEventListener('hashchange', () => { if (!modalEl.hidden) closeModal(true); });

  function field(f, v) {
    const val = v ?? f.default ?? '';
    const req = f.required ? 'required' : '';
    let input;
    if (f.type === 'select') input = `<select name="${f.name}" ${req}>${(typeof f.options === 'function' ? f.options() : f.options).map((o) => { const [ov, ol] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(ov)}" ${String(ov) === String(val) ? 'selected' : ''}>${esc(ol)}</option>`; }).join('')}</select>`;
    else if (f.type === 'textarea') input = `<textarea name="${f.name}" rows="${f.rows || 3}" ${req}>${esc(val)}</textarea>`;
    else input = `<input name="${f.name}" type="${f.type || 'text'}" value="${esc(val)}" ${f.step ? `step="${f.step}"` : ''} ${f.min != null ? `min="${f.min}"` : ''} placeholder="${esc(f.placeholder || '')}" ${f.suggest ? `list="dl-${f.name}" autocomplete="off"` : ''} ${req}>`
      + (f.suggest ? `<datalist id="dl-${f.name}">${f.suggest().map((o) => (typeof o === 'object' ? `<option value="${esc(o.value)}" label="${esc(o.label || '')}">` : `<option value="${esc(o)}">`)).join('')}</datalist>` : '');
    return `<label class="fld">${esc(f.label)}${input}</label>`;
  }
  function formModal(title, fields, rec, onSave, { onDelete, extraLeft = '', preserveParent = false } = {}) {
    const rows = [];
    for (let i = 0; i < fields.length; i++) {
      const f = fields[i];
      if (f.half && fields[i + 1] && fields[i + 1].half) { rows.push(`<div class="fld-row">${field(f, rec[f.name])}${field(fields[i + 1], rec[fields[i + 1].name])}</div>`); i++; }
      else rows.push(field(f, rec[f.name]));
    }
    const m = modal(title, `<form novalidate>${rows.join('')}<div class="modal-foot">${onDelete ? '<button type="button" class="ghost danger left" data-del>Delete</button>' : extraLeft}<button type="button" class="ghost" data-close>Cancel</button><button class="pill-btn solid" type="submit">Save</button></div></form>`, { preserveParent });
    const form = $('form', m);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      form.querySelectorAll('[required]').forEach((el) => { const bad = !el.value.trim(); const control=el._gsTrig||el; control.style.borderColor = bad ? 'var(--red)' : ''; if (bad && ok){control.focus();toast('Complete the highlighted field.');ok=false;} });
      if (!ok) return;
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const data = Object.fromEntries(new FormData(form));
      fields.forEach((f) => { if (f.type === 'number') data[f.name] = f.nullable && String(data[f.name] ?? '').trim() === '' ? null : Number(data[f.name]) || 0; });
      try { onSave(data); if (modalEl.contains(m)) closeModal(); } catch (err) { toast(err.message); }
    });
    if (onDelete) $('[data-del]', m).addEventListener('click', () => { if (confirm('Delete this record? This cannot be undone.')) { onDelete(); closeModal(); } });
    return m;
  }

  /* ---------------- shell ---------------- */
  const STOCK_CATEGORIES = [
    ['aluminium-materials', 'Aluminium materials'],
    ['accessories', 'Accessories'],
    ['cladding-partition-boards', 'Cladding / partition boards'],
    ['wall-decorative-boards-panels', 'Wall decorative boards & panels'],
    ['wrought-iron', 'Wrought iron'],
    ['electrical-electronic-items', 'Electrical / electronic items'],
  ];
  const stockCategoryKey = () => location.hash.split('/')[2] || 'all';
  const stockCategoryLabel = (r) => STOCK_CATEGORIES.some(([, label]) => label === r.category) ? r.category : 'Uncategorised';
  const stockCategoryOptions = () => [['all', 'All stock'], ...STOCK_CATEGORIES, ['uncategorised', 'Uncategorised']];
  const stockCategoryRows = (key) => db.all('stock').filter((r) => key === 'all' || stockCategoryLabel(r) === (stockCategoryOptions().find(([k]) => k === key) || [])[1]);
  // the Items catalogue uses the same top-level categories as the inventory ("category group")
  const ITEM_GROUP_DEFAULT = 'Aluminium materials';
  const itemGroup = (i) => STOCK_CATEGORIES.some(([, label]) => label === i.group) ? i.group : ITEM_GROUP_DEFAULT;
  const groupLabel = (key) => (STOCK_CATEGORIES.find(([k]) => k === key) || [])[1];
  function navTree(page, label, options, count) {
    const on = location.hash.split('/')[1] === page, selected = on ? location.hash.split('/')[2] || 'all' : '';
    return `<details class="stock-nav" ${on ? 'open' : ''}><summary>${ic(page)}<span>${esc(label)}</span>${ic('chevR', 'i nav-chevron')}</summary><div class="stock-nav-categories">${options.map(([key, l]) => `<a href="#/${page}${key === 'all' ? '' : '/' + key}" class="${selected === key ? 'active' : ''}" ${selected === key ? 'aria-current="page"' : ''}><span>${esc(l)}</span><small>${count(key)}</small></a>`).join('')}</div></details>`;
  }
  const stockNav = () => navTree('stock', 'Stock & batches', stockCategoryOptions(), (key) => stockCategoryRows(key).length);
  // sales orders use the same categories; an order without one takes the group of its catalogue items
  const orderCategory = (r) => {
    if (STOCK_CATEGORIES.some(([, label]) => label === r.category)) return r.category;
    const ids = (Array.isArray(r.items) ? r.items.map((l) => l.itemId) : [r.itemId]).filter(Boolean);
    const item = ids.map((id) => db.get('items', id)).find(Boolean);
    return item ? itemGroup(item) : 'Uncategorised';
  };
  const salesCategoryOptions = () => [['all', 'All sales orders'], ...STOCK_CATEGORIES, ...(db.all('sales_orders').some((r) => orderCategory(r) === 'Uncategorised') ? [['uncategorised', 'Uncategorised']] : [])];
  const salesCategoryRows = (key) => db.all('sales_orders').filter((r) => key === 'all' || orderCategory(r) === (salesCategoryOptions().find(([k]) => k === key) || [])[1]);
  const salesNav = () => navTree('salesorders', 'Sales orders', salesCategoryOptions(), (key) => salesCategoryRows(key).length);
  // purchase orders: the same six categories, from the order's category or its catalogue items
  const purchaseCategoryOptions = () => [['all', 'All purchase orders'], ...STOCK_CATEGORIES, ...(db.all('procurement').some((r) => orderCategory(r) === 'Uncategorised') ? [['uncategorised', 'Uncategorised']] : [])];
  const purchaseCategoryRows = (key) => db.all('procurement').filter((r) => key === 'all' || orderCategory(r) === (purchaseCategoryOptions().find(([k]) => k === key) || [])[1]);
  const purchaseNav = () => navTree('procurement', 'Purchase orders', purchaseCategoryOptions(), (key) => purchaseCategoryRows(key).length);
  const categoriesNav = () => navTree('categories', 'Item categories', [['all', 'All categories'], ...STOCK_CATEGORIES], (key) => key === 'all' ? STOCK_CATEGORIES.length : itemSubcats(groupLabel(key)).length);
  const NAV = [
    ['', [['overview', 'Home']]],
    ['Items', [['items', 'All items'], ['categories', 'Item categories']]],
    ['Inventory', [['stock', 'Stock & batches'], ['warehouses', 'Warehouses'], ['adjustments', 'Inventory adjustments'], ['transfers', 'Transfer orders'], ['packages', 'Packages'], ['deliveries', 'Shipments & deliveries'], ['drivers', 'Drivers & routes']]],
    ['Sales', [['clients', 'Customers & enquiries'], ['pipeline', 'Sales pipeline'], ['quotations', 'Quotations'], ['salesorders', 'Sales orders'], ['invoices', 'Invoices'], ['payments', 'Payments received'], ['returns', 'Returns & credit notes']]],
    ['Purchases', [['vendors', 'Vendors'], ['procurement', 'Purchase orders'], ['receipts', 'Purchase receives'], ['bills', 'Bills']]],
    ['Financials', [['expenses', 'Expenses'], ['pnl', 'P&L statement'], ['cashflow', 'Cash flow'], ['vat', 'VAT summary'], ['costledger', 'Cost ledger'], ['reports', 'Reports']]],
    ['HR & payroll', [['employees', 'Staff'], ['attendance', 'Attendance'], ['payroll', 'Payroll']]],
    ['', [['documents', 'Documents'], ['account', 'Account & settings']]],
  ];
  const navOpen = new Set();
  const navClosed = new Set();
  function renderNav(active) {
    const newReq = db.all('quotations').filter((q) => q.status === 'Request').length;
    const newEnq = db.all('enquiries').filter((q) => q.status === 'New').length;
    const expiring = db.all('stock').filter((b) => b.expiry && b.expiry <= GT.iso(new Date(Date.now() + 14 * 864e5))).length;
    const badge = { quotations: newReq, clients: newEnq, account: GT.pendingAdmins, stock: expiring };
    $('#sideNav').innerHTML = NAV.map(([g, items], i) => {
      const vis = items.filter(([k]) => canSee(k));
      if (!vis.length) return '';
      const links = vis.map(([k, l]) => k === 'stock' ? stockNav() : k === 'categories' ? categoriesNav() : k === 'salesorders' ? salesNav() : k === 'procurement' ? purchaseNav() : `<a href="#/${k}" class="${k === active ? 'active' : ''}" ${k === active ? 'aria-current="page"' : ''} title="${esc(l)}">${ic(k)}<span>${esc(l)}</span>${badge[k] ? `<span class="badge">${badge[k]}</span>` : ''}</a>`).join('');
      if (!g) return links;
      const expanded = !navClosed.has(g) && (navOpen.has(g) || vis.some(([k]) => k === active));
      return `<section class="nav-section"><button class="nav-toggle" data-nav-group="${esc(g)}" aria-expanded="${expanded}" aria-controls="nav-${i}">${ic(vis[0][0])}<span>${esc(g)}</span>${ic('chevR', 'i nav-chevron')}</button><div class="nav-children" id="nav-${i}" ${expanded ? '' : 'hidden'}>${links}</div></section>`;
    }).join('');
  }
  const PAGE_COL = { clients: 'clients', procurement: 'procurement', invoices: 'invoices', quotations: 'quotations', expenses: 'expenses', payments: 'payments', vendors: 'vendors',
    items: 'items', pipeline: 'deals', returns: 'returns', warehouses: 'warehouses', stock: 'stock', transfers: 'transfers', deliveries: 'deliveries', drivers: 'drivers',
    costledger: 'cost_ledger', employees: 'employees', attendance: 'attendance', payroll: 'payroll',
    categories: 'items', salesorders: 'sales_orders', packages: 'packages', receipts: 'purchase_receives', bills: 'bills', documents: 'documents', adjustments: 'stock_adjustments' };
  function canSee(page) {
    if (page === 'overview') return true;
    if (page === 'reports' || page === 'pnl' || page === 'cashflow' || page === 'vat') return GT.can('reports');
    if (page === 'account' || page === 'settings') return true;
    if (page === 'clients') return GT.hasSection('clients') || GT.hasSection('enquiries');
    return !!PAGE_COL[page] && GT.hasSection(PAGE_COL[page]);
  }
  // create = { label, act }: a compact "New …" button in the header on desktop
  // (phones get the full-width bottom bar from fab() instead)
  function head(title, create) {
    EXCEL_VIEW = null;
    const newBtn = create && !(colOfAct(create.act) && !GT.can('write', colOfAct(create.act)))
      ? `<button class="pill-btn solid head-new" data-act="${create.act}">${ic('plus')}${esc(create.label.charAt(0) + create.label.slice(1).toLowerCase())}</button>` : '';
    const page = location.hash.split('/')[1] || 'overview';
    const stockTools = page === 'stock' ? `<button class="ghost" data-inventory="history">Stock movements</button>${GT.can('write', 'stock') ? '<button class="pill-btn solid" data-inventory="post">Receive / issue stock</button>' : ''}` : '';
    const customerTool = page === 'salesorders' && GT.can('write', 'clients') ? '<button class="ghost" data-new-customer>New customer</button>' : '';
    const excel = page !== 'account' && page !== 'settings' && canSee(page) ? '<button class="pill-btn excel-btn" data-act="export-excel">Export Excel</button>' : '';
    return `<div class="page-head"><h1>${esc(title)}</h1><div class="head-tools">${stockTools}${customerTool}${excel}${newBtn}<button class="round" data-act="search" aria-label="Search">${ic('search')}</button></div></div>`;
  }
  const FAB_COL = { 'new-invoices': 'invoices', 'new-quotations': 'quotations', 'add-clients': 'clients', 'add-vendors': 'vendors', 'add-procurement': 'procurement', 'add-expenses': 'expenses', 'add-payments': 'payments', 'run-payroll': 'payroll' };
  const colOfAct = (act) => FAB_COL[act] || (/^add-/.test(act) && act !== 'add-staff' ? act.slice(4) : null);
  function fab(label, act) { if (colOfAct(act) && !GT.can('write', colOfAct(act))) return ''; return `<div class="fab"><button data-act="${act}">${ic('plus')}${esc(label)}</button></div>`; }

  /* ---------------- mobile menu ---------------- */
  const sideEl = $('#side'), menuBtn = $('#menuBtn');
  let sidebarCollapsed = false;
  try { sidebarCollapsed = localStorage.getItem('gt.sidebarCollapsed') === 'true'; } catch (_) { /* Storage may be disabled. */ }
  function syncSidebar() {
    const desktop = window.matchMedia('(min-width: 761px)').matches;
    document.body.classList.toggle('sidebar-collapsed', desktop && sidebarCollapsed);
    sideEl.inert = desktop && sidebarCollapsed;
    const toggle = $('[data-sidebar-toggle]');
    if (toggle) { toggle.setAttribute('aria-expanded', String(!sidebarCollapsed)); toggle.setAttribute('aria-label', sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'); toggle.title = sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'; }
  }
  syncSidebar();
  function setMenu(open) {
    sideEl.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menuBtn.addEventListener('click', () => setMenu(!sideEl.classList.contains('open')));
  $('#sideNav').addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  window.addEventListener('hashchange', () => setMenu(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sideEl.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
  window.matchMedia('(min-width: 761px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); syncSidebar(); });

  /* ---------------- router ---------------- */
  let ED = null; // editor working state
  function route() {
    const parts = (location.hash.replace(/^#\/?/, '') || 'overview').split('/');
    const [page, id] = parts;
    if (ED && ED.dirty && !(page === ED.kind && (id === ED.doc.id || (id === 'new' && !ED.saved)))) {
      if (!confirm('You have unsaved changes. Leave without saving?')) { history.replaceState(null, '', ED.url); return; }
    }
    if (!(page === (ED && ED.kind) && id)) ED = null;
    if (!canSee(page)) { location.replace('#/overview'); return; }
    renderNav(page);
    renderWorkspaceBar(page);
    window.scrollTo(0, 0);
    if ((page === 'invoices' || page === 'quotations') && id) return editor(page, id);
    (PAGES[page] || PAGES.overview)();
    if (window.GT_MOTION) GT_MOTION.page(main, parts.slice(0, 3).join('/'));
  }
  function renderWorkspaceBar(page) {
    let bar = $('#workspaceBar');
    if (!bar) { bar = document.createElement('header'); bar.id = 'workspaceBar'; bar.className = 'workspace-bar'; main.before(bar); }
    const label = NAV.flatMap(([, items]) => items).find(([key]) => key === page);
    bar.innerHTML = `<button class="sidebar-toggle" data-sidebar-toggle aria-controls="side">${ic('chevR')}</button><div class="workspace-context"><span class="workspace-label">GORPAT WORKSPACE</span><span>${esc(label ? label[1] : 'Overview')}</span></div><button class="workspace-search" data-workspace-search>${ic('search')}<span>Search your business</span><kbd>/</kbd></button><a class="workspace-account" href="#/account"><span class="workspace-avatar">${esc((GT.user.name || GT.user.email || 'G').charAt(0).toUpperCase())}</span><span>${esc(GT.user.name || 'My account')}<small>${esc(GT.roleLabel(GT.user.role))}</small></span></a>`;
    syncSidebar();
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-sidebar-toggle]')) { sidebarCollapsed = !sidebarCollapsed; try { localStorage.setItem('gt.sidebarCollapsed', String(sidebarCollapsed)); } catch (_) {} syncSidebar(); }
    const toggle = e.target.closest('[data-nav-group]');
    if (toggle) {
      const group = toggle.dataset.navGroup, open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      document.getElementById(toggle.getAttribute('aria-controls')).hidden = !open;
      if (open) { navOpen.add(group); navClosed.delete(group); } else { navOpen.delete(group); navClosed.add(group); }
    }
    if (e.target.closest('[data-workspace-search]')) searchModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && booted && modalEl.hidden && !e.target.closest('input,textarea,select,[contenteditable]')) { e.preventDefault(); searchModal(); }
  });
  window.addEventListener('hashchange', route);
  window.addEventListener('beforeunload', (e) => { if (ED && ED.dirty) { e.preventDefault(); e.returnValue = ''; } });

  /* ================= OVERVIEW ================= */
  const PAGES = {};
  PAGES.overview = function () {
    const now = new Date(), ym = GT.iso(now).slice(0, 7);
    const invs = db.all('invoices').map((i) => ({ i, s: invState(i) }));
    const collected = db.all('payments').filter((p) => p.date.startsWith(ym)).reduce((s, p) => s + p.amount, 0);
    const outstanding = invs.filter((x) => x.s.st !== 'Draft').reduce((s, x) => s + x.s.bal, 0);
    const overdue = invs.filter((x) => x.s.st === 'Overdue');
    const exp = db.all('expenses').filter((e) => e.date.startsWith(ym)).reduce((s, e) => s + e.amount, 0);
    const proc = db.all('procurement'), open = proc.filter((p) => p.status !== 'Delivered');
    const reqs = db.all('quotations').filter((q) => q.status === 'Request');
    const enq = db.all('enquiries').filter((e) => e.status === 'New');
    main.innerHTML = `<div class="page">${head('Business overview')}
      ${GT.pendingAdmins ? `<a class="notice" href="#/account/admins"><b>${GT.pendingAdmins} admin request${GT.pendingAdmins > 1 ? 's' : ''} waiting for your approval</b><span>Review →</span></a>` : ''}
      <div class="kpis">
        <div class="kpi accent"><small>Collected in ${MONTHS[now.getMonth()]}</small><b class="tnum">${moneyShort(collected)}</b><span>from ${db.all('payments').filter((p) => p.date.startsWith(ym)).length} payment(s)</span></div>
        <div class="kpi"><small>Outstanding receivables</small><b class="tnum">${moneyShort(outstanding)}</b><span style="color:${overdue.length ? 'var(--red)' : ''}">${overdue.length} overdue invoice(s)</span></div>
        <div class="kpi"><small>Expenses in ${MONTHS[now.getMonth()]}</small><b class="tnum">${moneyShort(exp)}</b><span>${db.all('expenses').filter((e) => e.date.startsWith(ym)).length} entries</span></div>
        <div class="kpi"><small>Open procurement</small><b class="tnum">${open.length}</b><span>${moneyShort(open.reduce((s, p) => s + p.value, 0))} in progress</span></div>
      </div>
      <div class="grid2">
        <div class="panel"><h3>Recent invoices <a href="#/invoices">View all</a></h3>
          ${invs.slice(0, 5).map(({ i, s }) => `<div class="mini-row" data-go="#/invoices/${i.id}"><div>${esc(clientName(i))}<small>${esc(i.number)} · ${fmtD(i.date)}</small></div><div style="text-align:right"><b class="tnum">${money(s.total)}</b><br>${chip(s.st === 'Sent' ? 'due' : s.st, s.label)}</div></div>`).join('') || '<p class="empty">No invoices yet</p>'}
        </div>
        <div class="panel"><h3>Website requests &amp; enquiries <a href="#/quotations">Quotations</a></h3>
          ${reqs.map((q) => `<div class="mini-row" data-go="#/quotations/${q.id}"><div>${esc(q.request.name)}<small>Quotation request · ${esc(q.request.category || '')} · qty ${esc(q.request.qty)}</small></div>${chip('Request')}</div>`).join('')}
          ${enq.map((e) => `<div class="mini-row" data-enq="${e.id}"><div>${esc(e.name)}<small>Enquiry · ${esc(e.subject || e.message.slice(0, 40))}</small></div>${chip('New')}</div>`).join('')}
          ${!reqs.length && !enq.length ? '<p style="color:var(--muted);font-size:14px;padding:10px 0">Nothing new from the website.</p>' : ''}
        </div>
        <div class="panel"><h3>Procurement pipeline <a href="#/procurement">Open</a></h3>
          ${['Sourcing', 'Ordered', 'In transit', 'Delivered'].map((st) => { const n = proc.filter((p) => p.status === st); return `<div class="mini-row" data-go="#/procurement"><div>${chip(st)}<small style="margin-top:4px">${n.map((p) => esc(p.item)).slice(0, 2).join(', ') || '—'}</small></div><b class="tnum">${n.length}</b></div>`; }).join('')}
        </div>
        <div class="panel"><h3>Quick actions</h3>
          ${GT.can("write", "invoices") ? `<div class="mini-row" data-go="#/invoices/new"><div>Create an invoice<small>Branded, printable, saves to records</small></div>${ic('plusO', 'i" style="color:var(--orange)')}</div>` : ""}
          ${GT.can("write", "quotations") ? `<div class="mini-row" data-go="#/quotations/new"><div>Create a quotation<small>Convert to invoice when accepted</small></div>${ic('plusO', 'i" style="color:var(--orange)')}</div>` : ""}
          ${GT.can("write", "payments") ? `<div class="mini-row" data-act="pay"><div>Record a payment<small>Updates invoice balance</small></div>${ic('plusO', 'i" style="color:var(--orange)')}</div>` : ""}
          ${GT.can("write", "expenses") ? `<div class="mini-row" data-act="exp"><div>Log an expense<small>Freight, clearing, office…</small></div>${ic('plusO', 'i" style="color:var(--orange)')}</div>` : ""}
        </div>
      </div></div>`;
    EXCEL_VIEW = [{ name: 'Summary', headers: ['Measure', 'Value'], rows: [
      ['Period', ym], ['Collected this month', collected], ['Outstanding receivables', outstanding], ['Expenses this month', exp],
      ['Open procurement orders', open.length], ['Open procurement value', sum(open, (p) => p.value)], ['Overdue invoices', overdue.length],
    ] }];
  };

  /* ================= INVOICES / QUOTATIONS LISTS ================= */
  const LIST = { invoices: { mode: 'month', ym: GT.iso(new Date()).slice(0, 7), filter: 'All' }, quotations: { mode: 'all', ym: GT.iso(new Date()).slice(0, 7), filter: 'All' } };
  function docList(kind) {
    const L = LIST[kind];
    const isInv = kind === 'invoices';
    const [y, m] = L.ym.split('-').map(Number);
    let docs = db.all(kind).slice().sort((a, b) => (b.date + b.number).localeCompare(a.date + a.number));
    if (L.mode === 'month') docs = docs.filter((d) => d.date.startsWith(L.ym));
    if (L.mode === 'year') docs = docs.filter((d) => d.date.startsWith(String(y)));
    const rows = docs.map((d) => {
      if (isInv) { const s = invState(d); return { d, s, st: s.st, label: s.label, chipSt: s.st === 'Sent' ? 'due' : s.st }; }
      return { d, s: { total: totals(d).total }, st: d.status, label: d.status === 'Request' ? 'Website request' : d.status, chipSt: d.status };
    });
    const FILTERS = isInv ? ['All', 'Unpaid', 'Overdue', 'Paid', 'Draft'] : ['All', 'Request', 'Draft', 'Sent', 'Accepted', 'Declined'];
    const shown = rows.filter((r) => L.filter === 'All' || (L.filter === 'Unpaid' ? ['Sent', 'Partial', 'Overdue'].includes(r.st) : r.st === L.filter));
    const total = shown.reduce((s, r) => s + r.s.total, 0);
    const second = isInv ? shown.reduce((s, r) => s + (r.st === 'Draft' ? 0 : r.s.bal), 0) : shown.filter((r) => r.st === 'Accepted').reduce((s, r) => s + r.s.total, 0);
    const period = L.mode === 'month' ? `${MONTHS[m - 1]} ${y}` : L.mode === 'year' ? String(y) : 'All time';
    main.innerHTML = `<div class="page doc-list">${head(isInv ? 'Invoices' : 'Quotations', { label: isInv ? 'CREATE INVOICE' : 'CREATE QUOTATION', act: 'new-' + kind })}
      <div style="text-align:center"><div class="month-pill">${L.mode !== 'all' ? `<button data-act="prev" aria-label="Previous">${ic('chevL', 'i" style="width:16px;height:16px')}</button>` : ''}<span>${ic('cal', 'i" style="width:18px;height:18px')}${period}</span>${L.mode !== 'all' ? `<button data-act="next" aria-label="Next">${ic('chevR', 'i" style="width:16px;height:16px')}</button>` : ''}</div></div>
      <div class="totals-hero"><div class="lbl">Total</div><div class="big tnum">${moneyShort(total)}</div>
        <div class="due">${isInv ? `Balance Due: <b class="tnum">${moneyShort(second)}</b>` : `Accepted: <b class="tnum" style="color:var(--green)">${moneyShort(second)}</b>`}</div></div>
      <div class="list-tools">
        <div class="seg">${['month', 'year', 'all'].map((md) => `<button data-mode="${md}" class="${L.mode === md ? 'on' : ''}">${md === 'all' ? 'All time' : md[0].toUpperCase() + md.slice(1)}</button>`).join('')}</div>
        <div class="seg">${FILTERS.map((f) => `<button data-filter="${f}" class="${L.filter === f ? 'on' : ''}">${f}</button>`).join('')}</div>
      </div>
      <div class="table-wrap doc-ledger"><table><thead><tr><th>Date</th><th>Reference</th><th>Customer</th><th>Status</th><th class="r">Amount</th>${isInv ? '<th class="r">Balance due</th>' : ''}</tr></thead><tbody>${shown.map((r) => `<tr data-go="#/${kind}/${r.d.id}" tabindex="0"><td data-label="Date">${fmtD(r.d.date)}</td><td data-label="Reference"><a class="document-link" href="#/${kind}/${r.d.id}">${esc(r.d.number)}</a></td><td data-label="Customer">${esc(clientName(r.d))}</td><td data-label="Status">${chip(r.chipSt, r.label)}</td><td class="r tnum" data-label="Amount">${money(r.s.total)}</td>${isInv ? `<td class="r tnum" data-label="Balance due">${money(r.st === 'Draft' ? 0 : r.s.bal)}</td>` : ''}</tr>`).join('') || `<tr><td colspan="${isInv ? 6 : 5}" class="empty">No ${isInv ? 'invoices' : 'quotations'} for this period.</td></tr>`}</tbody></table></div>
      <div class="rows doc-cards">${shown.map((r) => `<div class="row-card" data-go="#/${kind}/${r.d.id}" tabindex="0"><span class="row-ico">${ic('doc')}</span><div class="row-main"><b>${esc(clientName(r.d))}</b><small>${esc(r.d.number)}${r.d.source ? ' · from website' : ''}</small></div><div class="row-end"><b class="tnum">${money(r.s.total)}</b>${chip(r.chipSt, r.label)}</div></div>`).join('') || `<div class="empty">No ${isInv ? 'invoices' : 'quotations'} for ${period.toLowerCase()}.</div>`}</div>
    </div>${fab(isInv ? 'CREATE INVOICE' : 'CREATE QUOTATION', 'new-' + kind)}`;
    EXCEL_VIEW = [
      { name: isInv ? 'Invoices' : 'Quotations', headers: ['Date', 'Reference', 'Customer', 'Status', 'Subtotal', 'Discount', 'VAT', 'Total', ...(isInv ? ['Paid', 'Credits', 'Balance due'] : [])],
        rows: shown.map((r) => { const t = totals(r.d); return [r.d.date, r.d.number, clientName(r.d), r.label, t.subtotal, t.discount, t.tax, t.total, ...(isInv ? [r.s.paid, r.s.credited, r.st === 'Draft' ? 0 : r.s.bal] : [])]; }) },
      { name: 'Line items', headers: ['Document reference', 'Description', 'Quantity', 'Unit price', 'Amount'], rows: shown.flatMap((r) => (r.d.items || []).map((i) => [r.d.number, i.desc, Number(i.qty), Number(i.rate), Number(i.qty) * Number(i.rate)])) },
    ];
  }
  PAGES.invoices = () => docList('invoices');
  PAGES.quotations = () => docList('quotations');

  /* ================= EDITOR ================= */
  function blankDoc(kind) {
    const s = db.settings();
    return { id: '', number: db.nextNumber(kind), clientId: '', date: today(), terms: kind === 'invoices' ? 'Due on receipt' : 'Valid 30 days', status: kind === 'invoices' ? 'Sent' : 'Draft', items: [], discount: { type: 'percent', value: 0 }, taxOn: false, taxRate: s.taxRate, notes: s.defaultNotes || '' };
  }
  function editor(kind, id, fresh) {
    if (!ED || ED.kind !== kind || (id !== 'new' && ED.doc.id !== id) || fresh) {
      const existing = id !== 'new' && db.get(kind, id);
      if (id !== 'new' && !existing) { location.hash = '#/' + kind; return; }
      ED = { kind, doc: existing ? clone(existing) : blankDoc(kind), dirty: false, saved: !!existing, url: location.hash };
    }
    const { doc } = ED;
    const isInv = kind === 'invoices';
    const t = totals(doc);
    const c = client(doc.clientId);
    const st = isInv && ED.saved ? invState(db.get(kind, doc.id)) : null;
    const pays = isInv && ED.saved ? db.all('payments').filter((p) => p.invoiceId === doc.id) : [];
    main.innerHTML = `<div class="ed">
      <div class="ed-top"><a class="back" href="#/${kind}" aria-label="Back">${ic('back', 'i" style="width:18px;height:18px')}</a>
        <div class="ed-actions"><button class="pill-btn excel-btn" data-act="export-excel">Export Excel</button><button class="pill-btn" data-act="preview">Preview</button><button class="pill-btn" data-act="save" ${ED.dirty || !ED.saved ? '' : 'disabled'}>Save</button></div></div>
      ${doc.request ? `<div class="card req-card"><div class="card-lbl" style="color:var(--orange-d);font-weight:600">Website quotation request · ${fmtD(doc.date)}</div>
        <dl><dt>Name</dt><dd>${esc(doc.request.name)}</dd><dt>Email</dt><dd>${esc(doc.request.email)}</dd><dt>Phone</dt><dd>${esc(doc.request.phone)}</dd><dt>Delivery city</dt><dd>${esc(doc.request.city || '—')}</dd><dt>Category</dt><dd>${esc(doc.request.category)} · ${esc(doc.request.condition)}</dd><dt>Quantity</dt><dd>${esc(doc.request.qty)}</dd><dt>Item</dt><dd>${esc(doc.request.item)}</dd></dl>
        ${!doc.clientId ? '<button class="ghost" data-act="req-client" style="background:#fff">Create client from request</button>' : ''} <span style="font-size:13px;color:var(--muted)">Price the item below, then set status to Sent.</span></div>` : ''}
      <div class="card"><div class="num-line"><h2>${esc(doc.number)} <button data-act="number" aria-label="Edit number">${ic('pen')}</button></h2><span class="terms-chip">${esc(doc.terms)}</span></div>
        <div class="sub-line"><button class="link" data-act="details">Details</button><span>${st ? chip(st.st === 'Sent' ? 'due' : st.st, st.label) + ' &nbsp;' : isInv ? '' : chip(doc.status) + ' &nbsp;'}${fmtD(doc.date)}</span></div></div>
      <div class="card"><div class="card-lbl">Client</div>
        ${c ? `<div class="client-box" data-act="client"><span class="row-ico">${ic('user', 'i" style="width:22px;height:22px')}</span><div class="row-main"><b>${esc(c.company || c.name)}</b><small>${esc([c.name !== c.company ? c.name : '', c.email].filter(Boolean).join(' · '))}</small></div><span class="link">Change</span></div>` : `<button class="bar-btn" data-act="client">${ic('user')}Add customer</button>`}</div>
      <div class="card ed-items"><div class="card-lbl">Items</div>
        ${doc.items.map((it, i) => `<div class="item-line" data-item="${i}"><b>${esc(it.desc)}</b><small class="tnum">${Number(it.qty)} × ${money(it.rate)}</small><span class="amt tnum">${money(it.qty * it.rate)}</span></div>`).join('')}
        <div class="sum-line strong"><span>Subtotal</span><span class="tnum">${money(t.subtotal)}</span></div>
        <button class="bar-btn" data-act="item">${ic('plusO')}Add item</button></div>
      <div class="card ed-totals">
        <div class="sum-line"><button class="add" data-act="discount">${ic('plusC')}Discount${doc.discount.value ? ` (${doc.discount.type === 'percent' ? doc.discount.value + '%' : money(doc.discount.value)})` : ''}</button><span class="val tnum">${t.discount ? '−' : ''}${money(t.discount)}</span></div>
        <div class="sum-line"><button class="add" data-act="tax">${ic('plusC')}${doc.taxOn ? 'VAT' : 'Add VAT'} (${Number(doc.taxRate)}%)</button><span class="val tnum">${money(t.tax)}</span></div>
        <div class="divider"></div>
        <div class="sum-line strong"><span>Total</span><span class="tnum">${money(t.total)}</span></div>
        ${st ? `<div class="sum-line"><span>Paid</span><span class="val tnum">${money(st.paid)}</span></div>${st.credited ? `<div class="sum-line"><span>Credit notes applied</span><span class="val tnum">−${money(st.credited)}</span></div>` : ''}<div class="sum-line strong"><span>Balance due</span><span class="tnum" style="color:${st.bal > 0 ? 'var(--red)' : 'var(--green)'}">${money(st.bal)}</span></div>` : ''}
      </div>
      <div class="card"><div class="card-lbl" style="color:var(--ink)">Notes</div><textarea class="notes" data-notes placeholder="Comments will appear at the bottom of your ${isInv ? 'invoice' : 'quotation'}">${esc(doc.notes)}</textarea></div>
      ${pays.length ? `<div class="card"><div class="card-lbl">Payments</div><div class="pay-list">${pays.map((p) => `<div><span>${fmtD(p.date)} · ${esc(p.method)} ${p.ref ? '· ' + esc(p.ref) : ''}</span><b class="tnum">${money(p.amount)}</b></div>`).join('')}</div></div>` : ''}
      ${ED.saved ? `<div class="ed-foot">
        ${isInv ? (st.bal > 0 && st.st !== 'Draft' ? '<button class="ghost" data-act="record-pay">Record payment</button>' : '') + (doc.status === 'Draft' ? '<button class="ghost" data-act="mark-sent">Mark as sent</button>' : '') : '<button class="ghost" data-act="convert">Convert to invoice</button>'}
        <button class="ghost" data-act="duplicate">Duplicate</button><button class="ghost danger" data-act="delete">Delete</button></div>` : ''}
    </div>`;
  }
  function dirty() { ED.dirty = true; editor(ED.kind, ED.doc.id || 'new'); }

  function saveDoc() {
    const { kind, doc } = ED;
    if (!doc.items.length) { toast('Add at least one item first'); return false; }
    if (ED.saved) db.update(kind, doc.id, clone(doc));
    else { const rec = db.insert(kind, clone(doc)); doc.id = rec.id; ED.saved = true; }
    ED.dirty = false; ED.url = `#/${kind}/${doc.id}`;
    history.replaceState(null, '', ED.url);
    renderNav(kind);
    editor(kind, doc.id); toast(kind === 'invoices' ? 'Invoice saved' : 'Quotation saved');
    return true;
  }

  function itemModal(i) {
    let addNext = false;
    const it = i != null ? ED.doc.items[i] : { desc: '', qty: 1, rate: 0 };
    const past = [...new Set([].concat(...db.all('invoices').map((d) => d.items), ...db.all('quotations').map((d) => d.items)).map((x) => x.desc))].slice(0, 40);
    const m = formModal(i != null ? 'Edit item' : 'Add item', [
      { name: 'itemId', label: 'Catalogue variant', type: 'select', options: () => [['', 'Custom description'], ...db.all('items').filter(r => r.active !== false || r.id === it.itemId).map(r => [r.id, `${r.code} - ${itemTitle(r)}`])] },
      { name: 'desc', label: 'Description', required: true, placeholder: 'e.g. Reinforcement steel bars, 16mm (tonne)' },
      { name: 'qty', label: 'Quantity', type: 'number', min: 0, step: 'any', half: true },
      { name: 'rate', label: `Unit price (${db.settings().currency})`, type: 'number', min: 0, step: 'any', half: true },
    ], it, (d) => { if (i != null) ED.doc.items[i] = d; else ED.doc.items.push(d); dirty(); if (addNext) itemModal(); },
    i != null ? { onDelete: () => { ED.doc.items.splice(i, 1); dirty(); } } : {});
    if (i == null) {
      $('[type=submit]', m).textContent = 'Add item';
      $('[type=submit]', m).insertAdjacentHTML('beforebegin', '<button type="submit" class="ghost" data-add-next>Add & add another</button>');
      $('form', m).addEventListener('click', e => { const button = e.target.closest('[type=submit]'); if (button) addNext = button.hasAttribute('data-add-next'); });
    }
    const inp = $('input[name=desc]', m);
    $('[name=itemId]', m).addEventListener('change', e => {
      const item = db.get('items', e.target.value); if (!item) return;
      inp.value = `${item.code} - ${itemTitle(item)} (${item.unit || 'pc'})`;
      $('[name=rate]', m).value = item.price ?? 0; upd();
    });
    inp.setAttribute('list', 'pastItems');
    const catalogue = db.all('items').filter((i) => i.active !== false).map((i) => `${i.code} — ${itemTitle(i)}${i.gauge ? ` (${i.gauge}mm)` : ''}`);
    m.insertAdjacentHTML('beforeend', `<datalist id="pastItems">${[...new Set(catalogue.concat(past))].map((p) => `<option value="${esc(p)}">`).join('')}</datalist>`);
    const amt = document.createElement('div'); amt.className = 'sum-line strong'; amt.style.margin = '0 0 6px';
    const upd = () => { amt.innerHTML = `<span>Amount</span><span class="tnum">${money((Number($('[name=qty]', m).value) || 0) * (Number($('[name=rate]', m).value) || 0))}</span>`; };
    $('.modal-foot', m).before(amt); upd(); m.addEventListener('input', upd);
  }

  function clientPicker(onPick) {
    const list = db.all('clients');
    const m = modal('Select customer', `<div class="search" style="background:#f4f4f7;margin-bottom:10px">${ic('search', 'i')}<input placeholder="Search customers" data-q></div>
      <div class="pick-list">${list.map((c) => `<button class="pick" data-id="${c.id}"><span class="row-ico">${ic('user', 'i" style="width:20px;height:20px')}</span><span><b>${esc(c.company || c.name)}</b><small>${esc(c.name)} · ${esc(c.email || c.phone || '')}</small></span></button>`).join('')}</div>
      ${GT.can('write', 'clients') ? `<button class="bar-btn" style="height:44px" data-new>${ic('plusO')}New customer</button>` : ''}`);
    $('[data-q]', m).addEventListener('input', (e) => { const q = e.target.value.toLowerCase(); m.querySelectorAll('.pick').forEach((p) => { p.hidden = !p.textContent.toLowerCase().includes(q); }); });
    m.addEventListener('click', (e) => {
      const p = e.target.closest('.pick'); if (p) { closeModal(); onPick(p.dataset.id); }
      if (e.target.closest('[data-new]')) clientForm({}, (c) => onPick(c.id));
    });
  }
  const CLIENT_FIELDS = [
    { name: 'company', label: 'Company', placeholder: 'Company or organisation' },
    { name: 'name', label: 'Contact name', required: true },
    { name: 'email', label: 'Email', type: 'email', half: true }, { name: 'phone', label: 'Phone', type: 'tel', half: true },
    { name: 'address', label: 'Address', type: 'textarea', rows: 2 },
  ];
  function clientForm(rec, after, { preserveParent = false } = {}) {
    if (!GT.can('write', 'clients')) return toast('Your role cannot register or edit customers.');
    formModal(rec.id ? 'Edit customer' : 'New customer', CLIENT_FIELDS, rec, (d) => {
      const saved = rec.id ? db.update('clients', rec.id, d) : db.insert('clients', d);
      toast('Customer saved'); if (after) after(saved); else route();
    }, { preserveParent, ...(rec.id ? { onDelete: () => { db.remove('clients', rec.id); route(); } } : {}) });
  }

  function previewDoc() {
    const { kind, doc } = ED;
    const m = modal(kind === 'invoices' ? 'Invoice preview' : 'Quotation preview', `
      <div class="modal-foot" style="margin:-6px 0 14px">${ED.dirty || !ED.saved ? '<span class="left" style="font-size:13px;color:var(--muted)">Unsaved changes — saving before you print is recommended.</span>' : ''}<button class="ghost" data-close>Close</button><button class="pill-btn solid" data-print>Print / Save as PDF</button></div>
      <div class="preview-scroll"><div class="doc-fit">${docHTML(kind, doc)}</div></div>`, { wide: true });
    const fit = $('.doc-fit', m), d = $('.doc', m);
    const scale = Math.min(1, (fit.clientWidth) / 794);
    d.style.transform = `scale(${scale})`; fit.style.height = d.offsetHeight * scale + 'px';
    $('[data-print]', m).addEventListener('click', () => printDoc(kind, doc));
  }
  function printDoc(kind, doc) {
    if (ED && ED.dirty) saveDoc();
    $('#printRoot').innerHTML = docHTML(kind, doc);
    const old = document.title; document.title = `${doc.number} — ${clientName(doc)}`;
    setTimeout(() => { window.print(); document.title = old; }, 150);
  }

  function docHTML(kind, doc) {
    const s = db.settings(); const t = totals(doc); const c = client(doc.clientId);
    const isInv = kind === 'invoices';
    const st = isInv && doc.id && db.get('invoices', doc.id) ? invState(doc) : null;
    const billTo = c ? [c.company, c.name !== c.company ? c.name : '', c.address, c.email, c.phone] : doc.request ? [doc.request.name, doc.request.email, doc.request.phone, doc.request.city] : ['—'];
    return `<div class="doc">
      <img class="doc-mark" src="../assets/mark.svg" alt="">
      <div class="doc-head"><img src="../assets/logo-black.svg" alt="Gorpat Trading Limited"><div class="doc-office"><em>HEAD OFFICE:</em>${COMPANY.headOffice.map(esc).join('<br>')}</div></div>
      <div class="doc-band">TRADING AND PROCUREMENT SERVICES</div>
      <div class="doc-body">
        ${st && st.st === 'Paid' ? '<div class="doc-paid">PAID</div>' : ''}
        <div class="doc-title"><h2>${isInv ? 'INVOICE' : 'QUOTATION'}</h2><div class="meta">
          <div><b>${isInv ? 'Invoice no.' : 'Quote no.'}</b> ${esc(doc.number)}</div>
          <div><b>Date</b> ${fmtLong(doc.date)}</div>
          <div><b>${isInv ? 'Due' : 'Validity'}</b> ${isInv ? (doc.terms === 'Due on receipt' ? 'On receipt' : fmtLong(dueDate(doc))) : esc(doc.terms)}</div></div></div>
        <div class="doc-parties">
          <div><h6>${isInv ? 'Bill to' : 'Prepared for'}</h6>${billTo.filter(Boolean).map(esc).join('<br>')}</div>
          <div><h6>From</h6>${esc(COMPANY.name)}<br>${esc(COMPANY.headOffice.slice(0, 2).join(', '))}<br>${esc(COMPANY.headOffice.slice(2).join(', '))}<br>${esc(COMPANY.email)}</div>
        </div>
        <table><thead><tr><th style="width:36px">#</th><th>Description</th><th class="r">Qty</th><th class="r">Unit price</th><th class="r">Amount</th></tr></thead>
          <tbody>${doc.items.map((it, i) => `<tr><td>${i + 1}</td><td>${esc(it.desc)}</td><td class="r tnum">${Number(it.qty)}</td><td class="r tnum">${money(it.rate)}</td><td class="r tnum">${money(it.qty * it.rate)}</td></tr>`).join('') || '<tr><td colspan="5" style="color:#999">No items</td></tr>'}</tbody></table>
        <div class="doc-sum">
          <div class="notes-box">
            ${isInv ? `<h6>Payment details</h6>${esc(s.bank.name)}<br>${esc(s.bank.account)}<br>Account no. ${esc(s.bank.number)}<br><br>` : ''}
            ${doc.notes ? `<h6>Notes</h6>${esc(doc.notes).replace(/\n/g, '<br>')}` : ''}
          </div>
          <div class="tot tnum">
            <div><span>Subtotal</span><span>${money(t.subtotal)}</span></div>
            ${t.discount ? `<div><span>Discount${doc.discount.type === 'percent' ? ` (${doc.discount.value}%)` : ''}</span><span>−${money(t.discount)}</span></div>` : ''}
            ${doc.taxOn ? `<div><span>VAT (${Number(doc.taxRate)}%)</span><span>${money(t.tax)}</span></div>` : ''}
            <div class="grand"><span>Total</span><span>${money(t.total)}</span></div>
            ${st && st.paid ? `<div><span>Paid</span><span>${money(st.paid)}</span></div><div class="bal"><span>Balance due</span><span>${money(st.bal)}</span></div>` : ''}
          </div>
        </div>
      </div>
      <div class="doc-foot">
        <div class="tel">Tel: ${COMPANY.phones.join('<br>')}</div>
        <div class="us"><em>USA LIAISON OFFICE:</em>${COMPANY.usOffice.join('<br>')}<br>Phone: ${COMPANY.usPhone}</div>
        <div class="stripe"></div><div class="stripe-o"></div>
        <div class="black">Email: ${esc(COMPANY.email)}</div>
      </div>
    </div>`;
  }

  function paymentForm(rec, after) {
    const unpaid = db.all('invoices').filter((i) => { const s = invState(i); return s.st !== 'Draft' && (s.bal > 0 || i.id === rec.invoiceId); });
    const def = rec.invoiceId ? db.get('invoices', rec.invoiceId) : unpaid[0];
    if (!def) { toast('No unpaid invoices'); return; }
    const r = Object.assign({ invoiceId: def.id, date: today(), amount: rec.id ? rec.amount : invState(def).bal, method: 'Bank transfer', ref: '' }, rec);
    const m = formModal(rec.id ? 'Edit payment' : 'Record payment', [
      { name: 'invoiceId', label: 'Invoice', type: 'select', options: () => unpaid.map((i) => [i.id, `${i.number} — ${clientName(i)} (bal ${moneyShort(invState(i).bal)})`]) },
      { name: 'amount', label: 'Amount', type: 'number', min: 0, step: 'any', required: true, half: true }, { name: 'date', label: 'Date', type: 'date', half: true },
      { name: 'method', label: 'Method', type: 'select', options: ['Bank transfer', 'Cash', 'Cheque', 'POS / card', 'Wire (USD)'], half: true }, { name: 'ref', label: 'Reference', half: true },
    ], r, (d) => { if (rec.id) db.update('payments', rec.id, d); else db.insert('payments', d); toast('Payment recorded'); (after || route)(); },
    rec.id ? { onDelete: () => { db.remove('payments', rec.id); route(); } } : {});
    if (!rec.id) $('[name=invoiceId]', m).addEventListener('change', (e) => { $('[name=amount]', m).value = invState(db.get('invoices', e.target.value)).bal.toFixed(2); });
  }

  /* ================= GENERIC TABLE PAGES ================= */
  const TBL = {};
  function tablePage({ key, title, col, columns, fields, addLabel, rows, extraTop = '', tabs = '' }) {
    const q = (TBL[key] || '').toLowerCase();
    const list = (rows || db.all(col)).filter((r) => !q || JSON.stringify(r).toLowerCase().includes(q) || columns.some((c) => String(c.get(r)).toLowerCase().includes(q)));
    main.innerHTML = `<div class="page">${head(title, addLabel ? { label: addLabel, act: 'add-' + col } : null)}${extraTop}
      <div class="toolbar">${tabs}<label class="search">${ic('search')}<input placeholder="Search ${esc(title.toLowerCase())}" value="${esc(TBL[key] || '')}" data-tblq="${key}"></label></div>
      <div class="table-wrap"><table><thead><tr>${columns.map((c) => `<th class="${c.r ? 'r' : ''}">${c.label}</th>`).join('')}</tr></thead>
      <tbody>${list.map((r) => `<tr data-edit="${col}:${r.id}">${columns.map((c) => `<td class="${c.r ? 'r tnum' : ''}" data-label="${esc(c.label)}">${c.html ? c.get(r) : esc(c.get(r))}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${columns.length}" style="text-align:center;color:var(--muted);padding:40px">Nothing here yet.</td></tr>`}</tbody></table></div>
    </div>${addLabel ? fab(addLabel, 'add-' + col) : ''}`;
    const inp = $(`[data-tblq="${key}"]`); if (TBL[key]) { inp.focus(); inp.setSelectionRange(99, 99); }
    EXCEL_VIEW = [{ name: title, headers: columns.map((c) => c.label), rows: list.map((r) => columns.map((c) => excelValue(c.get(r), c.r, c.html))) }];
  }

  /* Excel exports use the permitted current view, not the full database cache. */
  function excelValue(value, numeric = false, html = false) {
    if (value == null || typeof value === 'number' || typeof value === 'boolean') return value;
    const text = html ? new DOMParser().parseFromString(String(value), 'text/html').body.textContent.trim() : String(value);
    if (!numeric) return text;
    const cleaned = text.replace(/[,\s\u20a6\u00a3\u20ac$]/g, '');
    if (/^[+-]?\d+(?:\.\d+)?$/.test(cleaned) || /^\(\d+(?:\.\d+)?\)$/.test(cleaned)) return cleaned.startsWith('(') ? -Number(cleaned.slice(1, -1)) : Number(cleaned);
    return text;
  }
  function documentExcelSheets(doc, kind) {
    const t = totals(doc), state = kind === 'invoices' && doc.id ? invState(doc) : null;
    return [
      { name: 'Document', headers: ['Field', 'Value'], rows: [
        ['Type', kind === 'invoices' ? 'Invoice' : 'Quotation'], ['Reference', doc.number], ['Customer', clientName(doc)], ['Date', doc.date], ['Status', state ? state.label : doc.status],
        ['Currency', db.settings().currency || 'NGN'], ['Terms', doc.terms], ['Subtotal', t.subtotal], ['Discount', t.discount], ['VAT', t.tax], ['Total', t.total],
        ...(state ? [['Payments received', state.paid], ['Applied credits', state.credited], ['Balance due', state.bal]] : []), ['Notes', doc.notes || ''],
      ] },
      { name: 'Line items', headers: ['Description', 'Quantity', 'Unit price', 'Amount'], rows: (doc.items || []).map((i) => [i.desc, Number(i.qty), Number(i.rate), Number(i.qty) * Number(i.rate)]) },
    ];
  }
  function exportExcel() {
    const page = location.hash.split('/')[1] || 'overview';
    if (!GT.user || !canSee(page) || ['account', 'settings'].includes(page)) return toast('You do not have access to export this page.');
    try {
      const title = ED ? ED.doc.number || 'Sales document' : ($('h1', main) || {}).textContent || 'Business overview';
      let sheets = ED ? documentExcelSheets(ED.doc, ED.kind) : EXCEL_VIEW;
      if (!sheets) {
        const col = PAGE_COL[page];
        if (col && FIELDS[col]) {
          const fields = FIELDS[col];
          sheets = [{ name: title, headers: fields.map((f) => f.label), rows: db.all(col).map((r) => fields.map((f) => {
            if (f.type === 'select') { const options = typeof f.options === 'function' ? f.options() : f.options; const match = options.find((o) => String(Array.isArray(o) ? o[0] : o) === String(r[f.name] ?? '')); return match ? (Array.isArray(match) ? match[1] : match) : r[f.name] || ''; }
            return f.type === 'number' ? r[f.name] == null ? null : Number(r[f.name]) : r[f.name] ?? '';
          })) }];
        } else sheets = [];
      }
      const summary = Array.from(main.querySelectorAll('.kpi')).map((k) => [($('small', k) || {}).textContent || '', excelValue(($('b', k) || {}).textContent || '', true), ($('span', k) || {}).textContent || '']);
      if (!sheets.length && summary.length) sheets = [{ name: 'Summary', headers: ['Measure', 'Value', 'Detail'], rows: summary }];
      if (!sheets.length) return toast('No report data is available on this page.');
      const filters = Array.from(main.querySelectorAll('[data-tblq], .seg .on, [data-stock-category], [data-attdate], .month-pill span')).map((el) => el.tagName === 'SELECT' ? el.options[el.selectedIndex].text : el.value || el.textContent).filter(Boolean);
      GT_EXCEL.download({ title: `GORPAT - ${title}`, sheets, note: `Currency: ${db.settings().currency || 'NGN'}. Current view${filters.length ? ': ' + filters.join(' / ') : ''}. Snapshot only; edits in Excel do not update GORPAT.` }, `GORPAT-${title}-${today()}`);
      toast('Excel download created');
    } catch (err) { toast('Could not export: ' + err.message); }
  }
  const FIELDS = {
    vendors: [{ name: 'name', label: 'Vendor name', required: true }, { name: 'category', label: 'Category', type: 'select', options: ['Oil & gas materials', 'Industrial equipment', 'Building materials', 'Medical supplies', 'IT & office', 'General merchandise', 'Logistics'] },
      { name: 'contact', label: 'Contact person', half: true }, { name: 'phone', label: 'Phone', half: true }, { name: 'email', label: 'Email', type: 'email' }],
    procurement: [{ name: 'ref', label: 'PO / reference', required: true, half: true }, { name: 'date', label: 'Date', type: 'date', half: true },
      { name: 'item', label: 'Item(s)', required: true },
      { name: 'clientId', label: 'Client', type: 'select', options: () => [['', '—']].concat(db.all('clients').map((c) => [c.id, c.company || c.name])), half: true },
      { name: 'vendorId', label: 'Vendor', type: 'select', options: () => [['', '—']].concat(db.all('vendors').map((v) => [v.id, v.name])), half: true },
      { name: 'category', label: 'Category', type: 'select', options: [...STOCK_CATEGORIES.map(([,label])=>label),'Oil & gas materials', 'Industrial equipment', 'Building materials', 'Medical supplies', 'IT & office', 'General merchandise'], half: true },
      { name: 'status', label: 'Status', type: 'select', options: ['Sourcing', 'Ordered', 'In transit', 'Delivered'], half: true },
      { name: 'qty', label: 'Quantity', type: 'number', min: 0, half: true }, { name: 'value', label: 'Order value', type: 'number', min: 0, step: 'any', half: true }],
    expenses: [{ name: 'desc', label: 'Description', required: true }, { name: 'category', label: 'Category', type: 'select', options: ['Freight & clearing', 'Transport', 'Office', 'Salaries', 'Purchases', 'Utilities', 'Other'], half: true },
      { name: 'vendorId', label: 'Vendor', type: 'select', options: () => [['', '—']].concat(db.all('vendors').map((v) => [v.id, v.name])), half: true },
      { name: 'amount', label: 'Amount', type: 'number', min: 0, step: 'any', required: true, half: true }, { name: 'date', label: 'Date', type: 'date', half: true }],
  };
  function editRecord(col, id) {
    if (col === 'items' && String(id).startsWith('board-')) { const key = String(id).slice(6), chartRow = key.startsWith('chart-') && allChartRows().find((r) => r.id === key);
      if (chartRow) return GT.can('write', 'stock') ? boardForm({}, chartRow) : toast('Ask an admin with stock access to add this colour.');
      const b = db.get('stock', key); return b && (GT.can('write', 'stock') ? boardForm(b) : toast('Ask an admin with stock access to edit board colours.')); }
    if (col === 'procurement' && (!id || db.get(col,id)?.items)) return salesOrderForm(id ? db.get(col,id) : {}, true);
    if (col === 'sales_orders') return salesOrderForm(id ? db.get(col, id) : {});
    if (id && (db.get(col, id) || {}).inventoryPosted) return viewRecord(col, db.get(col, id));
    if (col === 'stock' && ((id && db.get('stock', id) || {}).category === 'Aluminium materials' || !id && stockCategoryKey() === 'aluminium-materials')) return aluminiumStockForm(id ? db.get('stock', id) : {});
    if (col === 'stock' && (GT_BOARDS.isBoard(id && db.get('stock', id)) || !id && stockCategoryKey() === GT_BOARDS.PAGE_KEY)) return boardForm(id ? db.get('stock', id) : {});
    if (col === 'clients') return clientForm(id ? db.get('clients', id) : {});
    if (col === 'payments') return paymentForm(id ? db.get('payments', id) : {});
    if (col === 'enquiries') return enquiryModal(id);
    if (!FIELDS[col]) return;
    const rec = id ? db.get(col, id) : (DEF[col] ? DEF[col]() : { date: today(), status: 'Sourcing', ref: col === 'procurement' ? 'PO-' + (1000 + db.all('procurement').length + 1) : '' });
    if (id && !rec) return;
    if (!GT.can('write', col) || (col==='cost_ledger' && rec.stockId)) return viewRecord(col, rec);
    const recordModal = formModal((id ? 'Edit ' : 'New ') + (TITLES[col] || { vendors: 'vendor', procurement: 'procurement order', expenses: 'expense' }[col]), FIELDS[col], rec, (d) => {
      if (HOOK[col]) HOOK[col](d, id ? db.get(col, id) : null);
      if (id) db.update(col, id, d); else db.insert(col, d); toast('Saved'); route();
    }, id && col !== 'stock' ? { onDelete: () => { db.remove(col, id); route(); } } : {});
    customerQuickAdd(recordModal);
    if(col==='returns') recordModal.querySelector('[name=packageId]').addEventListener('change',e=>{
      const pkg=db.get('packages',e.target.value), order=pkg && db.get('sales_orders',pkg.orderId);
      if(!order)return;
      const f=recordModal.querySelector('form').elements;
      f.clientId.value=order.clientId; GTSelect.refresh(f.clientId); f.item.value=pkg.item; f.qty.value=pkg.qty;
    });
    if(col==='stock' && id) lockBalance(recordModal);
    if (['packages','purchase_receives'].includes(col)) packageOrderLines(recordModal, rec, col==='purchase_receives');
    if(['packages','transfers'].includes(col)){
      const status=recordModal.querySelector('[name=status]');
      for(const option of status.options) if(['Shipped','Delivered','Completed'].includes(option.value) && option.value!==rec.status)option.disabled=true;
    }
    if (col === 'stock') $('[name=itemId]', recordModal).addEventListener('change', e => {
      const item = db.get('items', e.target.value); if (!item) return;
      for (const [name, value] of Object.entries({ item: itemTitle(item), sku: item.code, category: itemGroup(item), unit: item.unit || 'pc', reorderLevel: item.reorderLevel || 0 })) $('[name=' + name + ']', recordModal).value = value;
      if(!id && itemGroup(item)===ITEM_GROUP_DEFAULT) return aluminiumStockForm({...item,id:undefined,itemId:item.id,sku:item.code,item:item.name,category:ITEM_GROUP_DEFAULT});
      if(!id && itemGroup(item)===GT_BOARDS.CATEGORY) return boardForm({itemId:item.id,finish:item.colour||''});
      GTSelect.refresh();
      if (!id && item.purchaseCost != null) $('[name=unitCost]', recordModal).value = item.purchaseCost;
    });
    if (col === 'stock') $('[name=category]', recordModal).addEventListener('change', (e) => {
      if (e.target.value === 'Aluminium materials') aluminiumStockForm({ ...rec, ...Object.fromEntries(new FormData($('form', recordModal))) });
      if (e.target.value === GT_BOARDS.CATEGORY) { closeModal(); boardForm({}); }
    });
  }

  function lockBalance(root) {
    root.querySelectorAll('[name=qty],[name=damagedQty]').forEach(el=>{el.readOnly=true;});
    root.querySelector('.modal-foot').insertAdjacentHTML('beforebegin','<p class="page-sub">Use Receive / issue stock to record movements, counts or damage.</p>');
  }
  function customerQuickAdd(recordModal) {
    const customerSelect = $('[name=clientId]', recordModal);
    if (customerSelect && GT.can('write', 'clients')) {
      const add = document.createElement('button'); add.type = 'button'; add.className = 'customer-quick-add'; add.textContent = '+ New customer';
      customerSelect.closest('label').append(add);
      add.addEventListener('click', e => {
        e.preventDefault();
        clientForm({}, saved => {
          customerSelect.add(new Option(saved.company || saved.name, saved.id, true, true));
          customerSelect.dispatchEvent(new Event('change', { bubbles: true }));
        }, { preserveParent: true });
      });
    }
  }
  function packageOrderLines(root, rec, purchase) {
    const collection = purchase ? 'procurement' : 'sales_orders';
    const orderSelect = $(purchase ? '[name=purchaseId]' : '[name=orderId]', root), lineSelect = $('[name=orderLineId]', root);
    const fill = () => {
      const order = db.get(collection, orderSelect.value), line = order && remainingLines(order,purchase).find(l => l.id === lineSelect.value);
      if (!line) return;
      $('[name=qty]',root).value=line.remaining;
      $('[name=item]', root).value = line.desc; $('[name=unit]', root).value = line.unit || 'pc';
      if (window.GTSelect) GTSelect.refresh($('[name=unit]', root));
    };
    const choices = (selected, autofill) => {
      const order=db.get(collection,orderSelect.value), lines=order?remainingLines(order,purchase):[];
      lineSelect.required=!!order?.items;
      lineSelect.replaceChildren(new Option('Select order item', ''), ...lines.map(l => new Option(`${l.desc} / ${l.remaining} ${l.unit} remaining`, l.id)));
      lineSelect.value = lines.some(l => l.id === selected) ? selected : lines.length === 1 ? lines[0].id : '';
      if (window.GTSelect) GTSelect.refresh(lineSelect); if (autofill) fill();
    };
    choices(rec.orderLineId || '', false);
    const batch=$('[name=stockId]',root);
    batch.addEventListener('change',()=>{const r=db.get('stock',batch.value); if(!r)return; for(const [k,v] of Object.entries({warehouseId:r.warehouseId,unit:GT_INVENTORY.unit(r),batch:r.batch,item:r.item})){const el=root.querySelector('[name='+k+']');if(el){el.value=v||'';if(el.tagName==='SELECT') GTSelect.refresh(el);}}});
    orderSelect.addEventListener('change', () => choices('', true)); lineSelect.addEventListener('change', fill);
  }

  // read-only view for admins who can see but not edit a section
  function viewRecord(col, rec) {
    const rows = FIELDS[col].map((f) => {
      let v = rec[f.name];
      if (f.type === 'select') { const o = (typeof f.options === 'function' ? f.options() : f.options).find((x) => String(Array.isArray(x) ? x[0] : x) === String(v ?? '')); v = o ? (Array.isArray(o) ? o[1] : o) : v; }
      else if (f.type === 'date' && v) v = fmtLong(v);
      else if (f.type === 'number' && /cost|value|amount|salary|vat/i.test(f.name)) v = money(v);
      return `<dt>${esc(f.label)}</dt><dd>${esc(v === undefined || v === '' ? '—' : v)}</dd>`;
    }).join('');
    modal('Details', `<dl class="view-list">${rows}</dl><div class="modal-foot"><button class="pill-btn solid" data-close>Close</button></div>`);
  }

  let clientTab = 'clients';
  PAGES.clients = function () {
    const nNew = db.all('enquiries').filter((e) => e.status === 'New').length;
    if (!GT.hasSection('clients')) clientTab = 'enquiries';
    if (!GT.hasSection('enquiries')) clientTab = 'clients';
    const tabs = !(GT.hasSection('clients') && GT.hasSection('enquiries')) ? '' : `<div class="seg tabs"><button data-ctab="clients" class="${clientTab === 'clients' ? 'on' : ''}">Customers</button><button data-ctab="enquiries" class="${clientTab === 'enquiries' ? 'on' : ''}">Enquiries${nNew ? ` (${nNew})` : ''}</button></div>`;
    if (clientTab === 'enquiries') return tablePage({ key: 'enq', title: 'Customers & enquiries', col: 'enquiries', tabs, columns: [
      { label: 'Date', get: (r) => fmtD(r.date) }, { label: 'Name', get: (r) => r.name }, { label: 'Subject', get: (r) => r.subject || r.message.slice(0, 50) }, { label: 'Email', get: (r) => r.email }, { label: 'Status', get: (r) => chip(r.status), html: true }] });
    tablePage({ key: 'cl', title: 'Customers', col: 'clients', tabs, addLabel: 'ADD CUSTOMER', extraTop: subhead('Register customers here, then select them on sales orders, quotations and invoices.'), columns: [
      { label: 'Company', get: (r) => r.company || '—' }, { label: 'Contact', get: (r) => r.name }, { label: 'Email', get: (r) => r.email }, { label: 'Phone', get: (r) => r.phone },
      { label: 'Invoiced', r: true, get: (r) => money(db.all('invoices').filter((i) => i.clientId === r.id).reduce((s, i) => s + totals(i).total, 0)) },
      { label: 'Balance', r: true, get: (r) => money(db.all('invoices').filter((i) => i.clientId === r.id && i.status !== 'Draft').reduce((s, i) => s + invState(i).bal, 0)) }] });
  };
  function enquiryModal(id) {
    const e = db.get('enquiries', id);
    const m = modal('Client enquiry', `<dl class="req-card" style="display:grid;grid-template-columns:90px 1fr;gap:6px 10px;font-size:14px;padding:14px;border-radius:12px;margin-bottom:14px">
      <dt style="color:var(--muted)">From</dt><dd>${esc(e.name)}</dd><dt style="color:var(--muted)">Email</dt><dd>${esc(e.email)}</dd><dt style="color:var(--muted)">Phone</dt><dd>${esc(e.phone || '—')}</dd>
      <dt style="color:var(--muted)">Date</dt><dd>${fmtLong(e.date)}</dd><dt style="color:var(--muted)">Subject</dt><dd>${esc(e.subject || '—')}</dd><dt style="color:var(--muted)">Message</dt><dd style="white-space:pre-wrap">${esc(e.message)}</dd></dl>
      <div class="modal-foot"><button class="ghost danger left" data-x="del">Delete</button><button class="ghost" data-x="client">Save as customer</button>
      <a class="ghost" href="mailto:${esc(e.email)}?subject=${encodeURIComponent('Re: ' + (e.subject || 'Your enquiry'))}" data-x="mail">Reply by email</a><button class="pill-btn solid" data-x="done">${e.status === 'New' ? 'Mark replied' : 'Mark new'}</button></div>`);
    m.addEventListener('click', (ev) => {
      const x = ev.target.closest('[data-x]'); if (!x) return;
      const a = x.dataset.x;
      if (a === 'del') { if (confirm('Delete this enquiry?')) { db.remove('enquiries', id); closeModal(); route(); } }
      if (a === 'done') { db.update('enquiries', id, { status: e.status === 'New' ? 'Replied' : 'New' }); closeModal(); route(); }
      if (a === 'mail') db.update('enquiries', id, { status: 'Replied' });
      if (a === 'client') clientForm({ name: e.name, email: e.email, phone: e.phone }, () => { db.update('enquiries', id, { status: 'Replied' }); route(); });
    });
  }

  PAGES.vendors = () => tablePage({ key: 've', title: 'Vendors', col: 'vendors', addLabel: 'ADD VENDOR', columns: [
    { label: 'Vendor', get: (r) => r.name }, { label: 'Category', get: (r) => r.category }, { label: 'Contact', get: (r) => r.contact }, { label: 'Phone', get: (r) => r.phone },
    { label: 'Orders', r: true, get: (r) => db.all('procurement').filter((p) => p.vendorId === r.id).length }] });

  function remainingLines(order,purchase) {
    const docs = db.all(purchase?'purchase_receives':'packages').filter(d=>
      (purchase?d.purchaseId:d.orderId)===order.id && (d.inventoryPosted || (!purchase && ['Shipped','Delivered'].includes(d.status))));
    const lines=GT_SALES.lines(order);
    return lines.map(line=>{
      const posted=sum(docs.filter(d=>d.orderLineId===line.id || (!d.orderLineId && (lines.length===1 || line.id==='legacy'))),d=>d.qty);
      return {...line,remaining:Math.max(0,Number((line.qty-posted).toFixed(8)))};
    });
  }
  const outstandingColumn=purchase=>({label:purchase?'To receive':'To dispatch',get:r=>{
    if(r.status==='Cancelled')return '-';
    const lines=remainingLines(r,purchase).filter(l=>l.remaining>0);
    return lines.length ? lines.map(l=>l.desc+' × '+num(l.remaining)+' '+l.unit).join(' / ') : 'Fulfilled';
  }});
  // tonnage of one or more purchase orders; '-' when no line has a known weight
  const tonsText = (orders) => {
    const all = orders.map((r) => GT_SALES.tonnage(r, db.all('items'))), tons = sum(all, (t) => t.tons);
    return tons || !all.some((t) => t.missing) ? tons.toLocaleString('en-NG', { maximumFractionDigits: 3 }) : '-';
  };
  PAGES.procurement = function () {
    const opts = purchaseCategoryOptions(), key = location.hash.split('/')[2] || 'all';
    const sel = opts.find(([k]) => k === key) || opts[0], proc = purchaseCategoryRows(sel[0]), label = sel[0] === 'all' ? '' : sel[1];
    const seg = `<div class="filter-panel"><nav class="seg tabbar so-cats" aria-label="Purchase order category">${opts.map(([k, l]) => `<a href="#/procurement${k === 'all' ? '' : '/' + k}" class="${k === sel[0] ? 'on' : ''}" ${k === sel[0] ? 'aria-current="page"' : ''}>${esc(k === 'all' ? 'All orders' : l)}<span class="n tnum">${purchaseCategoryRows(k).length}</span></a>`).join('')}</nav></div>`;
    const pipe = ['Sourcing', 'Ordered', 'In transit', 'Delivered'].map((s, i) => { const n = proc.filter((p) => p.status === s); return `<div class="pipe p${i + 1}"><small>${s}</small><b class="tnum">${n.length}</b><small class="tnum">${moneyShort(n.reduce((a, p) => a + p.value, 0))}</small></div>`; }).join('');
    const toReceive = proc.filter((r) => orderStockState(r, true).kind === 'ready').length;
    const open = proc.filter((r) => r.status !== 'Cancelled' && orderStockState(r, true).kind !== 'done');
    tablePage({ key: 'pr-' + sel[0], title: label ? `${label} purchase orders` : 'Purchase orders', col: 'procurement', rows: proc, addLabel: 'New purchase order',
      extraTop: `<div class="module-intro"><p>${label ? `Supplier orders for ${esc(label.toLowerCase())}. New orders added here are filed under ${esc(label)}. ` : 'Orders placed with suppliers. '}When goods arrive, press <b>Post to stock</b> on the order: choose the stock batch for each item and stock goes up. Nothing changes stock until then.</p><div>${canSee('receipts') ? '<a href="#/receipts">Purchase receives &rarr;</a>' : ''}${canSee('bills') ? '<a href="#/bills">Bills &rarr;</a>' : ''}</div></div>`
        + kpiRow([[label ? 'Orders' : 'All orders', proc.length], ['Waiting to be received', toReceive, '', toReceive > 0], ['Tons on order', tonsText(open)]])
        + `<div class="pipeline">${pipe}</div>` + seg,
      columns: [
      { label: 'Reference', get: (r) => r.ref }, { label: 'Date', get: (r) => fmtD(r.date) }, { label: 'Supplier', get: (r) => (vendor(r.vendorId) || {}).name || '-' }, ...(GT.can('read','purchase_receives')?[stockActionColumn(true)]:[]), ...(label ? [] : [{ label: 'Category', get: orderCategory }]), { label: 'Items', get: (r) => GT_SALES.lines(r).map((l) => l.desc).join(' / ') || r.item || '-' }, { label: 'Quantities', get: GT_SALES.quantities },
      { label: 'Tons', r: true, get: (r) => tonsText([r]) }, { label: 'Order value', r: true, get: (r) => money(Array.isArray(r.items) ? GT_SALES.total(r) : r.value) }, ...(GT.can('read','purchase_receives')?[outstandingColumn(true)]:[]), { label: 'Status', html: true, get: (r) => chip(r.status) }] });
  };

  PAGES.expenses = function () {
    const ex = db.all('expenses'), ym = today().slice(0, 7);
    const sum = (a) => a.reduce((s, e) => s + e.amount, 0);
    tablePage({ key: 'ex', title: 'Expenses', col: 'expenses', addLabel: 'ADD EXPENSE', rows: ex.slice().sort((a, b) => b.date.localeCompare(a.date)),
      extraTop: `<div class="kpis three"><div class="kpi"><small>This month</small><b class="tnum">${moneyShort(sum(ex.filter((e) => e.date.startsWith(ym))))}</b></div><div class="kpi"><small>This year</small><b class="tnum">${moneyShort(sum(ex.filter((e) => e.date.startsWith(ym.slice(0, 4)))))}</b></div><div class="kpi"><small>Entries</small><b class="tnum">${ex.length}</b></div></div>`,
      columns: [{ label: 'Date', get: (r) => fmtD(r.date) }, { label: 'Description', get: (r) => r.desc }, { label: 'Category', get: (r) => r.category }, { label: 'Vendor', get: (r) => (vendor(r.vendorId) || {}).name || '—' }, { label: 'Amount', r: true, get: (r) => money(r.amount) }] });
  };

  PAGES.payments = function () {
    const pays = db.all('payments').slice().sort((a, b) => b.date.localeCompare(a.date));
    const outstanding = db.all('invoices').filter((i) => i.status !== 'Draft').reduce((s, i) => s + invState(i).bal, 0);
    tablePage({ key: 'pa', title: 'Payments', col: 'payments', addLabel: 'RECORD PAYMENT', rows: pays,
      extraTop: `<div class="kpis three"><div class="kpi accent"><small>Received (all time)</small><b class="tnum">${moneyShort(pays.reduce((s, p) => s + p.amount, 0))}</b></div><div class="kpi"><small>Outstanding</small><b class="tnum" style="color:var(--red)">${moneyShort(outstanding)}</b></div><div class="kpi"><small>Payments</small><b class="tnum">${pays.length}</b></div></div>`,
      columns: [{ label: 'Date', get: (r) => fmtD(r.date) }, { label: 'Invoice', get: (r) => (db.get('invoices', r.invoiceId) || {}).number || '—' }, { label: 'Client', get: (r) => { const i = db.get('invoices', r.invoiceId); return i ? clientName(i) : '—'; } }, { label: 'Method', get: (r) => r.method }, { label: 'Reference', get: (r) => r.ref }, { label: 'Amount', r: true, get: (r) => money(r.amount) }] });
  };

  /* ================= REPORTS ================= */
  PAGES.reports = function () {
    const now = new Date(); const months = [];
    for (let k = 5; k >= 0; k--) { const d = new Date(now.getFullYear(), now.getMonth() - k, 1); months.push(GT.iso(d).slice(0, 7)); }
    const rev = months.map((m) => db.all('payments').filter((p) => p.date.startsWith(m)).reduce((s, p) => s + p.amount, 0));
    const exp = months.map((m) => db.all('expenses').filter((e) => e.date.startsWith(m)).reduce((s, e) => s + e.amount, 0));
    const max = Math.max(1, ...rev, ...exp);
    const yr = String(now.getFullYear());
    const invs = db.all('invoices').filter((i) => i.status !== 'Draft');
    const invoicedY = invs.filter((i) => i.date.startsWith(yr)).reduce((s, i) => s + totals(i).total, 0);
    const collectedY = db.all('payments').filter((p) => p.date.startsWith(yr)).reduce((s, p) => s + p.amount, 0);
    const expY = db.all('expenses').filter((e) => e.date.startsWith(yr)).reduce((s, e) => s + e.amount, 0);
    const aging = { Current: 0, '1–30 days': 0, '31–60 days': 0, '60+ days': 0 };
    invs.forEach((i) => { const s = invState(i); if (s.bal <= 0) return; const late = Math.floor((pd(today()) - pd(dueDate(i))) / 864e5); aging[late <= 0 ? 'Current' : late <= 30 ? '1–30 days' : late <= 60 ? '31–60 days' : '60+ days'] += s.bal; });
    const byClient = {}; invs.forEach((i) => { const n = clientName(i); byClient[n] = (byClient[n] || 0) + totals(i).total; });
    const top = Object.entries(byClient).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const topMax = Math.max(1, ...top.map((t) => t[1]));
    main.innerHTML = `<div class="page">${head('Reports')}
      <div class="kpis">
        <div class="kpi accent"><small>Invoiced ${yr}</small><b class="tnum">${moneyShort(invoicedY)}</b></div>
        <div class="kpi"><small>Collected ${yr}</small><b class="tnum">${moneyShort(collectedY)}</b></div>
        <div class="kpi"><small>Expenses ${yr}</small><b class="tnum">${moneyShort(expY)}</b></div>
        <div class="kpi"><small>Net cash ${yr}</small><b class="tnum" style="color:${collectedY - expY < 0 ? 'var(--red)' : 'var(--green)'}">${moneyShort(collectedY - expY)}</b></div>
      </div>
      <div class="panel" style="margin-bottom:16px"><h3>Cash in vs expenses, last 6 months <span class="legend"><span><i style="background:var(--orange)"></i>Collected</span><span><i style="background:#3b3b44"></i>Expenses</span></span></h3>
        <div class="chart">${months.map((m, i) => `<div class="col"><div class="bars"><div class="bar rev" style="height:${(rev[i] / max) * 100}%" data-v="${moneyShort(rev[i])}"></div><div class="bar exp" style="height:${(exp[i] / max) * 100}%" data-v="${moneyShort(exp[i])}"></div></div></div>`).join('')}</div>
        <div class="chart-x">${months.map((m) => `<span>${MONTHS[Number(m.slice(5)) - 1].slice(0, 3)}</span>`).join('')}</div></div>
      <div class="grid2">
        <div class="panel"><h3>Receivables aging</h3>${Object.entries(aging).map(([k, v]) => `<div class="mini-row" style="cursor:default"><span>${k}</span><b class="tnum" style="color:${k !== 'Current' && v ? 'var(--red)' : ''}">${money(v)}</b></div>`).join('')}</div>
        <div class="panel"><h3>Top clients by invoiced value</h3>${top.map(([n, v]) => `<div style="padding:8px 0;font-size:14px"><div style="display:flex;justify-content:space-between"><span>${esc(n)}</span><b class="tnum">${moneyShort(v)}</b></div><div style="height:6px;background:#f1f1f5;border-radius:3px;margin-top:6px"><div style="height:100%;width:${(v / topMax) * 100}%;background:var(--orange);border-radius:3px"></div></div></div>`).join('') || '<p style="color:var(--muted)">No data yet</p>'}</div>
      </div></div>`;
    EXCEL_VIEW = [
      { name: 'Summary', headers: ['Measure', 'Value'], rows: [['Year', yr], ['Invoiced', invoicedY], ['Collected', collectedY], ['Expenses', expY], ['Net cash', collectedY - expY]] },
      { name: 'Monthly cash and expenses', headers: ['Month', 'Collected', 'Expenses', 'Net cash'], rows: months.map((m, i) => [m, rev[i], exp[i], rev[i] - exp[i]]) },
      { name: 'Receivables ageing', headers: ['Age band', 'Outstanding balance'], rows: Object.entries(aging) },
      { name: 'Top customers all time', headers: ['Customer', 'Invoiced value'], rows: top },
    ];
  };

  /* ================= ACCOUNT ================= */
  // One page for everyone. It shows the account type, then the settings that type can use:
  // head admin → Profile & security, Business settings, Admins; admin → Profile & security, My access.
  P.account = '<circle cx="12" cy="7.8" r="4.3" fill="currentColor"/><path d="M3.4 21.2c.7-4.4 4.1-7.1 8.6-7.1s7.9 2.7 8.6 7.1z" fill="currentColor"/>';
  let aTab = 'profile';
  PAGES.settings = () => location.replace('#/account');
  PAGES.account = function () {
    const sub = location.hash.split('/')[2];
    if (sub) aTab = sub;
    const u = GT.user || {}, isHead = GT.can('settings');
    const tabs = isHead
      ? [['profile', 'Profile & security'], ['business', 'Business settings'], ['admins', `Admins${GT.pendingAdmins ? ` (${GT.pendingAdmins})` : ''}`]]
      : [['profile', 'Profile & security'], ['access', 'My access']];
    if (!tabs.some(([k]) => k === aTab)) aTab = 'profile';
    const initials = (u.name || u.email || '?').trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    main.innerHTML = `<div class="page">${head('Account')}
      <section class="acct-hero">
        <div class="acct-avatar" aria-hidden="true">${esc(initials)}</div>
        <div class="acct-id"><h2>${esc(u.name || 'Your account')}</h2><p>${esc(u.email || '')}</p></div>
        <div class="acct-type"><span class="acct-badge${isHead ? ' head' : ''}">${ic(isHead ? 'star' : 'account')}${esc(GT.roleLabel(u.role))}</span>
          <small>${isHead ? 'Full access to every section. You approve new admins, decide what each one can use, and manage business settings.' : 'Your access is set by the head admin. The sections you can use are listed under My access.'}</small></div>
      </section>
      <div class="seg acct-tabs" role="tablist" aria-label="Account sections">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${aTab === k}" data-atab="${k}" class="${aTab === k ? 'on' : ''}">${esc(l)}</button>`).join('')}</div>
      <div id="acctBody" role="tabpanel"></div></div>`;
    const body = $('#acctBody');
    if (aTab === 'profile') { body.innerHTML = profileHTML(u, isHead); bindProfile(u, isHead); }
    if (aTab === 'business') { body.innerHTML = businessHTML(); bindBusiness(); }
    if (aTab === 'admins') { body.innerHTML = adminsHTML(); loadStaff(); }
    if (aTab === 'access') body.innerHTML = myAccessHTML(u);
  };

  const roField = (label, value) => `<label class="fld">${esc(label)}<input value="${esc(value)}" readonly tabindex="-1"></label>`;
  function profileHTML(u, isHead) {
    return `<div class="grid2 acct-grid">
      <form class="panel" id="profForm" novalidate><h3>Profile</h3>
        ${isHead ? field({ name: 'name', label: 'Name', required: true }, u.name) : roField('Name', u.name || '—')}
        ${roField('Email (used to sign in)', u.email || '')}
        ${roField('Account type', GT.roleLabel(u.role))}
        ${isHead ? '<div class="modal-foot"><button class="pill-btn solid" type="submit">Save profile</button></div>' : '<p class="page-sub" style="margin:4px 0 0">To change your name, ask the head admin.</p>'}
      </form>
      <form class="panel" id="pwForm" novalidate><h3>Password &amp; sign-in</h3>
        ${field({ name: 'current', label: 'Current password', type: 'password', required: true })}
        ${field({ name: 'password', label: 'New password (at least 8 characters)', type: 'password', required: true })}
        ${field({ name: 'confirm', label: 'Confirm new password', type: 'password', required: true })}
        <div class="modal-foot"><button type="button" class="ghost danger left" data-signout>Sign out</button><button class="pill-btn solid" type="submit">Change password</button></div>
      </form></div>`;
  }
  function bindProfile(u, isHead) {
    $('#pwForm [name=current]').setAttribute('autocomplete', 'current-password');
    ['password', 'confirm'].forEach((n) => $(`#pwForm [name=${n}]`).setAttribute('autocomplete', 'new-password'));
    $('[data-signout]').addEventListener('click', async () => { await GT.db.flush(); await GT.auth.signOut(); location.hash = ''; location.reload(); });
    $('#pwForm').addEventListener('submit', async (e) => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
      if (!d.current || !d.password) return toast('Fill in your current and new password');
      if (d.password !== d.confirm) return toast("The new passwords don't match");
      try { await GT.auth.changePassword(d.current, d.password); e.target.reset(); toast('Password changed'); } catch (err) { toast(err.message); }
    });
    if (isHead) $('#profForm').addEventListener('submit', async (e) => {
      e.preventDefault(); const name = new FormData(e.target).get('name').trim();
      if (!name) return toast('Enter your name');
      try { await GT.staff.update(u.id, { name }); await GT.load(); toast('Profile saved'); route(); } catch (err) { toast(err.message); }
    });
  }

  function businessHTML() {
    const s = db.settings();
    return `<div class="grid2 acct-grid">
      <form class="panel" id="setForm"><h3>Business &amp; invoicing</h3>
        <div class="fld-row">${field({ name: 'currency', label: 'Currency', type: 'select', options: [['NGN', 'NGN — Naira (₦)'], ['USD', 'USD — US dollar ($)'], ['GBP', 'GBP — Pound (£)'], ['EUR', 'EUR — Euro (€)']] }, s.currency)}${field({ name: 'taxRate', label: 'Default VAT %', type: 'number', step: 'any' }, s.taxRate)}</div>
        <div class="fld-row">${field({ name: 'invoicePrefix', label: 'Invoice prefix' }, s.invoicePrefix)}${field({ name: 'quotePrefix', label: 'Quotation prefix' }, s.quotePrefix)}</div>
        ${field({ name: 'bankName', label: 'Bank name' }, s.bank.name)}
        <div class="fld-row">${field({ name: 'bankAccount', label: 'Account name' }, s.bank.account)}${field({ name: 'bankNumber', label: 'Account number' }, s.bank.number)}</div>
        ${field({ name: 'defaultNotes', label: 'Default invoice notes', type: 'textarea', rows: 2 }, s.defaultNotes)}
        <div class="fld-row">${field({ name: 'openingCash', label: 'Starting cash balance (Cash flow)', type: 'number', step: 'any' }, s.openingCash || 0)}${field({ name: 'payrollDeductionPct', label: 'Payroll deductions % (PAYE + pension)', type: 'number', step: 'any' }, s.payrollDeductionPct ?? 10)}</div>
        <div class="modal-foot"><button class="pill-btn solid" type="submit">Save settings</button></div>
      </form>
      <div class="panel"><h3>Company</h3>
        <div style="font-size:14px;line-height:1.6"><b>${esc(COMPANY.name)}</b><br>${COMPANY.headOffice.map(esc).join(', ')}<br>USA: ${COMPANY.usOffice.join(', ')} · ${COMPANY.usPhone}<br>${COMPANY.phones.join(' · ')}<br>${COMPANY.email}</div>
        <h3 style="margin-top:22px">Data</h3>
        <p class="page-sub" style="margin:0 0 4px">Load sample records, or clear all business records.</p>
        <div class="modal-foot" style="margin-top:12px"><button class="ghost danger left" data-act="clear-data">Delete all records</button><button class="ghost" data-act="load-demo">Load demo data</button></div></div>
    </div>`;
  }
  function bindBusiness() {
    $('#setForm').addEventListener('submit', (e) => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
      db.saveSettings({ currency: d.currency, taxRate: Number(d.taxRate) || 0, invoicePrefix: d.invoicePrefix, quotePrefix: d.quotePrefix, defaultNotes: d.defaultNotes, openingCash: Number(d.openingCash) || 0, payrollDeductionPct: Number(d.payrollDeductionPct) || 0, bank: { name: d.bankName, account: d.bankAccount, number: d.bankNumber } }).then(() => toast('Settings saved'));
    });
  }
  function adminsHTML() {
    return `<div class="panel"><h3>Admins <a href="#" data-act="add-staff">How to add admins</a></h3>
      <div id="staffList"><p style="color:var(--muted);font-size:14px">Loading…</p></div>
      <p style="font-size:12.5px;color:var(--muted);margin-top:12px">Only you approve admins and set their access. To add someone, send them the admin link and ask them to choose <b>Request admin access</b>.</p></div>`;
  }
  function myAccessHTML(u) {
    const a = u.access || {};
    const rows = GT.SECTIONS.map((k) => { const l = a[k] || 'none'; return `<div class="acc-row"><span>${esc(SECTION_LABELS[k] || k)}</span>${l === 'edit' ? chip('Paid', 'Can edit') : l === 'view' ? chip('Ordered', 'View only') : chip('Draft', 'No access')}</div>`; }).join('');
    return `<div class="panel"><h3>What you can use</h3><div class="acc-grid">${rows}</div>
      <p class="page-sub" style="margin:12px 0 0">Sections you can view may also show related names (for example client names on deliveries). To change your access, ask the head admin.</p></div>`;
  }

  let STAFF = [];
  const SECTION_LABELS = { items: 'Items', clients: 'Clients', enquiries: 'Website enquiries', deals: 'Pipeline', quotations: 'Quotations', invoices: 'Invoices', returns: 'Returns & credit notes', payments: 'Payments',
    procurement: 'Procurement', vendors: 'Vendors', warehouses: 'Warehouses', stock: 'Stock & batches', transfers: 'Transfers', deliveries: 'Deliveries', drivers: 'Drivers & routes',
    expenses: 'Expenses', cost_ledger: 'Cost ledger', reports: 'Reports, P&L, cash flow & VAT', employees: 'Staff (HR)', attendance: 'Attendance', payroll: 'Payroll' };
  const ALL_EDIT = Object.fromEntries(GT.SECTIONS.map((k) => [k, k === 'reports' ? 'view' : 'edit']));
  const PRESETS = [
    ['Full access', ALL_EDIT],
    ['Sales', { items: 'view', clients: 'edit', enquiries: 'edit', deals: 'edit', quotations: 'edit', invoices: 'view', returns: 'edit', deliveries: 'view', sales_orders: 'edit', packages: 'view', documents: 'edit' }],
    ['Procurement & logistics', { items: 'edit', clients: 'view', quotations: 'view', invoices: 'view', procurement: 'edit', vendors: 'edit', warehouses: 'edit', stock: 'edit', transfers: 'edit', deliveries: 'edit', drivers: 'edit', cost_ledger: 'edit', stock_adjustments: 'edit', sales_orders: 'view', packages: 'edit', purchase_receives: 'edit', bills: 'view', documents: 'edit' }],
    ['Finance', { items: 'view', clients: 'edit', quotations: 'edit', invoices: 'edit', returns: 'edit', payments: 'edit', procurement: 'view', vendors: 'view', expenses: 'edit', cost_ledger: 'view', reports: 'view', payroll: 'view', bills: 'edit', documents: 'edit' }],
    ['HR', { employees: 'edit', attendance: 'edit', payroll: 'edit' }],
    ['View only', Object.fromEntries(GT.SECTIONS.map((k) => [k, 'view']))],
    ['No access', {}],
  ];
  function accessSummary(m) {
    if (m.role === 'Owner') return 'Full access · approves admins';
    if (m.role === 'Pending') return 'Waiting for your approval';
    if (m.role === 'Disabled') return 'No access';
    const a = m.access || {};
    const e = GT.SECTIONS.filter((k) => a[k] === 'edit').length, v = GT.SECTIONS.filter((k) => a[k] === 'view').length;
    return !e && !v ? 'Approved, but no sections yet' : [e && `${e} can edit`, v && `${v} view only`].filter(Boolean).join(' · ');
  }
  async function loadStaff() {
    const el = $('#staffList'); if (!el) return;
    try { STAFF = await GT.staff.list(); } catch (e) { el.textContent = e.message; return; }
    const CH = { Owner: 'Request', Pending: 'Pending', Disabled: 'Declined', Staff: 'Accepted' };
    const order = { Pending: 0, Owner: 1, Staff: 2, Disabled: 3 };
    el.innerHTML = STAFF.slice().sort((a, b) => order[a.role] - order[b.role]).map((m) => `<div class="mini-row" data-staff="${m.id}">
      <div>${esc(m.name || m.email)}${m.id === GT.user.id ? ' <small style="display:inline">(you)</small>' : ''}<small>${esc(m.email)} · ${esc(accessSummary(m))}</small></div>
      ${m.role === 'Pending' ? '<span class="pill-btn solid sm">Review</span>' : chip(CH[m.role] || 'Draft', GT.roleLabel(m.role))}</div>`).join('');
    const n = STAFF.filter((m) => m.role === 'Pending').length;
    if (n !== GT.pendingAdmins) { await GT.load().catch(() => {}); renderNav('account'); }
  }
  function staffForm(id) {
    if (!id) {
      return modal('Adding admins', `<p style="font-size:14px;line-height:1.6">Admins create their own sign-in, so passwords are never shared:</p>
        <ol style="font-size:14px;line-height:1.7;margin:10px 0 16px 20px"><li>Send them this link: <b>${esc(location.origin + location.pathname)}</b></li><li>They choose <b>Request admin access</b> and confirm their email.</li><li>They appear here as <b>Review</b>. Open them, choose what they can see and edit, then approve.</li></ol>
        <div class="modal-foot"><button class="pill-btn solid" data-close>Got it</button></div>`);
    }
    const m0 = STAFF.find((x) => x.id === id);
    if (!m0) return;
    if (m0.role === 'Owner') {
      return formModal('Head admin', [{ name: 'name', label: 'Name', required: true }], m0, async (d) => {
        try { await GT.staff.update(id, { name: d.name }); toast('Saved'); } catch (e) { toast(e.message); } loadStaff();
      });
    }
    let status = m0.role === 'Pending' ? 'Staff' : m0.role;
    let access = { ...(m0.access || {}) };
    const lvlBtns = (k) => (k === 'reports' ? ['none', 'view'] : ['none', 'view', 'edit'])
      .map((l) => `<button type="button" data-k="${k}" data-l="${l}" class="${(access[k] || 'none') === l ? 'on' : ''}">${{ none: 'No access', view: 'View', edit: 'Edit' }[l]}</button>`).join('');
    const m = modal(m0.role === 'Pending' ? 'Approve admin' : 'Admin access', `
      <form novalidate>
        <p class="acc-who"><b>${esc(m0.name || m0.email)}</b><br><span>${esc(m0.email)}</span></p>
        ${field({ name: 'name', label: 'Name', required: true }, m0.name)}
        <div class="fld">Status<div class="toggle" data-status>
          <button type="button" data-s="Staff" class="${status === 'Staff' ? 'on' : ''}">${m0.role === 'Pending' ? 'Approve' : 'Active'}</button>
          ${m0.role === 'Pending' ? '<button type="button" data-s="Pending" class="">Not yet</button>' : ''}
          <button type="button" data-s="Disabled" class="${status === 'Disabled' ? 'on' : ''}">${m0.role === 'Pending' ? 'Decline' : 'Disabled'}</button></div></div>
        <div class="acc-wrap"${status === 'Staff' ? '' : ' hidden'}>
          <div class="fld" style="margin-bottom:6px">Quick presets</div>
          <div class="seg acc-presets">${PRESETS.map(([n], i) => `<button type="button" data-p="${i}">${n}</button>`).join('')}</div>
          <div class="acc-grid">${GT.SECTIONS.map((k) => `<div class="acc-row"><span>${SECTION_LABELS[k]}</span><div class="acc-lv">${lvlBtns(k)}</div></div>`).join('')}</div>
          <p class="acc-note">View lets them see a section. Edit also lets them add, change and delete. Settings and admin approval stay with you, the head admin.</p>
        </div>
        <div class="modal-foot"><button type="button" class="ghost" data-close>Cancel</button><button class="pill-btn solid" type="submit">${m0.role === 'Pending' ? 'Save decision' : 'Save access'}</button></div>
      </form>`, { wide: true });
    const wrap = $('.acc-wrap', m);
    const paint = () => {
      m.querySelectorAll('.acc-lv button').forEach((b) => b.classList.toggle('on', (access[b.dataset.k] || 'none') === b.dataset.l));
      m.querySelectorAll('[data-s]').forEach((b) => b.classList.toggle('on', b.dataset.s === status));
      wrap.hidden = status !== 'Staff';
    };
    m.addEventListener('click', (e) => {
      const lv = e.target.closest('.acc-lv button'); if (lv) { access[lv.dataset.k] = lv.dataset.l; return paint(); }
      const p = e.target.closest('[data-p]'); if (p) { access = { ...PRESETS[Number(p.dataset.p)][1] }; return paint(); }
      const st = e.target.closest('[data-s]'); if (st) { status = st.dataset.s; return paint(); }
    });
    $('form', m).addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = $('[name=name]', m).value.trim() || m0.name;
      if (status === 'Staff' && !GT.SECTIONS.some((k) => access[k] && access[k] !== 'none') && !confirm('This admin will be approved but can\'t see any section yet. Continue?')) return;
      const clean = {}; GT.SECTIONS.forEach((k) => { if (access[k] && access[k] !== 'none') clean[k] = access[k]; });
      try {
        await GT.staff.update(id, { name, role: status, access: clean });
        closeModal();
        toast(m0.role === 'Pending' ? (status === 'Staff' ? 'Admin approved' : status === 'Disabled' ? 'Request declined' : 'Saved') : 'Access updated');
      } catch (err) { toast(err.message); }
      loadStaff();
    });
  }
  function searchModal() {
    const m = modal('Search your business', `<div class="search" style="background:#f4f4f7;margin-bottom:10px">${ic('search')}<input data-q placeholder="Pages, items, customers, orders, invoices..."></div><div class="pick-list" data-res></div>`);
    const res = $('[data-res]', m);
    $('[data-q]', m).addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim(); if (!q) { res.innerHTML = ''; return; }
      const hits = [];
      NAV.forEach(([, pages]) => pages.forEach(([page, label]) => { if (canSee(page) && label.toLowerCase().includes(q)) hits.push(['#/' + page, label, 'Page']); }));
      if (canSee('clients')) db.all('clients').forEach((c) => { if ((c.name + c.company + c.email).toLowerCase().includes(q)) hits.push(['#/clients', c.company || c.name, 'Client', c.id]); });
      ['invoices', 'quotations'].filter(canSee).forEach((k) => db.all(k).forEach((d) => { if ((d.number + clientName(d)).toLowerCase().includes(q)) hits.push([`#/${k}/${d.id}`, `${d.number} - ${clientName(d)}`, k === 'invoices' ? 'Invoice' : 'Quotation']); }));
      Object.entries(PAGE_COL).filter(([page]) => canSee(page) && !['clients', 'invoices', 'quotations', 'categories'].includes(page)).forEach(([page, col]) => {
        const entry = NAV.flatMap(([, pages]) => pages).find(([k]) => k === page);
        db.all(col).forEach((r) => { if (JSON.stringify(r).toLowerCase().includes(q)) hits.push(['#/' + page, r.ref || r.code || r.name || r.item || r.desc || 'Record', entry ? entry[1] : page]); });
      });
      res.innerHTML = hits.slice(0, 30).map((h) => `<a class="pick" href="${esc(h[0])}" ${h[3] ? `data-cl="${esc(h[3])}"` : ''}><span><b>${esc(h[1])}</b><small>${esc(h[2])}</small></span></a>`).join('') || '<p style="color:var(--muted);padding:10px">No matches</p>';
    });
    res.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a) return; closeModal(); if (a.dataset.cl) { e.preventDefault(); location.hash = '#/clients'; setTimeout(() => clientForm(db.get('clients', a.dataset.cl)), 50); } });
  }

  /* ================= OPERATIONS MODULES =================
   * Pipeline, Returns & credit notes, Warehouses, Stock & batches, Transfers, Deliveries,
   * Drivers & routes, Cost ledger, P&L, Cash flow, VAT summary, Staff, Attendance, Payroll. */
  Object.assign(P, {
    pipeline: '<path d="M3 4h18l-7 8.5V19l-4 2v-8.5z" fill="currentColor"/>',
    returns: '<path d="M9 4 4 9l5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    warehouses: '<path d="M2 9.5 12 3l10 6.5V21H2z" fill="currentColor"/><rect x="7" y="13" width="10" height="8" fill="#fbfbfd"/><path d="M7 16.2h10M7 18.8h10" stroke="currentColor" stroke-width="1.3"/>',
    stock: '<rect x="3" y="12.5" width="8" height="8" rx="1.2" fill="currentColor"/><rect x="13" y="12.5" width="8" height="8" rx="1.2" fill="currentColor"/><rect x="8" y="3" width="8" height="8" rx="1.2" fill="currentColor"/>',
    transfers: '<path d="M4 8h15l-4-4M20 16H5l4 4" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>',
    deliveries: '<path d="M2 5h12v11H2zM14 8.5h4.5l3.5 4V16h-8z" fill="currentColor"/><circle cx="6.5" cy="17.5" r="2.3" fill="currentColor" stroke="#fbfbfd" stroke-width="1.4"/><circle cx="17.5" cy="17.5" r="2.3" fill="currentColor" stroke="#fbfbfd" stroke-width="1.4"/><path d="M5 10.5l2 2 4-4" fill="none" stroke="#fbfbfd" stroke-width="1.7" stroke-linecap="round"/>',
    drivers: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/><path d="M3.8 10.6 9.6 12M14.4 12l5.8-1.4M12 14.4v6" stroke="currentColor" stroke-width="2.2"/>',
    pnl: '<path d="M5 20v-8M11 20V5M17 20v-6M2 20.5h20" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
    cashflow: '<path d="M3 17l5.5-5.5 4 4L20 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M14.5 8H20v5.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    vat: '<rect x="3" y="3" width="18" height="18" rx="3.5" fill="currentColor"/><path d="M8 16 16 8" stroke="#fbfbfd" stroke-width="2" stroke-linecap="round"/><circle cx="8.6" cy="8.6" r="1.7" fill="#fbfbfd"/><circle cx="15.4" cy="15.4" r="1.7" fill="#fbfbfd"/>',
    costledger: '<path d="M6 2.5h11.5A1.5 1.5 0 0 1 19 4v17.5H7.5A2.5 2.5 0 0 1 5 19V3.5a1 1 0 0 1 1-1z" fill="currentColor"/><path d="M9 7.5h6.5M9 11.5h6.5M9 15.5h4" stroke="#fbfbfd" stroke-width="1.8"/>',
    employees: '<rect x="4" y="2.5" width="16" height="19" rx="2.5" fill="currentColor"/><circle cx="12" cy="10" r="3" fill="#fbfbfd"/><path d="M7.5 17.5c.9-2.1 2.5-3.1 4.5-3.1s3.6 1 4.5 3.1" fill="none" stroke="#fbfbfd" stroke-width="1.8" stroke-linecap="round"/>',
    attendance: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.2" fill="currentColor"/><path d="M3.5 10h17" stroke="#fbfbfd" stroke-width="2"/><path d="M8 2.8v4M16 2.8v4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M8.6 14.8l2.2 2.2 4.4-4.4" fill="none" stroke="#fbfbfd" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
    payroll: '<rect x="2" y="6" width="20" height="12.5" rx="2.2" fill="currentColor"/><circle cx="12" cy="12.25" r="3.1" fill="#fbfbfd"/><circle cx="5.6" cy="12.25" r="1.1" fill="#fbfbfd"/><circle cx="18.4" cy="12.25" r="1.1" fill="#fbfbfd"/>',
  });

  // small helpers
  const pick = (col, label, empty = '—') => () => [['', empty]].concat(db.all(col).map((r) => [r.id, label(r)]));
  const nm = (col, id, key = 'name') => { const r = id && db.get(col, id); return r ? (typeof key === 'function' ? key(r) : r[key]) || '—' : '—'; };
  const clientLabel = (c) => c.company || c.name;
  const invLabel = (i) => `${i.number} — ${clientName(i)}`;
  const sum = (arr, f) => arr.reduce((s, x) => s + (Number(f(x)) || 0), 0);
  const daysBetween = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
  const inRange = (date, [a, b]) => !!date && date >= a && date <= b;
  const monthRange = (offset = 0) => { const d = new Date(); const s = new Date(d.getFullYear(), d.getMonth() + offset, 1); return [GT.iso(s), GT.iso(new Date(s.getFullYear(), s.getMonth() + 1, 0))]; };
  const monthName = (ym) => { const [y, m] = ym.split('-').map(Number); return `${MONTHS[m - 1]} ${y}`; };
  const subhead = (t) => `<p class="page-sub">${t}</p>`;
  const num = (n) => (Number(n) || 0).toLocaleString('en-NG');
  function nextRef(col, prefix, pad = 3) {
    const n = db.all(col).map((r) => parseInt(String(r.ref || '').replace(/\D/g, ''), 10) || 0);
    return prefix + String((n.length ? Math.max(...n) : 0) + 1).padStart(pad, '0');
  }
  const kpiRow = (items) => `<div class="kpis${items.length === 3 ? ' three' : items.length === 2 ? ' two' : ''}">${items.map(([l, v, s, accent]) => `<div class="kpi${accent ? ' accent' : ''}"><small>${l}</small><b class="tnum">${v}</b>${s ? `<span>${s}</span>` : ''}</div>`).join('')}</div>`;
  const TONE = { Pending: 'Pending', Approved: 'Ordered', Credited: 'Paid', Rejected: 'Declined', Draft: 'Draft', Applied: 'Paid', Void: 'Declined',
    Planned: 'Draft', 'In transit': 'In transit', Completed: 'Paid', Cancelled: 'Declined', Scheduled: 'Draft', 'Out for delivery': 'In transit', Delivered: 'Paid', Failed: 'Overdue',
    Available: 'Paid', 'On route': 'In transit', 'Off duty': 'Draft', Active: 'Paid', 'On leave': 'Pending', Exited: 'Declined',
    Present: 'Paid', Late: 'Pending', Absent: 'Overdue', Processing: 'Pending', Paid: 'Paid',
    Healthy: 'Paid', Watch: 'Pending', 'Expiring soon': 'Request', Expired: 'Overdue', 'No expiry': 'Draft',
    Revalued: 'Ordered', 'New supplier': 'In transit', 'New batch': 'Draft', Discount: 'Paid',
    'New lead': 'Draft', Contacted: 'Ordered', Quoted: 'Pending', Negotiation: 'Request', Won: 'Paid', Lost: 'Declined' };
  const sc = (st) => chip(TONE[st] || 'Draft', st || '—');
  const STAGES = ['New lead', 'Contacted', 'Quoted', 'Negotiation', 'Won', 'Lost'];

  /* ---------- forms ---------- */
  Object.assign(FIELDS, {
    deals: [{ name: 'company', label: 'Company / prospect', required: true },
      { name: 'contact', label: 'Contact person', half: true }, { name: 'phone', label: 'Phone', type: 'tel', half: true },
      { name: 'value', label: 'Estimated value', type: 'number', min: 0, step: 'any', half: true }, { name: 'stage', label: 'Stage', type: 'select', options: STAGES, half: true },
      { name: 'source', label: 'Source', type: 'select', options: ['Website', 'Referral', 'Walk-in', 'Tender', 'Existing client', 'Other'], half: true },
      { name: 'clientId', label: 'Linked client', type: 'select', options: pick('clients', clientLabel, 'Not a client yet'), half: true },
      { name: 'email', label: 'Email', type: 'email' }, { name: 'notes', label: 'Notes', type: 'textarea', rows: 2 }],
    returns: [{ name: 'ref', label: 'Return no.', required: true, half: true }, { name: 'date', label: 'Date', type: 'date', half: true },
      { name: 'clientId', label: 'Client', type: 'select', options: pick('clients', clientLabel), half: true },
      { name: 'invoiceId', label: 'Invoice', type: 'select', options: pick('invoices', invLabel), half: true },
      { name: 'item', label: 'Item returned', required: true },
      { name: 'qty', label: 'Quantity', type: 'number', min: 0, step: 'any', half: true },
      { name: 'reason', label: 'Reason', type: 'select', options: ['Damaged in transit', 'Wrong item delivered', 'Near-expiry', 'Faulty', 'Excess quantity', 'Other'], half: true },
      { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'Approved', 'Credited', 'Rejected'] }, { name: 'notes', label: 'Notes', type: 'textarea', rows: 2 }],
    credit_notes: [{ name: 'ref', label: 'Credit note no.', required: true, half: true }, { name: 'date', label: 'Date', type: 'date', half: true },
      { name: 'clientId', label: 'Client', type: 'select', options: pick('clients', clientLabel), half: true },
      { name: 'invoiceId', label: 'Against invoice', type: 'select', options: pick('invoices', invLabel), half: true },
      { name: 'amount', label: 'Amount', type: 'number', min: 0, step: 'any', required: true, half: true },
      { name: 'status', label: 'Status (Applied reduces the invoice balance)', type: 'select', options: ['Draft', 'Approved', 'Applied', 'Void'], half: true },
      { name: 'returnId', label: 'Linked return', type: 'select', options: pick('returns', (r) => `${r.ref} — ${r.item}`) }, { name: 'reason', label: 'Reason', type: 'textarea', rows: 2 }],
    warehouses: [{ name: 'name', label: 'Warehouse name', required: true }, { name: 'location', label: 'Location' },
      { name: 'type', label: 'Type', type: 'select', options: ['Ambient', 'Chilled', 'Bonded', 'Open yard'], half: true }, { name: 'manager', label: 'Manager', half: true },
      { name: 'capacity', label: 'Capacity', type: 'number', min: 0, half: true }, { name: 'unit', label: 'Unit (pallets, crates, units…)', half: true }],
    stock: [{ name: 'itemId', label: 'Catalogue variant (optional for legacy stock)', type: 'select', options: () => [['', 'Not linked'], ...db.all('items').filter(i => i.active !== false).map(i => [i.id, `${i.code} - ${itemTitle(i)}`])] },
      { name: 'unit', label: 'Stock base unit (must match linked item)', type: 'select', options: ['pc', 'length', 'sheet', 'kg', 'ton', 'bundle', 'set', 'box', 'roll', 'm', 'm2'], half: true },
      { name: 'reorderLevel', label: 'Reorder level (base units)', type: 'number', min: 0, step: 'any', half: true },
      { name: 'item', label: 'Item', required: true, suggest: () => db.all('items').map((i) => `${i.code} - ${itemTitle(i)}`) }, { name: 'sku', label: 'SKU / code', half: true }, { name: 'batch', label: 'Batch no.', half: true },
      { name: 'category', label: 'Stock category', type: 'select', required: true, options: () => [['', 'Select stock category'], ...STOCK_CATEGORIES.map(([, label]) => [label, label])] },
      { name: 'warehouseId', label: 'Warehouse', type: 'select', options: pick('warehouses', (w) => w.name), half: true },
      { name: 'vendorId', label: 'Supplier', type: 'select', options: pick('vendors', (v) => v.name), half: true },
      { name: 'qty', label: 'Quantity on hand', type: 'number', min: 0, step: 'any', half: true }, { name: 'unitCost', label: 'Unit cost', type: 'number', min: 0, step: 'any', half: true },
      { name: 'expiry', label: 'Expiry date (optional)', type: 'date', half: true }, { name: 'received', label: 'Received', type: 'date', half: true },
      { name: 'notes', label: 'Notes', type: 'textarea', rows: 2 }],
    transfers: [{ name: 'ref', label: 'Transfer no.', required: true, half: true }, { name: 'date', label: 'Date', type: 'date', half: true },
      { name: 'fromId', label: 'From', type: 'select', options: pick('warehouses', (w) => w.name), half: true },
      { name: 'toId', label: 'To', type: 'select', options: pick('warehouses', (w) => w.name), half: true },
      { name: 'item', label: 'Item', required: true }, { name: 'qty', label: 'Quantity', type: 'number', min: 0, step: 'any', half: true },
      { name: 'status', label: 'Status', type: 'select', options: ['Planned', 'In transit', 'Completed', 'Cancelled'], half: true }, { name: 'notes', label: 'Notes', type: 'textarea', rows: 2 }],
    deliveries: [{ name: 'ref', label: 'Delivery no.', required: true, half: true },
      { name: 'dispatched', label: 'Dispatched', type: 'datetime-local', half: true },
      { name: 'invoiceId', label: 'Invoice', type: 'select', options: pick('invoices', invLabel), half: true },
      { name: 'clientId', label: 'Client (filled from invoice if empty)', type: 'select', options: pick('clients', clientLabel), half: true },
      { name: 'driverId', label: 'Driver', type: 'select', options: pick('drivers', (d) => d.name), half: true }, { name: 'route', label: 'Route / destination', half: true },
      { name: 'status', label: 'Status', type: 'select', options: ['Scheduled', 'Out for delivery', 'Delivered', 'Failed'], half: true },
      { name: 'pod', label: 'Proof of delivery', type: 'select', options: [['', '—'], 'Signed', 'Photo', 'Customer unavailable', 'Refused'], half: true },
      { name: 'receivedBy', label: 'Received by' }, { name: 'notes', label: 'Notes', type: 'textarea', rows: 2 }],
    drivers: [{ name: 'name', label: 'Driver name', required: true }, { name: 'phone', label: 'Phone', type: 'tel', half: true },
      { name: 'status', label: 'Status', type: 'select', options: ['Available', 'On route', 'Off duty'], half: true },
      { name: 'vehicle', label: 'Vehicle', half: true }, { name: 'plate', label: 'Plate number', half: true }, { name: 'route', label: 'Usual route' }],
    cost_ledger: [{ name: 'date', label: 'Date', type: 'date', half: true }, { name: 'change', label: 'Change', type: 'select', options: ['Revalued', 'New supplier', 'New batch', 'Discount'], half: true },
      { name: 'item', label: 'Item', required: true }, { name: 'vendorId', label: 'Supplier', type: 'select', options: pick('vendors', (v) => v.name) },
      { name: 'oldCost', label: 'Old unit cost', type: 'number', min: 0, step: 'any', half: true }, { name: 'newCost', label: 'New unit cost', type: 'number', min: 0, step: 'any', half: true },
      { name: 'reason', label: 'Reason', type: 'textarea', rows: 2 }],
    employees: [{ name: 'name', label: 'Full name', required: true }, { name: 'role', label: 'Job title', half: true },
      { name: 'department', label: 'Department', type: 'select', options: ['Management', 'Procurement', 'Sales', 'Finance', 'Logistics', 'Warehousing', 'Admin'], half: true },
      { name: 'phone', label: 'Phone', type: 'tel', half: true }, { name: 'email', label: 'Email', type: 'email', half: true },
      { name: 'joined', label: 'Date joined', type: 'date', half: true }, { name: 'status', label: 'Status', type: 'select', options: ['Active', 'On leave', 'Exited'], half: true },
      { name: 'salary', label: 'Monthly gross salary', type: 'number', min: 0, step: 'any' }, { name: 'notes', label: 'Notes', type: 'textarea', rows: 2 }],
  });
  FIELDS.expenses.push({ name: 'vat', label: 'VAT paid (input VAT, optional)', type: 'number', min: 0, step: 'any' });
  FIELDS.expenses[1].options = ['Freight & clearing', 'Transport', 'Logistics & fuel', 'Office', 'Rent & utilities', 'Salaries', 'Purchases', 'Marketing', 'Utilities', 'Other'];

  const localNow = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
  const DEF = {
    deals: () => ({ stage: 'New lead', source: 'Website', stageDate: today() }),
    returns: () => ({ ref: nextRef('returns', 'RT-'), date: today(), status: 'Pending', reason: 'Damaged in transit', qty: 1 }),
    credit_notes: () => ({ ref: nextRef('credit_notes', 'CN-', 4), date: today(), status: 'Draft' }),
    warehouses: () => ({ type: 'Ambient', unit: 'units' }),
    stock: () => ({ received: today(), category: (STOCK_CATEGORIES.find(([key]) => key === stockCategoryKey()) || [])[1] || '' }),
    transfers: () => ({ ref: nextRef('transfers', 'TR-'), date: today(), status: 'Planned' }),
    deliveries: () => ({ ref: nextRef('deliveries', 'DEL-'), status: 'Scheduled', dispatched: localNow() }),
    drivers: () => ({ status: 'Available' }),
    cost_ledger: () => ({ date: today(), change: 'Revalued' }),
    employees: () => ({ status: 'Active', joined: today(), department: 'Procurement' }),
  };
  const TITLES = { deals: 'deal', returns: 'return', credit_notes: 'credit note', warehouses: 'warehouse', stock: 'stock batch', transfers: 'transfer', deliveries: 'delivery', drivers: 'driver', cost_ledger: 'cost entry', employees: 'staff member' };
  const fromInvoice = (d) => { if (!d.clientId && d.invoiceId) d.clientId = (db.get('invoices', d.invoiceId) || {}).clientId || ''; };
  const HOOK = {
    deals(d, old) { if (!old || old.stage !== d.stage) d.stageDate = today(); },
    returns: fromInvoice, credit_notes: fromInvoice, deliveries: fromInvoice,
    stock(d, old) {
      const combined = { ...old, ...d }, b = GT_INVENTORY.balance(combined);
      if (b.reserved + b.damaged > b.qty) throw new Error('On-hand quantity must cover reserved and damaged goods.');
      if (d.itemId) {
        const item = db.get('items', d.itemId);
        if (!item || GT_INVENTORY.unit(combined) !== (item.unit || 'pc')) throw new Error('Select a catalogue variant with the same stock base unit.');
      }
      // Migration 012 records valuation changes only after the stock write succeeds.
    },
  };

  /* ---------- Pipeline ---------- */
  PAGES.pipeline = function () {
    const deals = db.all('deals');
    const open = deals.filter((d) => !['Won', 'Lost'].includes(d.stage));
    const canW = GT.can('write', 'deals');
    main.innerHTML = `<div class="page">${head('Pipeline', { label: 'NEW DEAL', act: 'add-deals' })}
      ${subhead(`${open.length} open deal${open.length === 1 ? '' : 's'} · ${moneyShort(sum(open, (d) => d.value))} in play`)}
      <div class="board">${STAGES.map((st) => { const ds = deals.filter((d) => (d.stage || 'New lead') === st); return `<section class="board-col">
        <header><span>${sc(st)}</span><b class="tnum">${ds.length}</b></header><div class="board-sum tnum">${moneyShort(sum(ds, (d) => d.value))}</div>
        ${ds.map((d) => `<article class="deal" data-edit="deals:${d.id}" tabindex="0"><b>${esc(d.company)}</b><small>${esc(d.contact || d.source || '')}</small>
          <div class="deal-foot"><span class="tnum">${moneyShort(d.value)}</span><span class="deal-age">${['Won', 'Lost'].includes(st) ? 'Closed' : Math.max(0, daysBetween(d.stageDate || today(), today())) + 'd in stage'}</span>
          ${canW && !['Won', 'Lost'].includes(st) ? `<button class="deal-adv" data-adv="${d.id}" title="Move to ${STAGES[STAGES.indexOf(st) + 1]}" aria-label="Move ${esc(d.company)} to ${STAGES[STAGES.indexOf(st) + 1]}">${ic('chevR')}</button>` : ''}</div></article>`).join('') || '<p class="board-empty">No deals</p>'}
      </section>`; }).join('')}</div></div>${fab('NEW DEAL', 'add-deals')}`;
  };
  function advanceDeal(id) {
    const d = db.get('deals', id); if (!d) return;
    const next = STAGES[STAGES.indexOf(d.stage || 'New lead') + 1]; if (!next || next === 'Lost') return;
    const patch = { stage: next, stageDate: today() };
    if (next === 'Won' && !d.clientId && GT.can('write', 'clients') && confirm(`${d.company} is won. Add them as a client?`)) {
      const c = db.insert('clients', { company: d.company, name: d.contact || d.company, email: d.email || '', phone: d.phone || '', address: '' });
      patch.clientId = c.id;
    }
    db.update('deals', id, patch); toast(`${d.company} moved to ${next}`); PAGES.pipeline();
  }

  /* ---------- Returns & credit notes ---------- */
  let rTab = 'returns';
  PAGES.returns = function () {
    const tabs = `<div class="seg tabs"><button data-rtab="returns" class="${rTab === 'returns' ? 'on' : ''}">Returns</button><button data-rtab="credit_notes" class="${rTab === 'credit_notes' ? 'on' : ''}">Credit notes</button></div>`;
    const cl = (id) => nm('clients', id, clientLabel), inv = (id) => nm('invoices', id, 'number');
    if (rTab === 'credit_notes') {
      const cns = db.all('credit_notes');
      return tablePage({ key: 'cn', title: 'Returns & credit notes', col: 'credit_notes', tabs, addLabel: 'NEW CREDIT NOTE',
        extraTop: kpiRow([['Applied to invoices', moneyShort(sum(cns.filter((c) => c.status === 'Applied'), (c) => c.amount)), 'reduces balances', true], ['Awaiting', moneyShort(sum(cns.filter((c) => ['Draft', 'Approved'].includes(c.status)), (c) => c.amount))], ['Credit notes', cns.length]]),
        columns: [{ label: 'Credit note', get: (r) => r.ref }, { label: 'Date', get: (r) => fmtD(r.date) }, { label: 'Client', get: (r) => cl(r.clientId) }, { label: 'Invoice', get: (r) => inv(r.invoiceId) },
          { label: 'Amount', r: true, get: (r) => money(r.amount) }, { label: 'Status', html: true, get: (r) => sc(r.status) }] });
    }
    const rts = db.all('returns');
    tablePage({ key: 'rt', title: 'Returns & credit notes', col: 'returns', tabs, addLabel: 'LOG RETURN',
      extraTop: subhead('Select a posted dispatch, inspect the goods and approve the return before posting. Damaged goods stay off the available balance.') + kpiRow([['Pending review', rts.filter((r) => r.status === 'Pending').length, '', true], ['Approved', rts.filter((r) => r.status === 'Approved').length], ['Credited', rts.filter((r) => r.status === 'Credited').length], ['Rejected', rts.filter((r) => r.status === 'Rejected').length]]),
      columns: [{ label: 'Return', get: (r) => r.ref }, { label: 'Date', get: (r) => fmtD(r.date) }, { label: 'Client', get: (r) => cl(r.clientId) }, { label: 'Item', get: (r) => r.item },
        { label: 'Qty', r: true, get: (r) => num(r.qty) }, { label: 'Reason', get: (r) => r.reason }, { label: 'Invoice', get: (r) => inv(r.invoiceId) }, { label: 'Status', html: true, get: (r) => sc(r.status) }, {label:'Condition',get:r=>r.condition||'-'}, postingColumn('returns')] });
  };

  /* ---------- Warehouses & stock ---------- */
  const siteStock = w => GT_INVENTORY.warehouse(db.all('stock'),w);
  function batchState(s) {
    if (!s.expiry) return 'No expiry';
    const d = daysBetween(today(), s.expiry);
    return d < 0 ? 'Expired' : d <= 14 ? 'Expiring soon' : d <= 45 ? 'Watch' : 'Healthy';
  }
  PAGES.warehouses = function () {
    const ws = db.all('warehouses');
    const pctOf = w => siteStock(w).percent;
    const hot = ws.filter((w) => pctOf(w) >= 90);
    main.innerHTML = `<div class="page">${head('Warehouses', { label: 'NEW WAREHOUSE', act: 'add-warehouses' })}${subhead('On hand is grouped by unit. Capacity percentages require one matching unit, such as pc, sheet or kg.')}
      ${hot.map((w) => `<a class="notice" href="#/transfers"><b>${esc(w.name)} is ${pctOf(w)}% full</b><span>Plan a transfer →</span></a>`).join('')}
      <div class="card-grid">${ws.map((w) => { const oh = siteStock(w).totals.map(([u,q])=>num(q)+' '+u).join(' / ') || '0', pct = Math.min(100, pctOf(w)); return `<article class="tile" data-edit="warehouses:${w.id}" tabindex="0">
        <h4>${esc(w.name)}</h4><small>${esc([w.location, w.type].filter(Boolean).join(' · ') || '—')}</small>
        <div class="util"><div class="util-top"><span>Utilisation</span><b class="tnum">${Number(w.capacity) ? pctOf(w) + '%' : '—'}</b></div><div class="util-bar"><i style="width:${pct}%" class="${pct >= 90 ? 'hot' : pct >= 75 ? 'warm' : ''}"></i></div></div>
        <dl class="tile-stats"><div><dt>Capacity</dt><dd class="tnum">${Number(w.capacity) ? num(w.capacity) + ' ' + esc(w.unit || '') : '—'}</dd></div><div><dt>On hand</dt><dd class="tnum">${esc(oh)}</dd></div></dl></article>`; }).join('') || '<div class="empty">No warehouses yet.</div>'}</div>
    </div>${fab('NEW WAREHOUSE', 'add-warehouses')}`;
  };
  function aluminiumStockPage() {
    const rows = stockCategoryRows('aluminium-materials').slice().sort((a, b) => String(a.sku || '').localeCompare(String(b.sku || ''), undefined, { numeric: true }));
    const catalogue = db.all('items'), details = rows.map((r) => GT_ALUMINIUM.metrics(r, catalogue));
    const totalTons = sum(details, (m) => m.tons), value = sum(details, (m) => m.value), pieces = sum(details, (m) => m.qty);
    const missingWeight = details.filter((m) => m.tons == null).length, missingPrice = details.filter((m) => m.qty > 0 && m.price == null).length;
    const rates = [...new Set(details.map((m) => m.price).filter((p) => p != null))];
    const canW = GT.can('write', 'stock');
    const edit = (action, label) => canW ? `<button class="al-kpi-edit" data-al-price="${action}">${ic('pen')}<span>${label}</span></button>` : '';
    const cards = `<div class="aluminium-kpis">
      <div class="kpi accent"><small>Stock value</small><b class="tnum">${moneyShort(value)}</b><span>Quantity in tons &times; price per ton</span>${edit('value', 'Edit valuation')}</div>
      <div class="kpi"><small>Total tons in stock</small><b class="tnum">${dec(totalTons, 4)}</b><span>Metric tons (1,000 kg)</span></div>
      <div class="kpi"><small>Unit price per ton</small><b class="tnum">${rates.length === 1 ? moneyShort(rates[0]) : rates.length ? 'Varies' : alDefaultRate() != null ? moneyShort(alDefaultRate()) : '\u2014'}</b><span>${rates.length > 1 ? 'Individual prices per profile' : rates.length ? 'Aluminium valuation rate' : alDefaultRate() != null ? 'Default for new batches' : 'Aluminium valuation rate'}</span>${edit('price', 'Edit price per ton')}</div>
      <div class="kpi"><small>Total pieces / lengths</small><b class="tnum">${num(pieces)}</b><span>${details.filter((m) => m.needsReorder).length} batch(es) at reorder level</span></div>
      <div class="kpi"><small>Damaged pieces</small><b class="tnum">${num(sum(details, (m) => m.damaged))}</b><span>Included in pieces on hand</span></div>
    </div>`;
    const m = (r) => GT_ALUMINIUM.metrics(r, catalogue);
    tablePage({ key: 'aluminium', title: 'Aluminium materials', col: 'stock', rows, addLabel: 'ADD ALUMINIUM STOCK',
      extraTop: `<p class="page-sub">Aluminium profiles &middot; dimensions, piece counts and tonnage valuation</p>${cards}${missingWeight || missingPrice ? `<p class="al-data-notice">${missingWeight ? `${missingWeight} batch(es) need weight or pieces per ton to calculate tonnage. ` : ''}${missingPrice ? `${missingPrice} batch(es) need a price per ton. ` : ''}Totals include the values currently available.</p>` : ''}`,
      tabs: '<a class="ghost" href="#/stock">All stock</a>',
      columns: [
        { label: 'S/N', get: (r) => rows.indexOf(r) + 1 }, { label: 'Code', get: (r) => m(r).code || '-' },
        { label: 'Brand', get: (r) => m(r).brand || '-' }, { label: 'Gauge (mm)', r: true, get: (r) => dec(m(r).gauge, 2) },
        { label: 'Name', get: (r) => m(r).name }, { label: 'Length (m)', r: true, get: (r) => dec(m(r).length, 2) },
        { label: 'Wt/pc (kg)', r: true, get: (r) => dec(m(r).weight, 4) }, { label: 'Pcs/ton', r: true, get: (r) => dec(m(r).pcsPerTon, 2) },
        { label: 'Qty (pcs)', r: true, get: (r) => num(m(r).qty) }, { label: 'Reserved', r: true, get: r => num(GT_INVENTORY.balance(r).reserved) }, { label: 'Available', r: true, get: r => num(GT_INVENTORY.balance(r).available) }, { label: 'Qty (tons)', r: true, get: (r) => dec(m(r).tons, 4) },
        { label: 'Price/ton', r: true, get: (r) => m(r).price == null ? '-' : money(m(r).price) },
        { label: 'Stock value', r: true, get: (r) => m(r).value == null ? '-' : money(m(r).value) },
        { label: 'Remark', get: (r) => r.notes || '-' },
      ] });
    $('.page', main).classList.add('aluminium-page');
    $('.table-wrap', main).classList.add('aluminium-table');
    EXCEL_VIEW.unshift({ name: 'Summary', headers: ['Measure', 'Value'], rows: [['Stock value', value], ['Total metric tons', totalTons], ['Total pieces', pieces], ['Damaged pieces', sum(details, (m) => m.damaged)], ['Unit price per ton', rates.length === 1 ? rates[0] : 'Varies or unset'], ['Missing weight or conversion', missingWeight], ['Missing price', missingPrice]] });
  }
  // default price per ton for new batches (kept in business settings; only the head admin can change settings)
  const alDefaultRate = () => { const v = db.settings().aluminiumPricePerTon; return v == null || v === '' ? null : Number(v); };
  function aluminiumPriceModal(mode) {
    if (!GT.can('write', 'stock')) return toast("Your role doesn't allow editing aluminium prices.");
    const rows = stockCategoryRows('aluminium-materials'), catalogue = db.all('items');
    const metrics = rows.map((r) => GT_ALUMINIUM.metrics(r, catalogue));
    const known = metrics.filter((m) => m.tonsPerPiece), missing = rows.length - known.length;
    const tons = sum(known, (m) => m.tons), value = sum(known, (m) => m.value);
    const prices = [...new Set(metrics.map((m) => m.price).filter((v) => v != null))];
    const currentRate = prices.length === 1 ? prices[0] : alDefaultRate();
    if (mode === 'value' && !(tons > 0)) {
      const why = !rows.length ? 'There is no aluminium stock yet, so there is no tonnage to value.'
        : missing ? `${missing} of ${rows.length} batch(es) have no weight per piece or pieces per ton, so their tonnage is unknown${known.length ? ' and the rest add up to 0 tons' : ''}.`
        : 'The aluminium stock on hand adds up to 0 tons.';
      const m = modal('Edit aluminium stock valuation', `<p class="page-sub" style="margin:0 0 10px">The valuation is spread over tonnage (price per ton = total value &divide; total tons). ${why}</p>
        <p class="page-sub" style="margin:0 0 6px">Set a price per ton now and the value is calculated as soon as quantities and weights are recorded.</p>
        <div class="modal-foot"><button type="button" class="ghost" data-close>Close</button><button type="button" class="pill-btn solid" data-al-switch>Set price per ton</button></div>`);
      $('[data-al-switch]', m).addEventListener('click', () => { closeModal(); aluminiumPriceModal('price'); });
      return;
    }
    const label = mode === 'value' ? 'Total stock value (₦)' : 'Unit price per ton (₦)';
    const dlg = formModal(mode === 'value' ? 'Edit aluminium stock valuation' : 'Edit aluminium price per ton',
      [{ name: 'amount', label, type: 'number', min: 0, step: 'any', required: true }],
      { amount: mode === 'value' ? value : (currentRate ?? '') }, (d) => {
        if (!(d.amount >= 0)) throw new Error('Enter an amount of zero or more.');
        const price = mode === 'value' ? d.amount / tons : d.amount;
        rows.forEach((r, k) => {
          // batches with a weight get a recalculated unit cost; others keep the price until a weight is added
          const patch = metrics[k].tonsPerPiece ? GT_ALUMINIUM.reprice(r, price, catalogue) : { unitPricePerTon: price };
          HOOK.stock({ ...r, ...patch }, r); db.update('stock', r.id, patch);
        });
        if (GT.can('settings')) db.saveSettings({ aluminiumPricePerTon: price });
        toast(rows.length ? `Aluminium price set to ${moneyShort(price)} per ton` : `Default price set to ${moneyShort(price)} per ton for new batches`); route();
      });
    const scope = !rows.length ? (GT.can('settings') ? 'There is no aluminium stock yet: this becomes the default price per ton for new batches.' : 'There is no aluminium stock yet. Add a batch first (only the head admin can set a default price for new batches).')
      : `Applies one price per ton to all ${rows.length} aluminium batch(es).${missing ? ` ${missing} batch(es) without a weight keep the price and are valued once their weight is added.` : ''}`;
    $('form', dlg).insertAdjacentHTML('afterbegin', `<p class="page-sub">${scope} ${mode === 'value' ? `The price is total value &divide; ${dec(tons, 4)} tons.` : 'Stock value is recalculated from tonnage.'}</p>`);
    if (!rows.length && !GT.can('settings')) { const b = $('button[type=submit]', dlg); if (b) b.disabled = true; }
  }
  function aluminiumStockForm(rec = {}) {
    const catalogue = db.all('items'), p = GT_ALUMINIUM.metrics(rec, catalogue);
    const rows = stockCategoryRows('aluminium-materials'), rates = [...new Set(rows.map((r) => GT_ALUMINIUM.metrics(r, catalogue).price).filter((v) => v != null))];
    const record = { ...rec, sku: p.code, item: p.name, brand: p.brand || '', gauge: p.gauge ?? '', length: p.length ?? '', weight: p.weight ?? '', pcsPerTon: p.pcsPerTon ?? '',
      qty: rec.qty ?? 0, damagedQty: rec.damagedQty ?? 0, unitPricePerTon: p.price ?? (rates.length === 1 ? rates[0] : alDefaultRate() ?? ''), received: rec.received || today() };
    const fields = [
      { name: 'itemId', label: 'Catalogue profile (optional)', type: 'select', options: () => [['', 'Enter profile manually'], ...catalogue.filter((i) => i.active !== false && itemGroup(i) === 'Aluminium materials').map((i) => [i.id, `${i.code} / ${i.brand || '-'} / ${i.gauge ?? '-'}mm / ${i.name}`])] },
      { name: 'unit', label: 'Stock base unit', type: 'select', options: ['pc', 'length'] },
      { name: 'sku', label: 'Code', required: true, half: true }, { name: 'brand', label: 'Brand', half: true },
      { name: 'item', label: 'Name / description', required: true },
      { name: 'gauge', label: 'Gauge (mm)', type: 'number', min: 0, step: 'any', nullable: true, half: true },
      { name: 'length', label: 'Length (m)', type: 'number', min: 0, step: 'any', nullable: true, half: true },
      { name: 'weight', label: 'Weight per piece (kg)', type: 'number', min: 0, step: 'any', nullable: true, half: true },
      { name: 'pcsPerTon', label: 'Pieces per ton (if supplied)', type: 'number', min: 0, step: 'any', nullable: true, half: true },
      { name: 'qty', label: 'Quantity on hand (pieces / lengths)', type: 'number', required: true, min: 0, step: 1, half: true },
      { name: 'unitPricePerTon', label: 'Unit price per ton', type: 'number', required: true, min: 0, step: 'any', half: true },
      { name: 'damagedQty', label: 'Damaged pieces (included in quantity)', type: 'number', min: 0, step: 1, half: true },
      { name: 'reorderLevel', label: 'Reorder level (pieces)', type: 'number', min: 0, step: 1, nullable: true, half: true },
      { name: 'warehouseId', label: 'Warehouse', type: 'select', options: pick('warehouses', (w) => w.name), half: true },
      { name: 'vendorId', label: 'Supplier', type: 'select', options: pick('vendors', (v) => v.name), half: true },
      { name: 'batch', label: 'Batch / bundle reference', half: true }, { name: 'received', label: 'Received', type: 'date', half: true },
      { name: 'notes', label: 'Remark', type: 'textarea', rows: 2 },
    ];
    if (!GT.can('write', 'stock')) {
      return modal('Aluminium stock details', `<dl class="view-list">${fields.filter((f) => f.name !== 'itemId').map((f) => {
        const v = f.name === 'warehouseId' ? nm('warehouses', record.warehouseId) : f.name === 'vendorId' ? nm('vendors', record.vendorId) : record[f.name];
        return `<dt>${esc(f.label)}</dt><dd>${esc(v ?? '-')}</dd>`;
      }).join('')}<dt>Quantity (tons)</dt><dd>${dec(p.tons, 4)}</dd><dt>Stock value</dt><dd>${p.value == null ? '-' : money(p.value)}</dd></dl><div class="modal-foot"><button class="ghost" data-close>Close</button></div>`);
    }
    const dlg = formModal(rec.id ? 'Edit aluminium stock' : 'Add aluminium stock', fields, record, (d) => {
      if (d.damagedQty > d.qty) throw new Error('Damaged pieces cannot exceed the quantity on hand.');
      if (!(d.weight > 0 || d.pcsPerTon > 0)) throw new Error('Enter weight per piece or pieces per ton to calculate tonnage.');
      d.category = 'Aluminium materials';
      Object.assign(d, GT_ALUMINIUM.reprice(d, d.unitPricePerTon, catalogue));
      HOOK.stock(d, rec.id ? db.get('stock', rec.id) : null);
      if (rec.id) db.update('stock', rec.id, d); else db.insert('stock', d);
      toast('Aluminium stock saved'); route();
    });
    if(rec.id) lockBalance(dlg);
    dlg.classList.add('wide', 'aluminium-form');
    const form = $('form', dlg);
    $('.modal-foot', dlg).insertAdjacentHTML('beforebegin', '<div class="al-calculation" aria-live="polite"></div>');
    const preview = () => {
      const d = Object.fromEntries(new FormData(form));
      const v = GT_ALUMINIUM.metrics(d, catalogue);
      $('.al-calculation', dlg).innerHTML = `<div><small>Quantity in tons</small><b>${dec(v.tons, 4)}</b></div><div><small>Stock value</small><b>${v.value == null ? '-' : money(v.value)}</b></div><p>Tons = pieces &times; weight per piece &divide; 1,000; if weight is unavailable, pieces &divide; pieces per ton. Value = tons &times; price per ton.</p>`;
    };
    $('[name=itemId]', dlg).addEventListener('change', (e) => {
      const item = catalogue.find((i) => i.id === e.target.value); if (!item) return;
      for (const [name, value] of Object.entries({ unit: item.unit || 'pc', sku: item.code, item: item.name, brand: item.brand, gauge: item.gauge, length: item.length, weight: item.weight, pcsPerTon: item.pcsPerTon })) $('[name=' + name + ']', dlg).value = value ?? '';
      preview();
    });
    form.addEventListener('input', preview); form.addEventListener('change', preview); preview();
  }
  let inventoryFilter='all', siteFilter='';
  PAGES.stock = function () {
    const key = stockCategoryOptions().some(([k]) => k === stockCategoryKey()) ? stockCategoryKey() : 'all';
    if (key === 'aluminium-materials') return aluminiumStockPage();
    if (key === GT_BOARDS.PAGE_KEY) return wallBoardsPage();
    const locationRows=stockCategoryRows(key).filter(r=>!siteFilter || (r.warehouseId||'none')===siteFilter);
    const filters = {
      all:['All batches',()=>true],
      low:['Reorder',r=>GT_INVENTORY.balance(r).available<=Number(r.reorderLevel||0)],
      reserved:['Reserved',r=>Number(r.reservedQty)>0],
      damaged:['Damaged',r=>Number(r.damagedQty)>0],
      expired:['Expired',r=>GT_INVENTORY.expired(r)],
      review:['Needs review',r=>!r.itemId || !db.get('items',r.itemId) || !db.get('warehouses',r.warehouseId) || !(Number(r.unitCost)>0)]
    };
    const segments='<div class="seg tabs">'+Object.entries(filters).map(([k,[label,match]])=>`<button data-inv-filter="${k}" class="${k===inventoryFilter?'on':''}">${label} (${locationRows.filter(match).length})</button>`).join('')+'</div>';
    const rows = locationRows.filter(filters[inventoryFilter][1]).sort((a, b) => (a.expiry || '9999').localeCompare(b.expiry || '9999'));
    const soon = rows.filter((s) => batchState(s) === 'Expiring soon').length, gone = rows.filter((s) => batchState(s) === 'Expired').length;
    tablePage({ key: 'st', title: 'Stock & batches', col: 'stock', rows, addLabel: 'ADD BATCH',
      tabs: `<label class="stock-category-filter">Stock category<select data-stock-category aria-label="Filter by stock category">${stockCategoryOptions().map(([k, label]) => `<option value="${k}" ${key === k ? 'selected' : ''}>${esc(label)} (${stockCategoryRows(k).length})</option>`).join('')}</select></label><label class="stock-category-filter">Warehouse<select data-site-filter>${[['','All warehouses'],['none','Unassigned'],...db.all('warehouses').map(w=>[w.id,w.name])].map(([id,label])=>`<option value="${esc(id)}" ${id===siteFilter?'selected':''}>${esc(label)}</option>`).join('')}</select></label>`,
      extraTop: subhead('Receive, reserve, dispatch and count stock using Receive / issue stock. Available excludes expired, reserved and damaged goods. Needs review flags missing links, locations or costs. Quantities are shown in each batch’s own unit.')
        + kpiRow([['Stock value', moneyShort(sum(rows, (s) => (s.qty || 0) * (s.unitCost || 0))), `${rows.length} batch${rows.length === 1 ? '' : 'es'}`, true], ['Expiring within 14 days', soon], ['Expired', gone], ['Warehouses', db.all('warehouses').length]]) + segments,
      columns: [{ label: 'Item', get: (r) => r.item }, { label: 'Category', get: stockCategoryLabel }, { label: 'Warehouse', get: (r) => nm('warehouses', r.warehouseId) }, { label: 'Batch', get: (r) => r.batch || '-' },
        { label: 'Expiry', get: (r) => (r.expiry ? fmtD(r.expiry) : '-') }, { label: 'Unit', get: GT_INVENTORY.unit },
        { label: 'On hand', r: true, get: r => num(GT_INVENTORY.balance(r).qty) }, { label: 'Reserved', r: true, get: r => num(GT_INVENTORY.balance(r).reserved) },
        { label: 'Damaged', r: true, get: r => num(GT_INVENTORY.balance(r).damaged) }, { label: 'Available', r: true, get: r => num(GT_INVENTORY.balance(r).available) },
        { label: 'Reorder', get: r => GT_INVENTORY.balance(r).available <= Number(r.reorderLevel || 0) ? 'Reorder' : 'In stock' }, { label: 'Unit cost', r: true, get: (r) => money(r.unitCost) },
        { label: 'Value', r: true, get: (r) => money((r.qty || 0) * (r.unitCost || 0)) }, { label: 'Status', html: true, get: (r) => sc(batchState(r)) }] });
  };
  PAGES.transfers = function () {
    const ts = db.all('transfers'), wh = (id) => nm('warehouses', id);
    tablePage({ key: 'tr', title: 'Transfers', col: 'transfers', addLabel: 'NEW TRANSFER',
      extraTop: subhead('Select source and destination batches linked to the same catalogue variant, in different warehouses. Post to stock moves both balances together and marks the transfer Completed. Quantities use the batches’ shared base unit.')
        + kpiRow([['In transit', ts.filter((t) => t.status === 'In transit').length, '', true], ['Planned', ts.filter((t) => t.status === 'Planned').length], ['Completed', ts.filter((t) => t.status === 'Completed').length]]),
      columns: [{ label: 'Transfer', get: (r) => r.ref }, { label: 'Date', get: (r) => fmtD(r.date) }, { label: 'From', get: (r) => wh(r.fromId) }, { label: 'To', get: (r) => wh(r.toId) },
        { label: 'Item', get: (r) => r.item }, { label: 'Qty', r: true, get: (r) => num(r.qty) }, { label: 'Status', html: true, get: (r) => sc(r.status) }, postingColumn('transfers')] });
  };

  /* ---------- Deliveries & drivers ---------- */
  const fmtDT = (s) => (s ? `${fmtD(s.slice(0, 10))} ${s.slice(11, 16)}` : '—');
  PAGES.deliveries = function () {
    const ds = db.all('deliveries');
    const delivered = ds.filter((d) => d.status === 'Delivered');
    const pod = delivered.length ? Math.round(delivered.filter((d) => ['Signed', 'Photo'].includes(d.pod)).length / delivered.length * 100) + '%' : '—';
    tablePage({ key: 'dl', title: 'Deliveries', col: 'deliveries', addLabel: 'NEW DELIVERY',
      extraTop: subhead('Dispatch and proof-of-delivery tracking')
        + kpiRow([['Out for delivery', ds.filter((d) => d.status === 'Out for delivery').length, '', true], ['Delivered today', delivered.filter((d) => (d.dispatched || '').slice(0, 10) === today()).length], ['Failed', ds.filter((d) => d.status === 'Failed').length, 'needs a redo'], ['Proof captured', pod, 'of delivered']]),
      columns: [{ label: 'Delivery', get: (r) => r.ref }, { label: 'Invoice', get: (r) => nm('invoices', r.invoiceId, 'number') }, { label: 'Client', get: (r) => nm('clients', r.clientId, clientLabel) },
        { label: 'Driver', get: (r) => nm('drivers', r.driverId) }, { label: 'Route', get: (r) => r.route || '—' }, { label: 'Dispatched', get: (r) => fmtDT(r.dispatched) },
        { label: 'Status', html: true, get: (r) => sc(r.status) }, { label: 'Proof', get: (r) => r.pod || '—' }] });
  };
  PAGES.drivers = function () {
    const drs = db.all('drivers');
    const todayCount = (id) => db.all('deliveries').filter((d) => d.driverId === id && (d.dispatched || '').slice(0, 10) === today()).length;
    main.innerHTML = `<div class="page">${head('Drivers & routes', { label: 'ADD DRIVER', act: 'add-drivers' })}${subhead('Fleet and route assignments')}
      ${kpiRow([['Available', drs.filter((d) => d.status === 'Available').length, '', true], ['On route', drs.filter((d) => d.status === 'On route').length], ['Off duty', drs.filter((d) => d.status === 'Off duty').length]])}
      <div class="card-grid">${drs.map((d) => `<article class="tile" data-edit="drivers:${d.id}" tabindex="0">
        <div class="tile-top"><h4>${esc(d.name)}</h4>${sc(d.status)}</div><small>${esc([d.vehicle, d.plate, d.route].filter(Boolean).join(' · ') || '—')}</small>
        <dl class="tile-stats"><div><dt>Deliveries today</dt><dd class="tnum">${todayCount(d.id)}</dd></div><div><dt>Phone</dt><dd>${d.phone ? `<a href="tel:${esc(d.phone)}" data-stop>${esc(d.phone)}</a>` : '—'}</dd></div></dl></article>`).join('') || '<div class="empty">No drivers yet.</div>'}</div>
    </div>${fab('ADD DRIVER', 'add-drivers')}`;
  };

  /* ---------- Cost ledger ---------- */
  PAGES.costledger = function () {
    const rows = db.all('cost_ledger').slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const pct = (r) => (Number(r.oldCost) ? ((r.newCost - r.oldCost) / r.oldCost) * 100 : null);
    tablePage({ key: 'cl', title: 'Cost ledger', col: 'cost_ledger', rows, addLabel: 'ADD COST ENTRY',
      extraTop: subhead('Auditable history of item cost changes. Edits to unit cost in Stock &amp; batches are added here automatically.'),
      columns: [{ label: 'Date', get: (r) => fmtD(r.date) }, { label: 'Item', get: (r) => r.item }, { label: 'Change', html: true, get: (r) => sc(r.change) }, { label: 'Supplier', get: (r) => nm('vendors', r.vendorId) },
        { label: 'Old cost', r: true, get: (r) => (r.oldCost ? money(r.oldCost) : '—') }, { label: 'New cost', r: true, get: (r) => money(r.newCost) },
        { label: 'Change %', r: true, html: true, get: (r) => { const p = pct(r); return p === null ? '—' : `<span style="color:${p > 0 ? 'var(--red)' : 'var(--green)'}">${p > 0 ? '+' : ''}${p.toFixed(1)}%</span>`; } },
        { label: 'Reason', get: (r) => r.reason || '—' }] });
  };

  /* ---------- Financial statements ---------- */
  let plPeriod = 'month';
  const periodRange = (p) => (p === 'last' ? monthRange(-1) : p === 'ytd' ? [new Date().getFullYear() + '-01-01', today()] : monthRange(0));
  function plFigures(r) {
    const invs = db.all('invoices').filter((i) => i.status !== 'Draft' && inRange(i.date, r));
    const credits = sum(db.all('credit_notes').filter((c) => c.status === 'Applied' && inRange(c.date, r)), (c) => c.amount);
    const sales = sum(invs, (i) => { const t = totals(i); return t.subtotal - t.discount; });
    const revenue = sales - credits;
    const exps = db.all('expenses').filter((e) => inRange(e.date, r));
    const net = (e) => (Number(e.amount) || 0) - (Number(e.vat) || 0);
    const procured = sum(db.all('procurement').filter((p) => ['Ordered', 'In transit', 'Delivered'].includes(p.status) && inRange(p.date, r)), (p) => p.value);
    const cogs = procured + sum(exps.filter((e) => e.category === 'Purchases'), net);
    const opex = {};
    exps.filter((e) => e.category !== 'Purchases').forEach((e) => { const k = e.category || 'Other'; opex[k] = (opex[k] || 0) + net(e); });
    const opTotal = sum(Object.values(opex), (v) => v);
    return { sales, credits, revenue, procured, cogs, gross: revenue - cogs, opex, opTotal, net: revenue - cogs - opTotal };
  }
  const pctOfRev = (v, f) => (f.revenue ? `${((v / f.revenue) * 100).toFixed(1)}% margin` : '');
  PAGES.pnl = function () {
    const f = plFigures(periodRange(plPeriod));
    const line = (label, v, cls = '') => `<tr class="static ${cls}"><td>${label}</td><td class="r tnum">${v < 0 ? '(' + money(-v) + ')' : money(v)}</td></tr>`;
    main.innerHTML = `<div class="page">${head('P&L statement')}
      <div class="seg pl-seg">${[['month', 'This month'], ['last', 'Last month'], ['ytd', 'Year to date']].map(([k, l]) => `<button data-pl="${k}" class="${plPeriod === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      ${kpiRow([['Revenue', moneyShort(f.revenue), 'excluding VAT', true], ['Gross profit', moneyShort(f.gross), pctOfRev(f.gross, f)], ['Operating expenses', moneyShort(f.opTotal)], ['Net profit', moneyShort(f.net), pctOfRev(f.net, f)]])}
      <div class="panel"><table class="statement"><tbody>
        <tr class="static sec"><td colspan="2">Revenue</td></tr>
        ${line('Invoiced sales (excl. VAT)', f.sales)}${f.credits ? line('Less credit notes applied', -f.credits) : ''}
        ${line('Total revenue', f.revenue, 'sub')}
        <tr class="static sec"><td colspan="2">Cost of sales</td></tr>
        ${line('Procurement orders and purchases', f.cogs)}
        ${line(`Gross profit${f.revenue ? ` <span class="muted">(${((f.gross / f.revenue) * 100).toFixed(1)}%)</span>` : ''}`, f.gross, 'sub')}
        <tr class="static sec"><td colspan="2">Operating expenses</td></tr>
        ${Object.entries(f.opex).sort((a, b) => b[1] - a[1]).map(([k, v]) => line(esc(k), v)).join('') || '<tr class="static"><td class="muted" colspan="2">No operating expenses in this period</td></tr>'}
        ${line('Total operating expenses', f.opTotal, 'sub')}
        ${line(`Net profit${f.revenue ? ` <span class="muted">(${((f.net / f.revenue) * 100).toFixed(1)}%)</span>` : ''}`, f.net, 'grand')}
      </tbody></table>
      <p class="page-sub" style="margin:14px 0 0">Excludes VAT. Cost of sales = procurement orders (ordered, in transit or delivered) plus Purchases expenses.</p></div></div>`;
    EXCEL_VIEW = [{ name: 'Profit and loss', headers: ['Description', 'Amount'], rows: [
      ['Invoiced sales (excl. VAT)', f.sales], ['Less applied credit notes', -f.credits], ['Total revenue', f.revenue],
      ['Procurement orders and purchases', f.cogs], ['Gross profit', f.gross],
      ...Object.entries(f.opex).sort((a, b) => b[1] - a[1]), ['Total operating expenses', f.opTotal], ['Net profit', f.net],
    ] }];
  };

  PAGES.cashflow = function () {
    const s = db.settings(), opening0 = Number(s.openingCash) || 0;
    const [a, b] = monthRange(0);
    const pays = db.all('payments'), exps = db.all('expenses');
    const openM = opening0 + sum(pays.filter((p) => p.date < a), (p) => p.amount) - sum(exps.filter((e) => e.date < a), (e) => e.amount);
    const cin = sum(pays.filter((p) => inRange(p.date, [a, b])), (p) => p.amount), cout = sum(exps.filter((e) => inRange(e.date, [a, b])), (e) => e.amount);
    const now = new Date(), mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
    const weeks = [];
    for (let k = 5; k >= 0; k--) {
      const st = new Date(mon); st.setDate(mon.getDate() - 7 * k); const en = new Date(st); en.setDate(st.getDate() + 6);
      const r = [GT.iso(st), GT.iso(en)];
      weeks.push({ label: `${st.getDate()} ${MONTHS[st.getMonth()].slice(0, 3)}`, cin: sum(pays.filter((p) => inRange(p.date, r)), (p) => p.amount), cout: sum(exps.filter((e) => inRange(e.date, r)), (e) => e.amount) });
    }
    const max = Math.max(1, ...weeks.map((w) => Math.max(w.cin, w.cout)));
    main.innerHTML = `<div class="page">${head('Cash flow')}${subhead(`${MONTHS[now.getMonth()]} to date. Cash in is payments received; cash out is expenses (including paid payroll).`)}
      ${!opening0 && GT.can('settings') ? '<a class="notice" href="#/account/business"><b>Set your starting cash balance for accurate balances</b><span>Settings →</span></a>' : ''}
      ${kpiRow([['Opening balance', moneyShort(openM), `1 ${MONTHS[now.getMonth()]}`], ['Cash in', moneyShort(cin)], ['Cash out', moneyShort(cout)], ['Closing balance', moneyShort(openM + cin - cout), 'today', true]])}
      <div class="panel"><h3>Weekly cash in vs cash out <span class="legend"><span><i style="background:var(--orange)"></i>Cash in</span><span><i style="background:#3b3b44"></i>Cash out</span></span></h3>
        <div class="chart">${weeks.map((w) => `<div class="col"><div class="bars"><div class="bar rev" style="height:${(w.cin / max) * 100}%" data-v="${moneyShort(w.cin)}"></div><div class="bar exp" style="height:${(w.cout / max) * 100}%" data-v="${moneyShort(w.cout)}"></div></div></div>`).join('')}</div>
        <div class="chart-x">${weeks.map((w) => `<span>${w.label}</span>`).join('')}</div></div></div>`;
    EXCEL_VIEW = [
      { name: 'Summary', headers: ['Measure', 'Amount'], rows: [['Opening balance', openM], ['Cash in', cin], ['Cash out', cout], ['Closing balance', openM + cin - cout]] },
      { name: 'Weekly cash flow', headers: ['Week commencing', 'Cash in', 'Cash out', 'Net cash'], rows: weeks.map((w) => [w.label, w.cin, w.cout, w.cin - w.cout]) },
    ];
  };

  let vatYm = null;
  PAGES.vat = function () {
    vatYm = vatYm || today().slice(0, 7);
    const [y, m] = vatYm.split('-').map(Number), r = [vatYm + '-01', GT.iso(new Date(y, m, 0))];
    const out = db.all('invoices').filter((i) => i.status !== 'Draft' && i.taxOn && inRange(i.date, r)).map((i) => { const t = totals(i); return { date: i.date, type: 'Output', ref: i.number, who: clientName(i), base: t.subtotal - t.discount, vat: t.tax }; });
    const inp = db.all('expenses').filter((e) => Number(e.vat) > 0 && inRange(e.date, r)).map((e) => ({ date: e.date, type: 'Input', ref: e.desc, who: nm('vendors', e.vendorId), base: (Number(e.amount) || 0) - Number(e.vat), vat: Number(e.vat) }));
    const rows = out.concat(inp).sort((a, b) => b.date.localeCompare(a.date));
    const o = sum(out, (x) => x.vat), i = sum(inp, (x) => x.vat);
    main.innerHTML = `<div class="page">${head('VAT summary')}
      <div class="month-pill vat-nav"><button data-vatnav="-1" aria-label="Previous month">${ic('chevL', 'i" style="width:16px;height:16px')}</button><span>${ic('cal', 'i" style="width:18px;height:18px')}${monthName(vatYm)}</span><button data-vatnav="1" aria-label="Next month">${ic('chevR', 'i" style="width:16px;height:16px')}</button></div>
      ${subhead(`VAT at ${Number(db.settings().taxRate)}%: output VAT on your invoices vs input VAT on expenses. Enter “VAT paid” when logging an expense to claim input VAT.`)}
      ${kpiRow([['Output VAT (on sales)', money(o)], ['Input VAT (on purchases)', money(i)], ['Net VAT payable', money(o - i), o - i < 0 ? 'refundable' : 'for this month', true]])}
      <div class="table-wrap"><table><thead><tr><th>Date</th><th>Type</th><th>Reference</th><th>Client / supplier</th><th class="r">Base amount</th><th class="r">VAT</th></tr></thead><tbody>
      ${rows.map((x) => `<tr class="static"><td data-label="Date">${fmtD(x.date)}</td><td data-label="Type">${chip(x.type === 'Output' ? 'Request' : 'Ordered', x.type)}</td><td data-label="Reference">${esc(x.ref)}</td><td data-label="Client / supplier">${esc(x.who)}</td><td class="r tnum" data-label="Base amount">${money(x.base)}</td><td class="r tnum" data-label="VAT">${money(x.vat)}</td></tr>`).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:40px">No VAT transactions this month.</td></tr>'}
      </tbody></table></div></div>`;
    EXCEL_VIEW = [
      { name: 'Summary', headers: ['Measure', 'Value'], rows: [['Period', vatYm], ['Output VAT', o], ['Input VAT', i], ['Net VAT payable', o - i]] },
      { name: 'VAT transactions', headers: ['Date', 'Type', 'Reference', 'Customer or supplier', 'Base amount', 'VAT'], rows: rows.map((x) => [x.date, x.type, x.ref, x.who, x.base, x.vat]) },
    ];
  };

  /* ---------- HR: staff, attendance, payroll ---------- */
  PAGES.employees = function () {
    const es = db.all('employees'), active = es.filter((e) => e.status !== 'Exited');
    const showPay = GT.can('read', 'payroll') || GT.can('write', 'employees');
    tablePage({ key: 'em', title: 'Staff', col: 'employees', addLabel: 'ADD STAFF',
      extraTop: subhead('Employee directory (separate from admin accounts)')
        + kpiRow([['Headcount', active.length, '', true], ['On leave', es.filter((e) => e.status === 'On leave').length], showPay ? ['Monthly payroll', moneyShort(sum(active, (e) => e.salary)), 'gross'] : ['Departments', new Set(active.map((e) => e.department)).size]]),
      columns: [{ label: 'Name', get: (r) => r.name }, { label: 'Job title', get: (r) => r.role || '—' }, { label: 'Department', get: (r) => r.department || '—' }, { label: 'Phone', get: (r) => r.phone || '—' },
        { label: 'Joined', get: (r) => (r.joined ? fmtD(r.joined) : '—') }].concat(showPay ? [{ label: 'Salary', r: true, get: (r) => money(r.salary) }] : []).concat([{ label: 'Status', html: true, get: (r) => sc(r.status) }]) });
  };

  let attDate = null;
  PAGES.attendance = function () {
    attDate = attDate || today();
    const emps = db.all('employees').filter((e) => e.status !== 'Exited');
    const recs = db.all('attendance').filter((a) => a.date === attDate);
    const recOf = (id) => recs.find((a) => a.employeeId === id);
    const count = (st) => emps.filter((e) => (recOf(e.id) || {}).status === st).length;
    const unmarked = emps.filter((e) => !recOf(e.id)).length;
    const canW = GT.can('write', 'attendance');
    main.innerHTML = `<div class="page">${head('Attendance')}
      <div class="date-nav"><button class="chip-btn" data-attnav="-1" aria-label="Previous day">${ic('chevL')}</button><input type="date" value="${attDate}" data-attdate aria-label="Date"><button class="chip-btn" data-attnav="1" aria-label="Next day">${ic('chevR')}</button>${attDate !== today() ? '<button class="ghost" data-attnav="0">Today</button>' : ''}</div>
      ${kpiRow([['Present', count('Present'), '', true], ['Late', count('Late')], ['On leave', count('On leave')], ['Absent', count('Absent')]])}
      ${unmarked ? subhead(`${unmarked} of ${emps.length} not marked yet${canW ? ' — tap a status to mark them' : ''}`) : ''}
      <div class="table-wrap"><table><thead><tr><th>Staff</th><th>Department</th><th>Clock in</th><th>Clock out</th><th>Status</th>${canW ? '<th>Mark</th>' : ''}</tr></thead><tbody>
      ${emps.map((e) => { const r = recOf(e.id) || {}; return `<tr data-att="${e.id}"><td data-label="Staff">${esc(e.name)}</td><td data-label="Department">${esc(e.department || '—')}</td><td data-label="Clock in" class="tnum">${esc(r.clockIn || '—')}</td><td data-label="Clock out" class="tnum">${esc(r.clockOut || '—')}</td><td data-label="Status">${r.status ? sc(r.status) : '<span class="muted">Not marked</span>'}</td>${canW ? `<td data-label="Mark"><div class="mark-seg">${['Present', 'Late', 'On leave', 'Absent'].map((st) => `<button type="button" data-mark="${e.id}|${st}" class="${r.status === st ? 'on' : ''}">${st}</button>`).join('')}</div></td>` : ''}</tr>`; }).join('') || `<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:40px">Add staff under HR &amp; payroll → Staff first.</td></tr>`}
      </tbody></table></div></div>`;
    EXCEL_VIEW = [{ name: 'Attendance', headers: ['Date', 'Staff', 'Department', 'Clock in', 'Clock out', 'Status'], rows: emps.map((e) => { const r = recOf(e.id) || {}; return [attDate, e.name, e.department || '', r.clockIn || '', r.clockOut || '', r.status || 'Not marked']; }) }];
  };
  function markAttendance(eid, st) {
    const r = db.all('attendance').find((a) => a.date === attDate && a.employeeId === eid);
    const patch = { status: st };
    if ((st === 'Present' || st === 'Late') && !(r && r.clockIn) && attDate === today()) patch.clockIn = new Date().toTimeString().slice(0, 5);
    if (r) db.update('attendance', r.id, patch); else db.insert('attendance', { date: attDate, employeeId: eid, clockIn: '', clockOut: '', note: '', ...patch });
    PAGES.attendance();
  }
  function attendanceModal(eid) {
    const e = db.get('employees', eid); if (!e) return;
    const r = db.all('attendance').find((a) => a.date === attDate && a.employeeId === eid);
    formModal(`${e.name} · ${fmtLong(attDate)}`, [
      { name: 'status', label: 'Status', type: 'select', options: ['Present', 'Late', 'On leave', 'Absent'] },
      { name: 'clockIn', label: 'Clock in', type: 'time', half: true }, { name: 'clockOut', label: 'Clock out', type: 'time', half: true },
      { name: 'note', label: 'Note', type: 'textarea', rows: 2 }],
    r || { status: 'Present' }, (d) => { if (r) db.update('attendance', r.id, d); else db.insert('attendance', { date: attDate, employeeId: eid, ...d }); toast('Attendance saved'); PAGES.attendance(); },
    r ? { onDelete: () => { db.remove('attendance', r.id); PAGES.attendance(); } } : {});
  }

  let payRun = null;
  PAGES.payroll = function () {
    const runs = db.all('payroll').slice().sort((a, b) => (b.period || '').localeCompare(a.period || ''));
    const sel = runs.find((r) => r.id === payRun) || runs[0];
    const canW = GT.can('write', 'payroll');
    const cell = (lbl, v, b) => `<td class="r tnum" data-label="${lbl}">${b ? '<b>' : ''}${money(v)}${b ? '</b>' : ''}</td>`;
    main.innerHTML = `<div class="page">${head('Payroll', { label: 'RUN PAYROLL', act: 'run-payroll' })}${subhead('Monthly runs from staff salaries, with PAYE and pension deductions. Marking a run as paid logs it as a salary expense.')}
      <div class="grid2 payroll-grid"><div class="panel"><h3>Payroll runs</h3>
        ${runs.map((r) => `<div class="mini-row${sel && r.id === sel.id ? ' sel' : ''}" data-run="${r.id}"><div>${monthName(r.period)}<small>${(r.lines || []).length} staff · net ${money(r.net)}</small></div>${sc(r.status)}</div>`).join('') || '<p class="muted" style="padding:8px 0">No payroll runs yet.</p>'}</div>
      <div class="panel">${sel ? `<h3>${monthName(sel.period)} breakdown ${sc(sel.status)}</h3>
        <div class="table-wrap flat"><table><thead><tr><th>Staff</th><th class="r">Gross</th><th class="r">PAYE + pension</th><th class="r">Net</th></tr></thead><tbody>
          ${(sel.lines || []).map((l) => `<tr class="static"><td data-label="Staff">${esc(l.name)}</td>${cell('Gross', l.gross)}${cell('Deductions', l.deductions)}${cell('Net', l.net)}</tr>`).join('')}
          <tr class="static total"><td data-label="Total"><b>Total</b></td>${cell('Gross', sel.gross, 1)}${cell('Deductions', sel.deductions, 1)}${cell('Net', sel.net, 1)}</tr></tbody></table></div>
        ${canW ? `<div class="modal-foot">${sel.status !== 'Paid' ? '<button class="ghost danger left" data-payact="del">Delete run</button><button class="pill-btn solid" data-payact="paid">Mark as paid</button>' : `<span class="muted left">Paid ${fmtLong(sel.paidDate || sel.date)}${sel.expenseId ? ' · logged as a salary expense' : ''}</span>`}</div>` : ''}`
        : '<h3>Breakdown</h3><p class="muted">Run payroll to see a breakdown.</p>'}</div></div></div>${fab('RUN PAYROLL', 'run-payroll')}`;
    EXCEL_VIEW = sel ? [
      { name: 'Summary', headers: ['Measure', 'Value'], rows: [['Period', sel.period], ['Status', sel.status], ['Gross pay', sel.gross], ['Deductions', sel.deductions], ['Net pay', sel.net]] },
      { name: 'Payroll breakdown', headers: ['Staff', 'Gross pay', 'PAYE and pension', 'Net pay'], rows: (sel.lines || []).map((l) => [l.name, l.gross, l.deductions, l.net]) },
    ] : [{ name: 'Payroll', headers: ['Period', 'Status', 'Gross pay', 'Deductions', 'Net pay'], rows: [] }];
  };
  function runPayrollModal() {
    if (!GT.can('write', 'payroll')) return toast("Your role doesn't allow this");
    const emps = db.all('employees').filter((e) => e.status !== 'Exited' && Number(e.salary) > 0);
    if (!emps.length) return toast('Add staff with a monthly salary first');
    const m = formModal('Run payroll', [{ name: 'period', label: 'Month', type: 'month', required: true, half: true }, { name: 'pct', label: 'Deductions % (PAYE + pension)', type: 'number', step: 'any', min: 0, half: true }],
      { period: today().slice(0, 7), pct: Number(db.settings().payrollDeductionPct ?? 10) }, (d) => {
        if (db.all('payroll').some((r) => r.period === d.period)) { toast(`There is already a payroll run for ${monthName(d.period)}`); return; }
        const lines = emps.map((e) => { const gross = Number(e.salary) || 0, ded = Math.round(gross * (Number(d.pct) || 0)) / 100; return { employeeId: e.id, name: e.name, gross, deductions: ded, net: gross - ded }; });
        const rec = db.insert('payroll', { period: d.period, date: today(), pct: Number(d.pct) || 0, status: 'Processing', lines, gross: sum(lines, (l) => l.gross), deductions: sum(lines, (l) => l.deductions), net: sum(lines, (l) => l.net) });
        payRun = rec.id; toast('Payroll run created'); PAGES.payroll();
      });
    $('.modal-foot', m).insertAdjacentHTML('beforebegin', `<p class="page-sub" style="margin:-4px 0 12px">${emps.length} active staff with salaries · total gross ${money(sum(emps, (e) => e.salary))}</p>`);
  }
  function payAction(a) {
    const runs = db.all('payroll').slice().sort((x, y) => (y.period || '').localeCompare(x.period || ''));
    const sel = runs.find((r) => r.id === payRun) || runs[0]; if (!sel) return;
    if (a === 'del') { if (confirm(`Delete the ${monthName(sel.period)} payroll run?`)) { db.remove('payroll', sel.id); payRun = null; PAGES.payroll(); } return; }
    if (a === 'paid') {
      const patch = { status: 'Paid', paidDate: today() };
      if (GT.can('write', 'expenses')) {
        const exp = db.insert('expenses', { date: today(), category: 'Salaries', desc: `Payroll — ${monthName(sel.period)}`, amount: sel.gross, vendorId: '', vat: 0, payrollId: sel.id });
        patch.expenseId = exp.id;
      }
      db.update('payroll', sel.id, patch); toast('Payroll marked as paid'); PAGES.payroll();
    }
  }

  /* ================= ITEMS CATALOGUE ================= */
  P.items = '<path d="M12 2.5 21 7v10l-9 4.5L3 17V7z" fill="currentColor"/><path d="M3 7l9 4.5L21 7M12 11.5v10" fill="none" stroke="#fbfbfd" stroke-width="1.6"/><path d="M7.5 4.8 16.5 9.3" stroke="#fbfbfd" stroke-width="1.6"/>';
  // Same rules as supabase/004_items.sql (generated from QUANTITY TABLE.xlsx): first match wins.
  const ITEM_CATS = [
    ['EBM system', /ebm/i], ['Ghana system', /ghana/i], ['Doors & handrails', /door|hand ?rail|hindge|furniture/i],
    ['Structural', /structural/i], ['Net & mosquito', /\bnet\b/i], ['Mullions & transoms', /mull?i(o|u)m|mullion|trans(o|u)m/i],
    ['Angles & sub frames', /angle|sub ?frame/i], ['Tracks & jambs', /track|jamb/i],
    ['Rails, lock stiles & interlocks', /rail|lock ?st|inter ?lock|lockstyle|lockystal/i], ['Beads', /bead/i], ['Infill', /infil/i],
    ['Tubes & pipes', /tube|pipe|core|^\d+\/\d+\b/i], ['Covers, channels & dividers', /cover|channel|divider|devider|breaker|flat|pann?el|frame/i],
    ['Casement, projected & 99 series', /casement|projected|\b9[4-9]\b|decuv|width|height|special|stopper|k ?2000|rt-2000/i],
  ];
  const categorizeItem = (name) => { for (const [c, re] of ITEM_CATS) if (re.test(name || '')) return c; return 'Other profiles'; };
  const ITEM_CAT_ORDER = ITEM_CATS.map((c) => c[0]).concat('Other profiles');
  const itemCats = () => { const set = new Set(ITEM_CAT_ORDER); db.all('items').forEach((i) => i.category && set.add(i.category)); return [...set]; };
  const itemKey = (i) => [itemGroup(i),i.brand||'',i.unit||'pc',i.code, i.gauge ?? '', i.length ?? '', i.name || '', i.weight ?? '', i.colour || '', i.size || ''].join('|');
  const itemTitle = (i) => { const { colour, size } = GT_COLOURS.split(i); const x = [colour, size].filter(Boolean).join(', '); return x ? `${i.name} (${x})` : i.name || ''; };
  // colour cell: a small swatch (approximate chip colour) + the saved name
  const colourCell = (r) => { const c = GT_COLOURS.split(r).colour; if (!c) return '<span style="color:var(--muted)">—</span>'; const h = GT_COLOURS.hexOf(c);
    return `<span class="clr">${h ? `<i style="background:${h}"></i>` : '<i class="clr-none"></i>'}${esc(c)}</span>`; };
  // colour suggestions: plain colours, then the Tinong and JX charts, then any other colour already used
  const colourSuggest = () => { const known = new Set(GT_COLOURS.OPTIONS.map((o) => o.value.toLowerCase()));
    return GT_COLOURS.OPTIONS.map((o) => ({ value: o.value, label: o.chart }))
      .concat([...new Set(db.all('items').map((i) => GT_COLOURS.split(i).colour).filter((c) => c && !known.has(c.toLowerCase())))].sort().map((v) => ({ value: v, label: 'Used before' }))); };
  const dec = (n, d = 3) => (n === null || n === undefined || n === '' ? '—' : Number(n).toLocaleString('en-NG', { maximumFractionDigits: d }));

  FIELDS.items = [
    { name: 'code', label: 'Code', required: true, half: true, placeholder: 'e.g. SK-N5001' }, { name: 'brand', label: 'Brand', half: true, suggest: () => [...new Set(db.all('items').map((i) => i.brand).filter(Boolean))] },
    { name: 'name', label: 'Name / description', required: true, half: true, placeholder: 'e.g. double track' },
    { name: 'colour', label: 'Colour (type to search the charts)', half: true, placeholder: 'e.g. Black, NT12 Black, JX-8823', suggest: colourSuggest },
    { name: 'size', label: 'Size / type', half: true, placeholder: 'e.g. 10x½, Big, Foreign' }, { name: 'gauge', nullable: true, label: 'Gauge (mm, aluminium)', type: 'number', min: 0, step: 'any', half: true },
    { name: 'group', label: 'Category group', type: 'select', options: STOCK_CATEGORIES.map(([, label]) => label) },
    { name: 'category', label: 'Sub-category (aluminium: leave blank to sort automatically)', suggest: itemCats },
    { name: 'unit', label: 'Stock base unit', type: 'select', options: ['pc', 'length', 'sheet', 'kg', 'ton', 'bundle', 'set', 'box', 'roll', 'm', 'm2'], half: true }, { name: 'price', nullable: true, label: 'Selling price / base unit', type: 'number', min: 0, step: 'any', half: true },
    { name: 'purchaseCost', nullable: true, label: 'Purchase cost / base unit', type: 'number', min: 0, step: 'any', half: true },
    { name: 'reorderLevel', label: 'Reorder level (base units)', type: 'number', min: 0, step: 'any', half: true },
    { name: 'purchaseUnit', label: 'Purchase pack name (e.g. carton)', half: true },
    { name: 'packSize', nullable: true, label: 'Base units per purchase pack', type: 'number', min: 0.000001, step: 'any', half: true },
    { name: 'length', nullable: true, label: 'Length (m, profiles / iron)', type: 'number', min: 0, step: 'any', half: true },
    { name: 'weight', nullable: true, label: 'Weight (kg / base unit)', type: 'number', min: 0, step: 'any', half: true },
    { name: 'pcsPerTon', nullable: true, label: 'Pieces per tonne (aluminium)', type: 'number', min: 0, step: 'any', half: true },
    { name: 'barcode', label: 'Barcode / manufacturer reference', half: true },
    { name: 'active', label: 'Status', type: 'select', options: [['true', 'Active'], ['false', 'Discontinued']] }, { name: 'notes', label: 'Notes', type: 'textarea', rows: 2 },
  ];
  // new items start in the category group being viewed (Item categories page or a filtered Items list)
  DEF.items = () => { const [, page, key] = location.hash.split('/'); return { unit: 'pc', active: 'true', group: (page === 'categories' && groupLabel(key)) || (page === 'items' && itemGrp !== 'All' && itemGrp) || ITEM_GROUP_DEFAULT }; };
  TITLES.items = 'item';
  HOOK.items = (d,old) => {
    d.code = (d.code || '').trim(); d.name = (d.name || '').replace(/\s+/g, ' ').trim();
    d.colour = (d.colour || '').replace(/\s+/g, ' ').trim(); d.size = (d.size || '').replace(/\s+/g, ' ').trim();
    if (GT_COLOURS.isSize(d.colour) && !d.size) { d.size = d.colour; d.colour = ''; } // a size typed into the colour box
    const opt = GT_COLOURS.find(d.colour); if (opt) d.colour = opt.value; // same spelling as the chart
    // empty strings (not delete) so an edit really clears an old value: db.update merges
    d.colour = d.colour || ''; d.size = d.size || '';
    d.group = itemGroup(d);
    d.category = (d.category || '').trim() || (d.group === ITEM_GROUP_DEFAULT ? categorizeItem(d.name) : 'General');
    d.active = d.active !== 'false' && d.active !== false;
    d.barcode=(d.barcode||'').trim();
    if(!d.code || !d.name)throw new Error('Enter the item code and name.');
    if(d.barcode && db.all('items').some(i=>i.id!==old?.id && String(i.barcode||'').trim().toLowerCase()===d.barcode.toLowerCase()))throw new Error('Barcode already assigned to another variant.');
    if(Boolean((d.purchaseUnit||'').trim())!==Boolean(d.packSize))throw new Error('Enter both the purchase pack name and its size, or leave both blank.');
  };

  let itemCat = 'All', itemBrand = 'All', itemGrp = 'All';
  // board products are kept as board stock (one row per brand + type + category + colour), not as
  // catalogue items: shown on the Items page as products of the Cladding / partition boards group
  const boardCatName = (type, cat) => `${type}: ${GT_BOARDS.label(cat)}`;
  // chart colours (Ella, Tinong) that have no cladding stock row yet: shown with 0 sheets so every colour is visible
  const chartRows = (brand) => {
    const stock = db.all('stock').filter((r) => GT_BOARDS.isBoard(r) && !GT_BOARDS.isLegacy(r) && r.brand === brand && r.boardType === 'Cladding');
    const have = new Set(stock.map((r) => (GT_COLOURS.chartOf(brand, r.finish) || {}).code));
    return GT_COLOURS.brandChart(brand).filter((o) => !have.has(o.code)).map((o) => ({ id: 'chart-' + o.code, chart: true, brand, boardType: 'Cladding', boardCategory: o.category,
      finish: o.value, qty: 0, unitCost: GT_BOARDS.categoryPrice(stock, brand, 'Cladding', o.category).price }));
  };
  const allChartRows = () => GT_BOARDS.BRANDS.flatMap((b) => chartRows(b.name));
  const BOARD_CAT_NAMES = [...new Set(GT_BOARDS.BRANDS.flatMap((b) => b.cladding))].map((c) => boardCatName('Cladding', c)).concat(boardCatName('Partition', 'Normal colours'));
  const boardProducts = () => (canSee('stock') ? db.all('stock').filter((r) => GT_BOARDS.isBoard(r) && !GT_BOARDS.isLegacy(r)).concat(allChartRows()) : []).map((r) => ({
    id: 'board-' + r.id, board: r, code: r.sku || '—', name: `${r.brand} ${String(r.boardType || '').toLowerCase()} board`, colour: r.finish || '', size: r.boardType || '',
    category: boardCatName(r.boardType, r.boardCategory), group: GT_BOARDS.CATEGORY, brand: r.brand, unit: 'sheet', price: r.unitCost || null, active: true }));
  PAGES.items = function () {
    const every = db.all('items').concat(boardProducts()), groups = STOCK_CATEGORIES.map(([, label]) => label);
    if (itemGrp !== 'All' && !groups.includes(itemGrp)) itemGrp = 'All';
    const all = itemGrp === 'All' ? every : every.filter((i) => itemGroup(i) === itemGrp);
    const cats = (itemGrp === GT_BOARDS.CATEGORY ? BOARD_CAT_NAMES : []).concat(itemCats().filter((c) => !BOARD_CAT_NAMES.includes(c) && all.some((i) => i.category === c)));
    if (itemCat !== 'All' && !cats.includes(itemCat)) itemCat = 'All';
    const brands = [...new Set(all.map((i) => i.brand).filter(Boolean))].sort();
    const order = (c) => { const k = ITEM_CAT_ORDER.indexOf(c); return k < 0 ? 99 : k; };
    const rows = all.filter((i) => (itemCat === 'All' || i.category === itemCat) && (itemBrand === 'All' || i.brand === itemBrand))
      .sort((a, b) => order(a.category) - order(b.category) || String(a.code).localeCompare(String(b.code), undefined, { numeric: true }));
    const count = (c) => all.filter((i) => i.category === c && (itemBrand === 'All' || i.brand === itemBrand)).length;
    const canW = GT.can('write', 'items');
    const chips = `<div class="chips item-cats" role="group" aria-label="Sub-category">${['All'].concat(cats).map((c) => `<button data-icat="${esc(c)}" class="${itemCat === c ? 'on' : ''}" aria-pressed="${itemCat === c}">${esc(c)}<span class="n tnum">${c === 'All' ? all.filter((i) => itemBrand === 'All' || i.brand === itemBrand).length : count(c)}</span></button>`).join('')}</div>`;
    const groupCount = (g) => (g === 'All' ? every : every.filter((i) => itemGroup(i) === g)).length;
    const groupSeg = `<div class="seg tabbar item-groups" role="group" aria-label="Category group">${['All'].concat(groups).map((g) => `<button data-igroup="${esc(g)}" class="${itemGrp === g ? 'on' : ''}" aria-pressed="${itemGrp === g}">${g === 'All' ? 'All groups' : esc(g)}<span class="n tnum">${groupCount(g)}</span></button>`).join('')}</div>`;
    const emptyNote = itemGrp !== 'All' && !all.length ? `<p class="page-sub items-empty-note">No products in ${esc(itemGrp)} yet.${itemGrp === GT_BOARDS.CATEGORY ? ' Board colours appear here as soon as they are added.' : canW ? ' Press NEW ITEM to add the first one; it is filed under this group.' : ''}</p>` : '';
    const brandSeg = brands.length > 1 ? `<label class="filter-select">Brand<select data-ibrand-select>${['All'].concat(brands).map((b) => `<option value="${esc(b)}" ${itemBrand === b ? 'selected' : ''}>${b === 'All' ? 'All brands' : esc(b)}</option>`).join('')}</select></label>` : '';
    tablePage({ key: 'it', title: 'Items', col: 'items', rows, addLabel: 'NEW ITEM',
      tabs: canW ? '<button class="ghost import-btn" data-act="import-items">Import spreadsheet</button>' : '',
      extraTop: subhead('Product variants by group, brand, colour, size and gauge. Base units, purchase packs and selling prices are set per variant. Availability includes only stock explicitly linked to that variant, across warehouses.')
        + kpiRow([['Items', num(all.length), `${all.filter((i) => i.active === false).length} discontinued`, true], ['Categories', cats.length], ['No colour yet', num(all.filter((i) => !GT_COLOURS.split(i).colour).length), 'open an item to pick one'], ['Showing', num(rows.length), itemCat === 'All' ? 'all categories' : itemCat]])
        + `<div class="filter-panel">${groupSeg}<div class="filter-row">${chips}${brandSeg}</div></div>` + emptyNote,
      columns: [{ label: 'Code', get: (r) => r.code }, { label: 'Name', get: (r) => r.name || '—' }, { label: 'Colour', html: true, get: colourCell }, { label: 'Size / type', get: (r) => GT_COLOURS.split(r).size || '—' }, { label: 'Category', get: (r) => r.category || '—' }, { label: 'Group', get: itemGroup }, { label: 'Brand', get: (r) => r.brand || '—' },
        ...(itemGrp === 'All' || itemGrp === ITEM_GROUP_DEFAULT ? [{ label: 'Gauge (mm)', r: true, get: (r) => dec(r.gauge, 2) }] : []),
        {label:'Barcode',get:r=>r.barcode||''},
        {label:'Purchase pack',get:r=>r.purchaseUnit||''},{label:'Pack size',r:true,get:r=>r.packSize??''},{label:'Reorder level',r:true,get:r=>r.reorderLevel??''},
        ...(GT.can('read','stock')||GT.can('write','items')?[{label:'Purchase cost',r:true,get:r=>r.purchaseCost??''}]:[]),
        { label: 'Unit', get: r => r.unit || 'pc' }, { label: 'Selling price', r: true, get: r => r.price == null ? '-' : money(r.price) },
        ...(GT.can('read', 'stock') ? [{ label: 'Available', get: r => { if (r.board) return `${num(GT_INVENTORY.balance(r.board).available)} sheet`; const b = GT_INVENTORY.itemBalance(r, db.all('stock')); return b.incompatible ? 'Check stock units' : b.linked ? `${num(b.available)} ${r.unit || 'pc'}` : 'Not linked'; } },
          { label: 'Replenishment', get: r => { if (r.board) return GT_INVENTORY.balance(r.board).available > 0 ? 'In stock' : 'Out of stock'; const b = GT_INVENTORY.itemBalance(r, db.all('stock')); return !b.linked || b.incompatible ? 'Link / check stock' : b.low ? 'Reorder' : 'In stock'; } }] : []),
        { label: 'Status', html: true, get: (r) => (r.active === false ? chip('Draft', 'Discontinued') : chip('Paid', 'Active')) }] });
  };

  /* ---------- spreadsheet import (.xlsx / .csv), read in the browser ---------- */
  async function unzipXlsx(buf) {
    const dv = new DataView(buf); let eocd = -1;
    for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('That file is not a valid .xlsx spreadsheet');
    const n = dv.getUint16(eocd + 10, true); let p = dv.getUint32(eocd + 16, true); const files = {};
    for (let k = 0; k < n; k++) {
      const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      files[new TextDecoder().decode(new Uint8Array(buf, p + 46, nl))] = { method, csize, off };
      p += 46 + nl + xl + cl;
    }
    return async (name) => {
      const f = files[name]; if (!f) return null;
      const start = f.off + 30 + dv.getUint16(f.off + 26, true) + dv.getUint16(f.off + 28, true);
      const data = new Uint8Array(buf, start, f.csize);
      if (f.method === 0) return new TextDecoder().decode(data);
      if (typeof DecompressionStream === 'undefined') throw new Error('This browser cannot read .xlsx files. Save the sheet as .csv and import that instead.');
      return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    };
  }
  function parseCsv(text) {
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; }
      else if (ch === '"') q = true; else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }
  async function readSheetRows(file) {
    if (/\.csv$/i.test(file.name)) return parseCsv(await file.text());
    const read = await unzipXlsx(await file.arrayBuffer());
    const xml = (s) => new DOMParser().parseFromString(s, 'application/xml');
    const ss = await read('xl/sharedStrings.xml');
    const shared = ss ? [...xml(ss).getElementsByTagName('si')].map((si) => [...si.getElementsByTagName('t')].map((t) => t.textContent).join('')) : [];
    const wb = xml(await read('xl/workbook.xml')), rels = xml(await read('xl/_rels/workbook.xml.rels'));
    const sheet = wb.getElementsByTagName('sheet')[0];
    const rid = sheet.getAttribute('r:id') || sheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
    let target = [...rels.getElementsByTagName('Relationship')].find((r) => r.getAttribute('Id') === rid).getAttribute('Target').replace(/^\//, '');
    if (!target.startsWith('xl/')) target = 'xl/' + target;
    const out = [];
    for (const row of xml(await read(target)).getElementsByTagName('row')) {
      const cells = [];
      for (const c of row.getElementsByTagName('c')) {
        const ci = c.getAttribute('r').replace(/\d+/g, '').split('').reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
        const t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0];
        cells[ci] = t === 's' && v ? shared[Number(v.textContent)] : t === 'inlineStr' ? [...c.getElementsByTagName('t')].map((x) => x.textContent).join('') : v ? v.textContent : '';
      }
      out.push(Array.from(cells, (x) => x ?? ''));
    }
    return out;
  }
  function rowsToItems(rows) {
    const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z/]/g, '');
    const h = rows.findIndex((r) => r.some((c) => /^(code|itemcode|sku)$/.test(norm(c))));
    if (h < 0) throw new Error('Could not find a "Code" column header in the sheet');
    const head = rows[h].map(norm);
    const col = (...res) => head.findIndex((x) => res.some((re) => re.test(x)));
    const C = { code: col(/^(code|itemcode|sku)$/), brand: col(/^brand/), gauge: col(/^(gauge|guage|thickness)/), name: col(/^(name|description|itemname)/),
      length: col(/^length/), weight: col(/^(wt|weight)/), pcsPerTon: col(/pc.*ton|pcs.*ton|perton/), category: col(/^(category|subcategory)$/), price: col(/^(sellingprice|price|unitprice|rate)/), unit: col(/^unit$/),
      group:col(/^(group|categorygroup)$/), colour:col(/^colou?r$/), size:col(/^size/), barcode:col(/^barcode/), purchaseCost:col(/^purchasecost/),
      purchaseUnit:col(/^purchase(unit|pack)/), packSize:col(/^packsize/), reorderLevel:col(/^reorderlevel/),status:col(/^status$/) };
    const val = (r, k) => (C[k] >= 0 ? String(r[C[k]] ?? '').replace(/\s+/g, ' ').trim() : '');
    const nv = (r, k) => { const s = val(r, k); if (!s || s === '-') return null; const n = Number(s.replace(/,/g, '')); return Number.isFinite(n) ? n : null; };
    const out = [];
    for (let i = h + 1; i < rows.length; i++) {
      const r = rows[i]; const code = val(r, 'code'); if (!code) continue;
      const name = val(r, 'name');
      if(!name)throw new Error('Missing name on row '+(i+1));
      const requested=val(r,'group') || (itemGrp!=='All'?itemGrp:ITEM_GROUP_DEFAULT);
      const group=STOCK_CATEGORIES.find(([,g])=>norm(g)===norm(requested))?.[1];
      if(!group)throw new Error('Unknown product group on row '+(i+1));
      for(const key of ['price','purchaseCost','packSize','reorderLevel','gauge','weight','length','pcsPerTon']){
        if(val(r,key) && val(r,key)!=='-' && (nv(r,key)==null || nv(r,key)<0))throw new Error('Invalid '+key+' on row '+(i+1));
      }
      const it = { code, brand: val(r, 'brand')==='-'?'':val(r,'brand'), gauge: nv(r, 'gauge'), name, length: nv(r, 'length'), weight: nv(r, 'weight'),
        pcsPerTon: nv(r, 'pcsPerTon') === null ? null : Math.round(nv(r, 'pcsPerTon')), group, category: val(r, 'category') || (group===ITEM_GROUP_DEFAULT?categorizeItem(name):'General'),
        colour:val(r,'colour')==='-'?'':val(r,'colour'),size:val(r,'size')==='-'?'':val(r,'size'),barcode:val(r,'barcode')==='-'?'':val(r,'barcode'),
        purchaseCost:nv(r,'purchaseCost'),purchaseUnit:val(r,'purchaseUnit'),packSize:nv(r,'packSize'),reorderLevel:nv(r,'reorderLevel'),
        unit: val(r, 'unit').toLowerCase() || 'pc', active: val(r,'status').toLowerCase()!=='discontinued' };
      if(!GT_SALES.units.includes(it.unit))throw new Error('Unknown stock unit on row '+(i+1));
      if(it.purchaseUnit==='-')it.purchaseUnit='';
      if(Boolean(it.purchaseUnit)!==Boolean(it.packSize)||it.packSize===0)throw new Error('Check pack name and size on row '+(i+1));
      const price = nv(r, 'price'); if (price !== null) it.price = price;
      Object.keys(it).forEach((k) => it[k] === null && delete it[k]);
      out.push(it);
    }
    return out;
  }
  function importItemsModal() {
    const m = modal('Import items from a spreadsheet', `
      <p class="page-sub" style="margin:0 0 14px">Upload an .xlsx or .csv file with a header row. Columns used: Code, Name, Group, Category, Brand, Colour, Size, Gauge, Length, Weight, Pieces per ton, Unit, Barcode, Selling price, Purchase cost, Purchase pack, Pack size and Reorder level. Without Group, the current group is used, defaulting to Aluminium materials. Existing variants are skipped.</p>
      <label class="fld">Spreadsheet<input type="file" accept=".xlsx,.csv" data-ifile></label>
      <div data-ipreview></div>
      <div class="modal-foot"><button type="button" class="ghost" data-close>Cancel</button><button type="button" class="pill-btn solid" data-igo disabled>Import</button></div>`);
    let fresh = [];
    $('[data-ifile]', m).addEventListener('change', async (e) => {
      const f = e.target.files[0], pv = $('[data-ipreview]', m), go = $('[data-igo]', m);
      fresh = []; go.disabled = true; if (!f) { pv.innerHTML = ''; return; }
      pv.innerHTML = '<p class="page-sub">Reading…</p>';
      try {
        const items = rowsToItems(await readSheetRows(f));
        const have = new Set(db.all('items').map(itemKey)), seen = new Set();
        fresh = items.filter((i) => { const k = itemKey(i); if (have.has(k) || seen.has(k)) return false; seen.add(k); return true; });
        const barcodes = new Set(db.all('items').filter(i=>i.barcode).map(i=>i.barcode.trim().toLowerCase()));
        for(const i of fresh.filter(i=>i.barcode)){const k=i.barcode.toLowerCase();if(barcodes.has(k))throw new Error('Duplicate barcode '+i.barcode);barcodes.add(k);}
        const by = {}; fresh.forEach((i) => { by[i.category] = (by[i.category] || 0) + 1; });
        pv.innerHTML = `<div class="import-sum"><b>${num(fresh.length)}</b> new item${fresh.length === 1 ? '' : 's'} to add · ${num(items.length - fresh.length)} already in the catalogue or repeated</div>
          ${fresh.length ? `<div class="import-cats">${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([c, n]) => `<span>${esc(c)} <b class="tnum">${n}</b></span>`).join('')}</div>` : ''}`;
        go.disabled = !fresh.length; go.textContent = fresh.length ? `Import ${fresh.length} item${fresh.length === 1 ? '' : 's'}` : 'Nothing new to import';
      } catch (err) { pv.innerHTML = `<p class="auth-err">${esc(err.message)}</p>`; }
    });
    $('[data-igo]', m).addEventListener('click', async () => {
      if (!fresh.length) return;
      const n = fresh.length; closeModal();
      db.insertMany('items', fresh); wbCommitted().then(ok => { if(ok) toast(`${n} item${n === 1 ? '' : 's'} imported`); });
      itemCat = 'All'; PAGES.items();
    });
  }

  /* ================= TRADING WORKSPACE ================= */
  Object.assign(P, { categories: P.items, salesorders: P.doc, packages: P.stock, receipts: P.procurement, bills: P.expenses, documents: P.doc, adjustments: P.transfers });
  Object.assign(SECTION_LABELS, { sales_orders: 'Sales orders', packages: 'Packages', purchase_receives: 'Purchase receives', bills: 'Bills', documents: 'Documents', stock_adjustments: 'Inventory adjustments' });
  Object.assign(TONE, { Confirmed: 'Ordered', Packed: 'Pending', Shipped: 'In transit', Delivered: 'Paid', Unpaid: 'Pending', 'Pending inspection': 'Pending', 'Not shipped': 'Draft' });
  const tradeDate = { name: 'date', label: 'Date', type: 'date', required: true, half: true };
  const tradeRef = { name: 'ref', label: 'Reference', required: true, half: true };
  const tradeNotes = { name: 'notes', label: 'Notes', type: 'textarea', rows: 3 };
  const tradeItem = { name: 'item', label: 'Item / profile description', required: true, suggest: () => db.all('items').filter((i) => i.active !== false).map((i) => `${i.code} - ${itemTitle(i)}`) };
  const tradeQty = { name: 'qty', label: 'Quantity', type: 'number', required: true, min: 0.001, step: 'any', half: true };
  const tradeUnit = { name: 'unit', label: 'Stock base unit', type: 'select', options: ['pc', 'length', 'sheet', 'kg', 'ton', 'bundle', 'set', 'box', 'roll', 'm', 'm2'], half: true };
  const tradeStatus = (options) => ({ name: 'status', label: 'Status', type: 'select', options, half: true });
  const tradeSelect = (name, label, col, display, required = false) => ({ name, label, type: 'select', options: pick(col, display, 'Select ' + label.toLowerCase()), required, half: true });
  Object.assign(FIELDS, {
    stock_adjustments: [tradeRef, tradeDate, tradeSelect('stockId', 'Stock batch', 'stock', (r) => `${r.sku || r.item} / ${r.batch || 'No batch'} / ${nm('warehouses', r.warehouseId)}`, true),
      { name: 'delta', label: 'Quantity adjustment (+ increase / - decrease)', type: 'number', required: true, step: 'any', half: true },
      { name: 'reason', label: 'Reason', type: 'select', options: ['Stock count correction', 'Damaged goods', 'Loss / shrinkage', 'Opening balance correction', 'Other'], half: true }, tradeNotes],
    sales_orders: [tradeRef, tradeDate, tradeSelect('clientId', 'Customer', 'clients', clientLabel, true),
      tradeStatus(['Draft', 'Confirmed', 'Packed', 'Shipped', 'Completed', 'Cancelled']), tradeItem, tradeQty, tradeUnit,
      { name: 'rate', label: 'Unit price', type: 'number', min: 0, step: 'any', required: true, half: true },
      { name: 'expected', label: 'Expected dispatch', type: 'date', half: true }, tradeNotes],
    packages: [tradeRef, tradeDate, tradeSelect('orderId', 'Sales order', 'sales_orders', (r) => `${r.ref} - ${nm('clients', r.clientId, clientLabel)}`, true),
      tradeSelect('warehouseId', 'Warehouse', 'warehouses', (r) => r.name, true), tradeItem, tradeQty, tradeUnit,
      { name: 'weight', label: 'Gross weight (kg)', type: 'number', min: 0, step: 'any', half: true },
      tradeStatus(['Not shipped', 'Shipped', 'Delivered', 'Cancelled']),
      tradeSelect('deliveryId', 'Shipment', 'deliveries', (r) => r.ref), tradeNotes],
    purchase_receives: [tradeRef, tradeDate, tradeSelect('purchaseId', 'Purchase order', 'procurement', (r) => `${r.ref} - ${r.item}`, true),
      tradeSelect('warehouseId', 'Warehouse', 'warehouses', (r) => r.name, true), tradeItem, tradeQty, tradeUnit,
      { name: 'batch', label: 'Batch / bundle number', half: true }, tradeStatus(['Pending inspection', 'Accepted', 'Rejected']), tradeNotes],
    bills: [tradeRef, tradeDate, tradeSelect('vendorId', 'Vendor', 'vendors', (r) => r.name, true),
      tradeSelect('purchaseId', 'Purchase order', 'procurement', (r) => r.ref),
      { name: 'desc', label: 'Description', required: true },
      { name: 'amount', label: 'Bill total (including VAT)', type: 'number', min: 0.01, step: 'any', required: true, half: true },
      { name: 'due', label: 'Due date', type: 'date', required: true, half: true },
      tradeStatus(['Draft', 'Unpaid', 'Paid', 'Void']), tradeSelect('expenseId', 'Expense entry', 'expenses', (r) => `${r.desc} - ${moneyShort(r.amount)}`), tradeNotes],
    documents: [tradeRef, tradeDate, { name: 'name', label: 'Document name', required: true },
      { name: 'category', label: 'Type', type: 'select', options: ['Supplier invoice', 'Packing list', 'Delivery note', 'Certificate', 'Import / clearing', 'Contract', 'Other'], half: true },
      { name: 'relatedRef', label: 'Related order / invoice reference', half: true },
      { name: 'url', label: 'Document link (https://)', type: 'url', required: true, placeholder: 'https://...' }, tradeNotes],
  });
  for (const col of ['packages', 'purchase_receives']) FIELDS[col].splice(2, 0, tradeSelect('stockId', 'Exact stock batch', 'stock', r => `${r.sku || r.item} / ${nm('warehouses', r.warehouseId)} / ${r.batch || 'No batch'}`));
  FIELDS.sales_orders.splice(2, 0, tradeSelect('itemId', 'Catalogue variant', 'items', r => `${r.code} - ${itemTitle(r)}`));
  FIELDS.packages.splice(3, 0, { name: 'dispatchMode', label: 'Dispatch from', type: 'select', options: [['available', 'Available stock'], ['reserved', 'Reserved stock (release allocation on dispatch)']] });
  FIELDS.purchase_receives.splice(3,0,{name:'orderLineId',label:'Purchase order item',type:'select',options:[['','Select order item']]});
  FIELDS.returns.splice(2,0,tradeSelect('packageId','Original dispatch','packages',r=>[r.ref,r.item,r.qty,r.unit].join(' ')),{name:'condition',label:'Inspected condition',type:'select',options:[['','Awaiting inspection'],'Saleable','Damaged']});
  FIELDS.packages.splice(4, 0, { name: 'orderLineId', label: 'Sales order item', type: 'select', options: [['', 'Select sales order item']] });
  FIELDS.transfers.splice(2, 0,
    tradeSelect('stockId', 'Source stock batch', 'stock', r => `${r.sku || r.item} / ${nm('warehouses', r.warehouseId)}`),
    tradeSelect('toStockId', 'Destination stock batch', 'stock', r => `${r.sku || r.item} / ${nm('warehouses', r.warehouseId)}`));
  Object.assign(DEF, {
    stock_adjustments: () => ({ ref: nextRef('stock_adjustments', 'ADJ-'), date: today(), reason: 'Stock count correction' }),
    sales_orders: () => { const [, page, key] = location.hash.split('/'); return { ref: nextRef('sales_orders', 'SO-'), date: today(), status: 'Draft', qty: 1, unit: 'pc', rate: 0, category: (page === 'salesorders' && groupLabel(key)) || '' }; },
    packages: () => ({ ref: nextRef('packages', 'PKG-'), date: today(), status: 'Not shipped', qty: 1, unit: 'pc' }),
    purchase_receives: () => ({ ref: nextRef('purchase_receives', 'GRN-'), date: today(), status: 'Pending inspection', qty: 1, unit: 'pc' }),
    bills: () => ({ ref: nextRef('bills', 'BILL-'), date: today(), due: today(), status: 'Unpaid' }),
    documents: () => ({ ref: nextRef('documents', 'DOC-'), date: today(), category: 'Supplier invoice' }),
  });
  Object.assign(TITLES, { sales_orders: 'sales order', packages: 'package', purchase_receives: 'purchase receive', bills: 'bill', documents: 'document', stock_adjustments: 'inventory adjustment' });
  for (const col of ['sales_orders', 'packages', 'purchase_receives', 'bills', 'documents', 'stock_adjustments']) {
    HOOK[col] = (d, previous) => {
      d.ref = d.ref.trim();
      if (db.all(col).some((r) => r.ref === d.ref && r.id !== (previous && previous.id))) throw new Error('This reference already exists. Enter a unique reference.');
      if (col === 'documents' && !/^https:\/\//i.test(d.url)) throw new Error('Use a secure https:// document link.');
      if(col==='packages' && ['Shipped','Delivered'].includes(d.status) && previous?.status!==d.status) throw new Error('Save as Not shipped and use Dispatch stock to update inventory.');
      if (col === 'stock_adjustments' && !d.delta) throw new Error('Enter a non-zero adjustment quantity.');
    };
  }
  const refColumn = { label: 'Reference', get: (r) => r.ref };
  const dateColumn = { label: 'Date', get: (r) => fmtD(r.date) };
  const statusColumn = { label: 'Status', html: true, get: (r) => chip(TONE[r.status] || 'Draft', r.status) };
  const qtyColumn = { label: 'Quantity', r: true, get: (r) => `${num(r.qty)} ${r.unit || 'pc'}` };
  const postingColumn = col => ({ label: 'Stock posting', html: true, get: r => r.inventoryPosted ? chip('Paid', 'Posted') : GT.can('write', col) && GT.can('write', 'stock') && (col!=='returns'||GT.can('read','packages')) ? `<button class="ghost" data-docpost="${col}:${esc(r.id)}">${col === 'packages' ? 'Dispatch stock' : 'Post to stock'}</button>` : 'Unposted' });
  const tradeIntro = (text, links = []) => `<div class="module-intro"><p>${esc(text)}</p><div>${links.filter(([page]) => canSee(page)).map(([page, label]) => `<a href="#/${page}">${esc(label)} &rarr;</a>`).join('')}</div></div>`;
  PAGES.adjustments = () => tablePage({ key: 'adj', title: 'Inventory adjustments', col: 'stock_adjustments', addLabel: 'New adjustment',
    extraTop: tradeIntro('Record discrepancies, review the exact batch, then Post to stock. Posted corrections are locked and cannot be applied twice. For damage still physically held, use Damage count in Stock & batches instead of reducing on-hand stock.', [['stock', 'Stock & batches']]),
    columns: [refColumn, dateColumn, { label: 'Stock batch', get: (r) => nm('stock', r.stockId, (b) => `${b.item} / ${b.batch || '-'}`) },
      { label: 'Quantity adjustment', r: true, get: (r) => (r.delta > 0 ? '+' : '') + num(r.delta) }, { label: 'Reason', get: (r) => r.reason }, postingColumn('stock_adjustments')] });
  PAGES.salesorders = () => {
    const opts = salesCategoryOptions(), key = location.hash.split('/')[2] || 'all';
    const sel = opts.find(([k]) => k === key) || opts[0], rows = salesCategoryRows(sel[0]), label = sel[0] === 'all' ? '' : sel[1];
    const seg = `<div class="filter-panel"><nav class="seg tabbar so-cats" aria-label="Sales order category">${opts.map(([k, l]) => `<a href="#/salesorders${k === 'all' ? '' : '/' + k}" class="${k === sel[0] ? 'on' : ''}" ${k === sel[0] ? 'aria-current="page"' : ''}>${esc(k === 'all' ? 'All orders' : l)}<span class="n tnum">${salesCategoryRows(k).length}</span></a>`).join('')}</nav></div>`;
    tablePage({ key: 'so-' + sel[0], title: label ? `${label} sales orders` : 'Sales orders', col: 'sales_orders', rows, addLabel: 'New sales order',
      extraTop: tradeIntro(label ? `Customer orders for ${label.toLowerCase()}. New orders added here are filed under ${label}.` : 'Track customer orders by category: aluminium materials, accessories, boards, wrought iron and electrical items.', [['quotations', 'Quotations'], ['packages', 'Packages'], ['invoices', 'Invoices']]) +
        kpiRow([[label ? 'Orders' : 'All orders', rows.length], ['To fulfil', rows.filter((r) => ['Confirmed', 'Packed'].includes(r.status)).length]]) + seg,
      columns: [refColumn, dateColumn, { label: 'Customer', get: (r) => nm('clients', r.clientId, clientLabel) }, ...(GT.can('read','packages')?[stockActionColumn(false)]:[]), ...(label ? [] : [{ label: 'Category', get: orderCategory }]), { label: 'Items', get: r => GT_SALES.lines(r).map(l => l.desc).join(' / ') }, { label: 'Quantities', get: GT_SALES.quantities },
        ...(GT.can('read','packages')?[outstandingColumn(false)]:[]), statusColumn,
        ...(GT.can('write','invoices')?[{label:'Invoice',html:true,get:r=>{
          const inv=db.all('invoices').find(i=>i.salesOrderId===r.id);
          if(inv)return `<a class="link" data-stop href="#/invoices/${esc(inv.id)}">${esc(inv.number)}</a>`;
          return ['Draft','Cancelled'].includes(r.status)?'-':`<button class="ghost" data-order-invoice="${esc(r.id)}">Create invoice</button>`;
        }}]:[])] });
  };

  function salesOrderForm(rec = {}, purchase = false) {
    const collection = purchase ? 'procurement' : 'sales_orders';
    const writable = GT.can('write', collection);
    const dispatched = !!rec.id && (purchase ? db.all('purchase_receives').some(r => r.purchaseId === rec.id && r.inventoryPosted) : db.all('packages').some(p => p.orderId === rec.id && (p.inventoryPosted || ['Shipped','Delivered'].includes(p.status))));
    const poKey = location.hash.split('/')[1] === 'procurement' ? location.hash.split('/')[2] : '';
    const poCat = poKey ? ((purchaseCategoryOptions().find(([k]) => k === poKey) || [])[1] || '') : '';
    const record = { ...(purchase ? {ref:nextRef('procurement','PO-'),date:today(),status:'Sourcing',...(STOCK_CATEGORIES.some(([, l]) => l === poCat) ? {category:poCat} : {})} : DEF.sales_orders()), ...rec };
    if (!record.category && rec.id) { const c = orderCategory(rec); if (c !== 'Uncategorised') record.category = c; }
    const headers = purchase ? [tradeRef,tradeDate,tradeSelect('vendorId','Supplier','vendors',v=>v.name,true),tradeStatus(['Sourcing','Ordered','In transit','Delivered','Cancelled']),{name:'category',label:'Primary category',type:'select',required:true,options:[['','Choose a category'],...STOCK_CATEGORIES.map(([,l])=>l)]},tradeSelect('clientId','Customer (optional)','clients',clientLabel),tradeNotes] : [tradeRef, tradeDate, tradeSelect('clientId', 'Customer', 'clients', clientLabel, true), tradeStatus(['Draft', 'Confirmed', 'Packed', 'Shipped', 'Completed', 'Cancelled']), { name: 'category', label: 'Category', type: 'select', required: true, options: [['', 'Choose a category'], ...STOCK_CATEGORIES.map(([, l]) => l)] }, { name: 'expected', label: 'Expected dispatch', type: 'date' }, tradeNotes];
    const m = modal(purchase ? (rec.id ? 'Purchase order' : 'New purchase order') : rec.id ? 'Sales order' : 'New sales order', `<form class="sales-order-form" novalidate><fieldset ${writable ? '' : 'disabled'}><div class="sale-header-fields">${headers.map(f => field(f, record[f.name])).join('')}</div><p class="page-sub">${purchase ? 'Each line is priced by weight: tons × price per ton. Tons fill in from the item’s weight; type them if the item has none. Saving does not change stock: when the goods arrive, press Post to stock.' : 'Add all items for one customer. Saving does not change stock: when the goods leave, press Dispatch stock.'}</p><div data-sale-lines></div><button type="button" class="ghost" data-sale-add>Add another item</button></fieldset>${purchase ? '<div class="sale-total"><span>Order total</span><b data-sale-total class="tnum"></b></div>' : ''}<p class="auth-err" data-sale-error role="alert"></p><div class="modal-foot"><button type="button" class="ghost" data-close>Cancel</button>${writable ? '<button type="submit" class="pill-btn solid">Save sale</button>' : ''}</div></form>`, { wide: true });
    const form = $('form', m), container = $('[data-sale-lines]', m), error = $('[data-sale-error]', m);
    if (purchase && writable) $('[type=submit]',m).textContent='Save purchase order';
    if (rec.id && canPostStock(purchase) && GT.can('read', purchase ? 'purchase_receives' : 'packages') && ['ready', 'notyet'].includes(orderStockState(rec, purchase).kind)) {
      $('.modal-foot', m).insertAdjacentHTML('afterbegin', stockActionButton(rec, purchase, ' left'));
      $('[data-orderstock]', m).addEventListener('click', () => orderStockModal(purchase, rec.id));
    }
    const catalogue = db.all('items');
    // catalogue items offered in each line: the chosen category's items (plus an item already on the line)
    const lineOptions = (current) => { const cat = form.elements.category.value;
      return [['', 'Custom item / description'], ...catalogue.filter(i => i.id === current || (i.active !== false)).sort((a,b)=>Number(itemGroup(b)===cat)-Number(itemGroup(a)===cat)).map(i => [i.id, `${i.code} - ${itemTitle(i)} / ${itemGroup(i)}`])]; };
    const read = () => [...container.children].map(row => ({ id: row.dataset.lineId, itemId: $('[name=lineItemId]', row).value, desc: $('[name=lineDesc]', row).value, qty: Number($('[name=lineQty]', row).value), unit: $('[name=lineUnit]', row).value, rate: Number($('[name=lineRate]', row).value),
      ...(purchase ? weighed(row) : {}) }));
    // purchases use tons x price per ton only; an older saved cost survives just while both boxes are left empty
    const weighed = (row) => { const tons = $('[name=lineTons]', row).value, pricePerTon = $('[name=linePerTon]', row).value;
      return { tons, pricePerTon, rate: tons || pricePerTon ? 0 : Number($('[name=lineRate]', row).value) }; };
    const update = () => {
      const lines = read();
      [...container.children].forEach((row, i) => { $('[data-line-number]', row).textContent = `Item ${i + 1}`; if (purchase) $('[data-line-amount]', row).textContent = GT_SALES.amount(lines[i]) ? money(GT_SALES.amount(lines[i])) : '-'; });
      if (purchase) $('[data-sale-total]', m).textContent = [tonsText([{ items: lines }])].filter((t) => t !== '-').map((t) => `${t} tons · `).join('') + money(sum(lines, GT_SALES.amount));
    };
    // purchases: tons follow the quantity whenever the weight of one unit is known
    const eachTon = (row) => GT_SALES.tonsPerUnit($('[name=lineUnit]', row).value, catalogue.find(i => i.id === $('[name=lineItemId]', row).value));
    const fillTons = (row) => { const each = eachTon(row), qty = Number($('[name=lineQty]', row).value); if (each) $('[name=lineTons]', row).value = qty > 0 ? Number((qty * each).toFixed(6)) : ''; };
    function append(line = {}) {
      const row = document.createElement('fieldset'); row.className = 'sale-item'; row.dataset.lineId = line.id || GT.uid('li'); row.disabled = dispatched;
      row.innerHTML = `<div class="sale-item-title"><b data-line-number></b><button type="button" class="ghost danger" data-line-remove>Remove item</button></div>${field({ name: 'lineItemId', label: 'Catalogue item', type: 'select', options: lineOptions(line.itemId) }, line.itemId)}${field({ name: 'lineDesc', label: 'Description', required: true }, line.desc)}<div class="sale-line-fields two">${field({ name: 'lineQty', label: 'Quantity', type: 'number', min: 0.000001, step: 'any', required: true }, line.qty ?? 1)}${field({ name: 'lineUnit', label: 'Unit', type: 'select', options: GT_SALES.units }, line.unit || 'pc')}${purchase ? field({ name: 'lineTons', label: 'Tons', type: 'number', min: 0, step: 'any' }, line.tons) + field({ name: 'linePerTon', label: 'Price per ton (₦)', type: 'number', min: 0, step: 'any' }, line.pricePerTon) : ''}</div><input type="hidden" name="lineRate" value="${esc(line.rate ?? 0)}">${purchase ? '<div class="sale-line-amount">Line total <b data-line-amount class="tnum"></b></div>' : ''}`;
      container.append(row);
      if (purchase) {
        // orders saved before tonnage pricing: same cost, shown per ton
        if (line.tons == null) { fillTons(row); const each = eachTon(row); if (each && Number(line.rate) > 0) $('[name=linePerTon]', row).value = Number((line.rate / each).toFixed(2)); }
        $('[name=lineQty]', row).addEventListener('input', () => fillTons(row));
        $('[name=lineUnit]', row).addEventListener('change', () => { fillTons(row); update(); });
      }
      $('[name=lineItemId]', row).addEventListener('change', e => {
        const item = catalogue.find(i => i.id === e.target.value); if (!item) return;
        // no category chosen yet: take it from the item, so the order can be saved
        const catSel = form.elements.category;
        if (!catSel.value) { catSel.value = itemGroup(item); catSel.dispatchEvent(new Event('change', { bubbles: true })); }
        $('[name=lineDesc]', row).value = `${item.code} - ${itemTitle(item)}`;
        $('[name=lineUnit]', row).value = item.unit || 'pc'; $('[name=lineRate]', row).value = purchase ? 0 : item.price ?? 0;
        if (purchase) {
          $('[name=lineTons]', row).value = ''; fillTons(row); const each = eachTon(row);
          $('[name=linePerTon]', row).value = each && item.purchaseCost > 0 ? Number((item.purchaseCost / each).toFixed(2)) : '';
        }
        if (window.GTSelect) GTSelect.refresh($('[name=lineUnit]', row)); update();
      });
      $('[data-line-remove]', row).addEventListener('click', () => { row.remove(); update(); });
      update(); return row;
    }
    const initial = GT_SALES.lines(rec); (initial.length ? initial : [{}]).forEach(append);
    if (writable && !dispatched) customerQuickAdd(m);
    if (dispatched && purchase) { for (const name of ['ref','date','category','vendorId']) form.elements[name].disabled=true; }
    if (dispatched) { $('[data-sale-add]', m).disabled = true; $('[name=clientId]', m).disabled = true; }
    $('[data-sale-add]', m).addEventListener('click', () => {
      if (container.children.length >= 100) { error.textContent = 'A sale can contain up to 100 items.'; return; }
      const row = append(); row.scrollIntoView({ block: 'nearest' }); $('[name=lineDesc]', row).focus();
    });
    form.elements.category.addEventListener('change', () => {
      [...container.querySelectorAll('[name=lineItemId]')].forEach(sel => {
        const v = sel.value; sel.innerHTML = lineOptions(v).map(([val, text]) => `<option value="${esc(val)}">${esc(text)}</option>`).join(''); sel.value = v;
        if (window.GTSelect) GTSelect.refresh(sel);
      });
    });
    form.addEventListener('input', update);
    form.addEventListener('change', e => { if (e.target.classList.contains('invalid') && e.target.checkValidity()) { e.target.classList.remove('invalid'); if (!form.querySelector('.invalid')) error.textContent = ''; } });
    form.addEventListener('submit', async e => {
      e.preventDefault(); if (!writable) return;
      const save = $('[type=submit]', m); if (save.disabled) return;
      try {
        // our own check instead of the browser's: the styled dropdowns hide the real <select>, so the
        // browser's "Please select an item in the list" could not show which field was empty
        const bad = [...form.elements].find(el => el.willValidate && !el.disabled && !el.checkValidity());
        if (bad) {
          const name = (bad.closest('label') ? [...bad.closest('label').childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ').trim() : '') || 'this field';
          const row = bad.closest('.sale-item'), where = row ? ` (${$('[data-line-number]', row).textContent})` : '';
          error.textContent = bad.tagName === 'SELECT' ? `Choose the ${name.toLowerCase()}${where}.` : bad.validity.valueMissing ? `Enter the ${name.toLowerCase()}${where}.` : `Check the ${name.toLowerCase()}${where}: ${bad.validationMessage}`;
          bad.classList.add('invalid'); const target = bad._gsTrig || bad;
          target.scrollIntoView({ block: 'center', behavior: 'smooth' }); target.focus({ preventScroll: true });
          return;
        }
        const items = GT_SALES.validate(read(), catalogue), data = {};
        headers.forEach(f => { data[f.name] = form.elements[f.name].value; });
        if (!data.ref.trim()) throw new Error('Enter a reference.');
        if (!purchase && !db.get('clients', data.clientId)) throw new Error('Select a registered customer.');
        if (!STOCK_CATEGORIES.some(([, l]) => l === data.category)) throw new Error('Choose the category for this order.');
        data.ref=data.ref.trim();
        if (db.all(collection).some(x=>x.id!==rec.id && x.ref===data.ref)) throw new Error('Use a unique reference.');
        Object.assign(data, { items, item: items.map(l => l.desc).join(' / '), itemId: items.length === 1 ? items[0].itemId : null, qty: items.length === 1 ? items[0].qty : null, unit: items.length === 1 ? items[0].unit : null, rate: items.length === 1 ? items[0].rate : null });
        if (rec.id && !Array.isArray(rec.items) && items.length === 1 && items[0].id === 'legacy') delete data.items;
        error.textContent = ''; save.disabled = true;
        if (purchase) data.value=GT_SALES.total(data);
        if (rec.id) db.update(collection, rec.id, dispatched ? {status:data.status, notes:data.notes} : data); else db.insert(collection, data);
        if (!await wbCommitted()) throw new Error('Order was not saved. Review the error and try again.');
        closeModal(); route(); toast(purchase ? 'Purchase order saved' : 'Complete sale saved');
      } catch (err) { error.textContent = err.message; } finally { save.disabled = false; }
    });
  }
  /* ---------- one-step stock posting from an order ----------
   * Sales order  -> Dispatch stock: makes a package per line and dispatches it (stock goes down)
   * Purchase order -> Post to stock: makes an accepted receive per line and posts it (stock goes up)
   * The same database checks as Packages / Purchase receives apply; this only saves the steps. */
  const canPostStock = (purchase) => GT.can('write', purchase ? 'purchase_receives' : 'packages') && GT.can('write', 'stock') && GT.can('write', purchase ? 'procurement' : 'sales_orders');
  const STOCK_READY = { sale: ['Confirmed', 'Packed', 'Shipped'], purchase: ['Ordered', 'In transit', 'Delivered'] };
  function orderStockState(r, purchase) {
    if (!r || r.status === 'Cancelled') return { kind: 'cancelled', open: [] };
    const open = remainingLines(r, purchase).filter((l) => l.remaining > 0);
    if (!open.length) return { kind: 'done', open };
    return { kind: STOCK_READY[purchase ? 'purchase' : 'sale'].includes(r.status) ? 'ready' : 'notyet', open };
  }
  const stockActionLabel = (purchase) => (purchase ? 'Post to stock' : 'Dispatch stock');
  const stockActionButton = (r, purchase, extra = '') => `<button type="button" class="stock-act${orderStockState(r, purchase).kind === 'ready' ? '' : ' muted'}${extra}" data-orderstock="${purchase ? 'p' : 's'}:${esc(r.id)}">${ic(purchase ? 'stock' : 'deliveries')}${stockActionLabel(purchase)}</button>`;
  const stockActionColumn = (purchase) => ({ label: 'Stock', html: true, get: (r) => {
    const st = orderStockState(r, purchase);
    if (st.kind === 'done') return chip('Paid', purchase ? 'Received' : 'Dispatched');
    if (st.kind === 'cancelled') return '-';
    return canPostStock(purchase) ? stockActionButton(r, purchase) : (purchase ? 'Not received' : 'Not dispatched');
  } });
  // stock batches a line can use: same base unit and catalogue variant; a sale needs available stock
  function lineBatches(line, order, purchase) {
    return db.all('stock').filter((b) => GT_INVENTORY.unit(b) === (line.unit || 'pc') && (!line.itemId || b.itemId === line.itemId)
      && (purchase ? !(b.vendorId && order.vendorId && b.vendorId !== order.vendorId) : GT_INVENTORY.balance(b).available > 0))
      .sort((a, b) => GT_INVENTORY.balance(b).available - GT_INVENTORY.balance(a).available);
  }
  function orderStockModal(purchase, id) {
    const col = purchase ? 'procurement' : 'sales_orders', dcol = purchase ? 'purchase_receives' : 'packages';
    const order = db.get(col, id); if (!order) return;
    const title = `${stockActionLabel(purchase)}: ${order.ref}`, st = orderStockState(order, purchase);
    if (!canPostStock(purchase)) return toast(`Your role can't ${purchase ? 'receive' : 'dispatch'} stock. Ask an admin with edit access to ${purchase ? 'purchases' : 'sales'} and stock.`);
    if (st.kind === 'done') return toast(purchase ? 'Everything on this purchase order is already in stock.' : 'Everything on this sales order is already dispatched.');
    if (st.kind === 'cancelled') return toast('This order is cancelled.');
    if (st.kind === 'notyet') {
      const next = purchase ? 'Ordered' : 'Confirmed';
      const m = modal(title, `<p class="page-sub" style="margin:0 0 14px">This ${purchase ? 'purchase' : 'sales'} order is still <b>${esc(order.status)}</b>. ${purchase ? 'Goods can only be received against an order that has been placed with the supplier.' : 'Stock can only be dispatched for a confirmed order.'}</p>
        <div class="modal-foot"><button type="button" class="ghost" data-close>Cancel</button><button type="button" class="pill-btn solid" data-mark>Mark as ${next} and continue</button></div>`);
      $('[data-mark]', m).addEventListener('click', async (e) => {
        e.target.disabled = true; db.update(col, id, { status: next });
        if (!await wbCommitted()) { e.target.disabled = false; return toast('The order could not be updated. Refresh and try again.'); }
        route(); orderStockModal(purchase, id);
      });
      return;
    }
    const whName = (b) => nm('warehouses', b.warehouseId);
    const batchText = (b) => { const bal = GT_INVENTORY.balance(b), u = GT_INVENTORY.unit(b);
      return `${b.sku || b.item || 'Stock'} / ${whName(b)} / batch ${b.batch || '-'} / ${purchase ? num(bal.qty) + ' ' + u + ' on hand' : num(bal.available) + ' ' + u + ' available'}`; };
    const lines = st.open.map((l) => ({ ...l, batches: lineBatches(l, order, purchase) }));
    const rows = lines.map((l, i) => `<fieldset class="sale-item stock-line" data-k="${i}">
        <div class="sale-item-title"><b>${esc(l.desc)}</b><span class="stock-line-due tnum">${purchase ? 'To receive' : 'To dispatch'}: ${num(l.remaining)} ${esc(l.unit || 'pc')}</span></div>
        ${l.batches.length ? `<div class="sale-line-fields stock-line-fields">
          ${field({ name: 'stockId', label: purchase ? 'Receive into stock batch' : 'Take from stock batch', type: 'select', options: [['', 'Choose a stock batch'], ...l.batches.map((b) => [b.id, batchText(b)])] }, l.batches.length === 1 ? l.batches[0].id : '')}
          ${field({ name: 'qty', label: `Quantity (${l.unit || 'pc'})`, type: 'number', min: 0, step: 'any' }, l.batches.length === 1 ? Math.min(l.remaining, purchase ? l.remaining : GT_INVENTORY.balance(l.batches[0]).available) : l.remaining)}</div>`
        : `<p class="stock-line-none">${purchase ? `No stock batch for this item in ${esc(l.unit || 'pc')} yet. Add one in Inventory &rarr; Stock &amp; batches, then come back.` : 'No stock batch has this item available. Receive stock first, or check Inventory &rarr; Stock &amp; batches.'} This line is skipped.</p>`}
      </fieldset>`).join('');
    const m = modal(title, `<form class="stock-post-form" novalidate>
        <p class="page-sub" style="margin:0 0 12px">${purchase ? `Choose where each item goes and how much arrived. Stock <b>goes up</b> as soon as you post. Supplier: <b>${esc(nm('vendors', order.vendorId) || '-')}</b>.` : `Choose which batch each item leaves from. Stock <b>goes down</b> as soon as you dispatch. Customer: <b>${esc(nm('clients', order.clientId, clientLabel))}</b>.`} Set a quantity to 0 to leave that item for later.</p>
        ${rows}
        ${purchase ? '<label class="stock-check"><input type="checkbox" name="inspected"> The goods were counted and inspected, and are accepted</label>' : ''}
        <p class="auth-err" data-err role="alert"></p>
        <div class="modal-foot"><button type="button" class="ghost" data-close>Cancel</button><button type="submit" class="pill-btn solid">${stockActionLabel(purchase)}</button></div></form>`, { wide: true });
    const form = $('form', m), err = $('[data-err]', m);
    // choosing a batch suggests the most that can be taken from it
    m.querySelectorAll('.stock-line').forEach((fs) => {
      const l = lines[fs.dataset.k], sel = $('[name=stockId]', fs); if (!sel) return;
      sel.addEventListener('change', () => { const b = db.get('stock', sel.value); if (b) $('[name=qty]', fs).value = purchase ? l.remaining : Math.min(l.remaining, GT_INVENTORY.balance(b).available); });
    });
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); err.textContent = '';
      const btn = $('[type=submit]', m); if (btn.disabled) return;
      const picks = [];
      for (const fs of m.querySelectorAll('.stock-line')) {
        const l = lines[fs.dataset.k], sel = $('[name=stockId]', fs); if (!sel) continue;
        const qty = Number($('[name=qty]', fs).value) || 0; if (qty <= 0) continue;
        const b = db.get('stock', sel.value);
        if (!b) { err.textContent = `Choose a stock batch for ${l.desc}.`; return; }
        if (qty > l.remaining) { err.textContent = `${l.desc}: only ${num(l.remaining)} ${l.unit} ${purchase ? 'is still to be received' : 'is still to be dispatched'} on this order.`; return; }
        if (!purchase && qty > GT_INVENTORY.balance(b).available) { err.textContent = `${l.desc}: that batch has only ${num(GT_INVENTORY.balance(b).available)} ${l.unit} available.`; return; }
        picks.push({ l, b, qty });
      }
      if (!picks.length) { err.textContent = 'Enter a quantity for at least one item.'; return; }
      if (purchase && !form.elements.inspected.checked) { err.textContent = 'Tick the box to confirm the goods were inspected and accepted.'; return; }
      btn.disabled = true; btn.textContent = purchase ? 'Posting...' : 'Dispatching...';
      let done = 0;
      try {
        for (const { l, b, qty } of picks) {
          const doc = { ref: nextRef(dcol, purchase ? 'GRN-' : 'PKG-'), date: today(), status: purchase ? 'Accepted' : 'Not shipped',
            [purchase ? 'purchaseId' : 'orderId']: id, orderLineId: l.id, stockId: b.id, warehouseId: b.warehouseId, item: l.desc, qty, unit: GT_INVENTORY.unit(b),
            batch: b.batch || '', ...(purchase ? {} : { dispatchMode: 'available' }), notes: `Created with ${stockActionLabel(purchase)} on ${order.ref}` };
          HOOK[dcol](doc, null); db.insert(dcol, doc);
          if (!await wbCommitted()) throw new Error(`${l.desc}: the ${purchase ? 'receive' : 'package'} could not be saved.`);
          try { await GT.inventory.postDocument(dcol, doc.id); }
          catch (x) { throw new Error(`${l.desc}: ${x.message} ${doc.ref} was saved but not posted; open it in ${purchase ? 'Purchase receives' : 'Packages'} to fix and post it.`); }
          done++;
        }
        // all lines out (or in): move the order on, so the lists show it as finished
        const after = db.get(col, id), finalStatus = purchase ? 'Delivered' : 'Shipped';
        if (after && orderStockState(after, purchase).kind === 'done' && STOCK_READY[purchase ? 'purchase' : 'sale'].includes(after.status) && after.status !== finalStatus) { db.update(col, id, { status: finalStatus }); await wbCommitted(); }
        closeModal(); route();
        toast(purchase ? `Posted to stock: ${done} item${done === 1 ? '' : 's'} received` : `Stock dispatched: ${done} item${done === 1 ? '' : 's'}`);
      } catch (x) {
        route(); err.textContent = (done ? `${done} of ${picks.length} item(s) were ${purchase ? 'posted' : 'dispatched'}. ` : '') + x.message;
        btn.textContent = stockActionLabel(purchase); btn.disabled = done > 0;
      }
    });
  }
  PAGES.packages = () => {
    const rows = db.all('packages');
    tablePage({ key: 'pkg', title: 'Packages', col: 'packages', addLabel: 'New package',
      extraTop: tradeIntro('Select the exact stock batch, base-unit quantity and whether to use available or reserved goods. Dispatch stock deducts the quantity and marks the package Shipped in one transaction, within the confirmed order’s remaining quantity.', [['salesorders', 'Sales orders'], ['deliveries', 'Shipments']]) +
        `<div class="fulfilment-flow"><span>Confirmed order</span><span>Package prepared</span><span>Shipped</span><span>Delivered</span></div>` +
        kpiRow([['Packages', rows.length], ['Awaiting shipment', rows.filter((r) => r.status === 'Not shipped').length], ['Shipped', rows.filter((r) => r.status === 'Shipped').length]]),
      columns: [refColumn, dateColumn, { label: 'Sales order', get: (r) => nm('sales_orders', r.orderId, 'ref') }, { label: 'Warehouse', get: (r) => nm('warehouses', r.warehouseId) }, { label: 'Contents', get: (r) => r.item }, qtyColumn, statusColumn, postingColumn('packages')] });
  };
  PAGES.receipts = () => tablePage({ key: 'grn', title: 'Purchase receives', col: 'purchase_receives', addLabel: 'New purchase receive',
    extraTop: tradeIntro('Inspect goods, select the exact stock batch and warehouse, then accept and Post to stock. Each receipt adds quantity once. Check historical receipts have not already been entered manually before posting.', [['procurement', 'Purchase orders'], ['stock', 'Stock & batches']]),
    columns: [refColumn, dateColumn, { label: 'Purchase order', get: (r) => nm('procurement', r.purchaseId, 'ref') }, { label: 'Warehouse', get: (r) => nm('warehouses', r.warehouseId) }, { label: 'Item', get: (r) => r.item }, qtyColumn, {label:'Received cost',r:true,get:r=>r.receivedValue==null?'-':money(r.receivedValue)}, statusColumn, postingColumn('purchase_receives')] });
  PAGES.bills = () => {
    const rows = db.all('bills'), unpaid = rows.filter((r) => r.status === 'Unpaid');
    tablePage({ key: 'bill', title: 'Bills', col: 'bills', addLabel: 'New bill',
      extraTop: tradeIntro('Track supplier bills and link each bill to an expense entry for financial reporting.', [['vendors', 'Vendors'], ['expenses', 'Expenses']]) +
        kpiRow([['Outstanding', moneyShort(sum(unpaid, (r) => r.amount))], ['Overdue', moneyShort(sum(unpaid.filter((r) => r.due < today()), (r) => r.amount))], ['Bills', rows.length]]),
      columns: [refColumn, dateColumn, { label: 'Vendor', get: (r) => nm('vendors', r.vendorId) }, { label: 'Due date', get: (r) => fmtD(r.due) },
        { label: 'Amount', r: true, get: (r) => money(r.amount) }, { ...statusColumn, get: (r) => r.status === 'Unpaid' && r.due < today() ? chip('Overdue') : statusColumn.get(r) }] });
  };
  PAGES.documents = () => tablePage({ key: 'docs', title: 'Documents', col: 'documents', addLabel: 'Add document',
    extraTop: tradeIntro('Keep links to supplier invoices, packing lists, certificates and delivery notes together.'),
    columns: [refColumn, dateColumn, { label: 'Name', get: (r) => r.name }, { label: 'Type', get: (r) => r.category }, { label: 'Related reference', get: (r) => r.relatedRef || '-' },
      { label: 'File', html: true, get: (r) => /^https:\/\//i.test(r.url || '') ? `<a class="document-link" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" data-stop>Open document &nearr;</a>` : '-' }] });
  // sub-categories of one category group: catalogue item categories, plus the board pricing categories
  function itemSubcats(group) {
    const items = db.all('items').filter((i) => itemGroup(i) === group);
    const order = (c) => { const k = ITEM_CAT_ORDER.indexOf(c); return k < 0 ? 99 : k; };
    const names = [...new Set(items.map((i) => i.category || 'Other profiles'))]
      .sort((x, y) => (group === ITEM_GROUP_DEFAULT ? order(x) - order(y) : 0) || x.localeCompare(y));
    const out = names.map((name) => { const rows = items.filter((i) => (i.category || 'Other profiles') === name);
      return { name, count: `${rows.length} item${rows.length === 1 ? '' : 's'}`, small: [...new Set(rows.map((r) => r.brand).filter(Boolean))].join(' / ') || 'Product catalogue', attr: `data-category="${esc(name)}" data-group="${esc(group)}"` }; });
    if (group === GT_BOARDS.CATEGORY) {
      const boards = db.all('stock').filter((r) => GT_BOARDS.isBoard(r) && !GT_BOARDS.isLegacy(r)).concat(allChartRows()), link = canSee('stock');
      const card = (type, cat, name) => { const brands = GT_BOARDS.BRANDS.filter((x) => GT_BOARDS.shownCategories(x, type, boards).includes(cat));
        const n = boards.filter((r) => r.boardType === type && r.boardCategory === cat).length;
        return { name, count: `${n} colour${n === 1 ? '' : 's'}`, small: brands.map((x) => x.name).join(' / '), attr: link && canSee('items') ? `data-category="${esc(boardCatName(type, cat))}" data-group="${esc(group)}"` : 'disabled' }; };
      const cladding = [...new Set(GT_BOARDS.BRANDS.flatMap((x) => x.cladding))];
      out.unshift(...cladding.map((c) => card('Cladding', c, boardCatName('Cladding', c))), card('Partition', 'Normal colours', 'Partition: Normal colours'));
    }
    return out;
  }
  const subcatCard = (c) => `<button class="category-card" ${c.attr}>${ic('items')}<strong>${esc(c.name)}</strong><span>${esc(c.count)}</span><small>${esc(c.small)}</small></button>`;
  PAGES.categories = () => {
    const key = location.hash.split('/')[2], group = groupLabel(key);
    if (!group) {
      main.innerHTML = `<div class="page">${head('Item categories')}${tradeIntro('Browse the catalogue by the same categories as the inventory. Open a category to see its own sub-categories.', [['items', 'All items']])}<div class="category-grid">${STOCK_CATEGORIES.map(([k, label]) => {
        const subs = itemSubcats(label);
        return `<a class="category-card" href="#/categories/${k}">${ic('items')}<strong>${esc(label)}</strong><span>${subs.length} sub-categor${subs.length === 1 ? 'y' : 'ies'}</span><small>${esc(subs.slice(0, 3).map((x) => x.name).join(' / ') + (subs.length > 3 ? ' …' : '') || 'No sub-categories yet')}</small></a>`;
      }).join('')}</div></div>`;
      return;
    }
    const subs = itemSubcats(group), canW = GT.can('write', 'items');
    const empty = `<div class="empty category-empty"><p>No sub-categories in ${esc(group)} yet. Add catalogue items with the category group “${esc(group)}” and their sub-categories appear here.</p>${canW ? `<button class="pill-btn solid" data-act="add-items">${ic('plus')}Add item</button>` : ''}</div>`;
    main.innerHTML = `<div class="page">${head(group)}<div class="module-intro"><p>Sub-categories of ${esc(group.toLowerCase())}.</p><div><a href="#/categories">&larr; All categories</a>${canSee('items') ? '<a href="#/items" data-allgroup="' + esc(group) + '">Items in this category &rarr;</a>' : ''}</div></div><div class="category-grid">${subs.map(subcatCard).join('')}</div>${subs.length ? '' : empty}</div>`;
  };

  /* ---------- module clicks ---------- */
  /* ================= CLADDING / PARTITION BOARDS =================
   * Cladding & partitioning board inventory: General overview, Local boards (Tinong, Rong Tai),
   * Foreign boards (Ella). Records are "stock" rows with category GT_BOARDS.CATEGORY. Each brand +
   * type + category has ONE unit price, edited on its card; every figure is quantity × unit price,
   * calculated from the records by GT_BOARDS.summarize. */
  const WB = GT_BOARDS;
  const wbRows = () => db.all('stock').filter((r) => WB.isBoard(r) && !WB.isLegacy(r));
  const wbLegacy = () => db.all('stock').filter(WB.isLegacy);
  const wbSub = () => { const s = location.hash.split('/')[3] || 'overview'; return s === 'overview' || WB.brand(s) ? s : 'overview'; };
  const wbHref = (sub) => `#/stock/${WB.PAGE_KEY}${sub && sub !== 'overview' ? '/' + sub : ''}`;
  const wbMoney = (n) => money(n || 0);
  const wbSheets = (n) => `${num(n)} sheet${Number(n) === 1 ? '' : 's'}`;
  let wbQuery = '', wbCat = 'All', wbCatBrand = '', wbMode = 'Cladding';

  function wbNav(sub) {
    const link = (key, label) => `<a href="${wbHref(key)}" class="wb-tab ${sub === key ? 'on' : ''}" ${sub === key ? 'aria-current="page"' : ''}>${label}</a>`;
    return `<nav class="wb-nav" aria-label="Board inventory sections">
      ${link('overview', 'General overview')}
      <span class="wb-nav-group">Local boards</span>${link('tinong', '<i class="wb-dot tone-tinong"></i>Tinong')}${link('rong-tai', '<i class="wb-dot tone-rong-tai"></i>Rong Tai')}
      <span class="wb-nav-group">Foreign boards</span>${link('ella', '<i class="wb-dot tone-ella"></i>Ella')}
    </nav>`;
  }
  const wbStat = (label, value, note = '', cls = '') => `<div class="wb-stat ${cls}"><small>${label}</small><b class="tnum">${value}</b>${note ? `<span>${note}</span>` : ''}</div>`;

  function wallBoardsPage() {
    const sub = wbSub(), all = wbRows(), s = WB.summarize(all), canW = GT.can('write', 'stock');
    const b = sub === 'overview' ? null : WB.brand(sub);
    const addLabel = b && b.types.includes('Partition') && wbMode === 'Partition' ? 'ADD PARTITION COLOUR' : 'ADD BOARD STOCK';
    main.innerHTML = `<div class="page wb-page">${head('Cladding & partitioning boards', canW ? { label: addLabel, act: 'wb-add' } : null)}
      <p class="page-sub">Cladding and partitioning boards. Each category has one unit price; every value is quantity &times; unit price in naira (&#8358;).</p>
      ${wbNav(sub)}${wbLegacyNotice(canW)}${b ? wbBrandView(b, s, canW) : wbOverview(s, canW)}</div>${canW ? fab(addLabel, 'wb-add') : ''}`;
    if (b) { const inp = $('[data-wbq]', main); if (inp && wbQuery) { inp.focus(); inp.setSelectionRange(999, 999); } }
    const scope = b ? all.filter((r) => r.brand === b.name) : all;
    const sheetRows = scope.slice().sort(wbSort).map((r) => [r.brand, r.boardType, WB.label(r.boardCategory), r.finish || '', nm('warehouses', r.warehouseId), Number(r.qty) || 0, GT_INVENTORY.balance(r).reserved, GT_INVENTORY.balance(r).damaged, GT_INVENTORY.balance(r).available, Number(r.unitCost) || 0, WB.value(r)]);
    const x = b ? s.brands[b.key] : null;
    const summary = b ? [[`${b.name} cladding quantity`, x.claddingQty], [`${b.name} cladding stock value`, x.claddingValue],
      ...WB.shownCategories(b, 'Cladding', all).map((c) => [`Cladding ${WB.label(c)} unit price`, x.categories[c].price ?? 'Not set']), ...WB.shownCategories(b, 'Cladding', all).map((c) => [`Cladding ${WB.label(c)} stock value`, x.categories[c].value]),
      ...(x.hasPartition ? [[`${b.name} partition quantity`, x.partitionQty], [`${b.name} partition unit price`, x.partitionPrice ?? 'Not set'], [`${b.name} partition stock value`, x.partitionValue]] : []),
      [`${b.name} total stock value`, x.total]]
      : [['Total board sheets', s.sheets], ['Total stock value', s.value], ['Total cladding stock value', s.claddingValue], ['Total partition stock value', s.partitionValue],
        ...WB.BRANDS.map((y) => [`${y.name} stock value`, s.brands[y.key].total])];
    EXCEL_VIEW = [{ name: 'Summary', headers: ['Measure', 'Value'], rows: summary },
      { name: b ? `${b.name} boards` : 'All boards', headers: ['Brand', 'Inventory type', 'Category', 'Colour / finish', 'Warehouse', 'On hand (sheets)', 'Reserved', 'Damaged', 'Available', 'Unit price', 'Total stock value'], rows: sheetRows }];
  }
  const WB_ORDER = (r) => { const b = WB.brand(r.brand); return [WB.BRANDS.indexOf(b), r.boardType === 'Partition' ? 10 : 0, b ? WB.categoriesFor(b, r.boardType).indexOf(r.boardCategory) : 50]; };
  function wbSort(a, x) { const p = WB_ORDER(a), q = WB_ORDER(x); return p[0] - q[0] || p[1] - q[1] || p[2] - q[2] || String(a.finish || '').localeCompare(String(x.finish || '')); }

  function wbLegacyNotice(canW) {
    const old = wbLegacy(); if (!old.length) return '';
    return `<div class="wb-legacy"><b>${old.length} older stock record${old.length === 1 ? '' : 's'} in this category ${old.length === 1 ? 'has' : 'have'} no brand or board type, so ${old.length === 1 ? 'it is' : 'they are'} not counted below.</b>
      <span>${canW ? 'Open each one to assign its brand, type, category and colour:' : 'Ask an admin with edit access to assign their brand and type:'}</span>
      <div>${old.map((r) => canW ? `<button class="ghost" data-wbedit="${r.id}">${esc(r.item || r.sku || 'Untitled stock')} &middot; ${num(r.qty)}</button>` : `<span class="wb-legacy-item">${esc(r.item || 'Untitled stock')} &middot; ${num(r.qty)}</span>`).join('')}</div></div>`;
  }

  function wbOverview(s, canW) {
    if (!wbRows().length && !wbLegacy().length) return `<div class="wb-empty"><div class="wb-empty-art" aria-hidden="true"><span></span><span></span><span></span></div>
      <h3>No board stock recorded yet</h3><p>Add cladding and partition colours for Tinong and Rong Tai, and cladding for Ella, then set each category's unit price on its card. The overview fills in automatically.</p>
      ${canW ? '<button class="pill-btn solid" data-act="wb-add">' + ic('plus') + 'Add board stock</button>' : ''}</div>`;
    const cards = `<div class="wb-summary">
      ${wbStat('Total board sheets', num(s.sheets), 'All brands and categories')}
      ${wbStat('Total stock value', moneyShort(s.value), 'Tinong + Rong Tai + Ella', 'accent')}
      ${WB.BRANDS.map((b) => wbStat(`${b.name} stock value`, moneyShort(s.brands[b.key].total), `${b.origin} brand`, 'tone-' + b.key)).join('')}
    </div>`;
    const brandCard = (b) => {
      const x = s.brands[b.key];
      const rows = [['Cladding quantity', wbSheets(x.claddingQty)], ...(x.hasPartition ? [['Partition quantity', wbSheets(x.partitionQty)]] : []),
        ['Cladding stock value', wbMoney(x.claddingValue)], ...(x.hasPartition ? [['Partition stock value', wbMoney(x.partitionValue)]] : [])];
      return `<article class="wb-brand tone-${b.key}">
        <header><div><h3>${esc(b.name)}</h3><span class="wb-origin">${b.origin} boards</span></div><a class="wb-open" href="${wbHref(b.key)}">Open ${esc(b.name)} &rarr;</a></header>
        <dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd class="tnum">${v}</dd></div>`).join('')}</dl>
        ${x.hasPartition ? '' : '<p class="wb-note">Foreign boards have no partition inventory.</p>'}
        <footer><span>${esc(b.name)} total stock value</span><b class="tnum">${wbMoney(x.total)}</b></footer>
      </article>`;
    };
    const t = s.brands.tinong, r = s.brands['rong-tai'], e = s.brands.ella;
    const formula = (label, value, parts) => `<div class="wb-formula"><span>${label}</span><b class="tnum">${wbMoney(value)}</b><small>${parts}</small></div>`;
    return `${cards}<h2 class="wb-h2">Brand breakdown</h2><div class="wb-brands">${WB.BRANDS.map(brandCard).join('')}</div>
      <h2 class="wb-h2">Totals across all brands</h2><div class="panel wb-formulas">
        ${formula('Total cladding stock value', s.claddingValue, `Tinong ${wbMoney(t.claddingValue)} + Rong Tai ${wbMoney(r.claddingValue)} + Ella ${wbMoney(e.claddingValue)}`)}
        ${formula('Total partition stock value', s.partitionValue, `Tinong ${wbMoney(t.partitionValue)} + Rong Tai ${wbMoney(r.partitionValue)}`)}
        ${formula('Total inventory stock value', s.value, `Tinong ${wbMoney(t.total)} + Rong Tai ${wbMoney(r.total)} + Ella ${wbMoney(e.total)}`)}
        <div class="wb-formula"><span>Total board sheets</span><b class="tnum">${num(s.sheets)}</b><small>${num(s.claddingQty)} cladding + ${num(s.partitionQty)} partition</small></div>
      </div>`;
  }

  const wbColour = (r) => { const hex = (GT_COLOURS.chartOf(r.brand, r.finish) || {}).hex || GT_COLOURS.hexOf(r.finish);
    return `<span class="clr">${hex ? `<i style="background:${hex}"></i>` : '<i class="clr-none"></i>'}${esc(r.finish)}</span>`; };
  function wbBrandView(b, s, canW) {
    const x = s.brands[b.key];
    if (wbCatBrand !== b.key) { wbCat = 'All'; wbQuery = ''; wbCatBrand = b.key; wbMode = 'Cladding'; }
    const mode = b.types.includes(wbMode) ? wbMode : 'Cladding', isPart = mode === 'Partition';
    const cats = WB.shownCategories(b, mode, wbRows()), groups = isPart ? x.partCategories : x.categories;
    if (wbCat !== 'All' && !cats.includes(wbCat)) wbCat = 'All';
    const q = wbQuery.trim().toLowerCase();
    const list = wbRows().filter((r) => r.brand === b.name && r.boardType === mode).sort(wbSort);
    const shown = list.filter((r) => (wbCat === 'All' || r.boardCategory === wbCat) && (!q || `${WB.label(r.boardCategory)} ${r.finish}`.toLowerCase().includes(q)));
    const typeQty = isPart ? x.partitionQty : x.claddingQty, typeVal = isPart ? x.partitionValue : x.claddingValue;
    const hero = `<section class="wb-hero tone-${b.key}">
      <div><small>${esc(b.name)} total stock value</small><b class="tnum">${wbMoney(x.total)}</b>
        <span>${x.hasPartition ? `Cladding ${wbMoney(x.claddingValue)} + Partition ${wbMoney(x.partitionValue)}` : 'Cladding only &middot; foreign boards have no partition inventory'}</span></div>
      <dl><div><dt>Board sheets</dt><dd class="tnum">${num(x.sheets)}</dd></div><div><dt>Origin</dt><dd>${b.origin}</dd></div></dl>
    </section>`;
    const switcher = x.hasPartition ? `<div class="wb-switch-row">
      <span class="wb-switch-label ${isPart ? '' : 'on'}" data-wbmode="Cladding">Cladding</span>
      <button type="button" class="wb-switch ${isPart ? 'on' : ''}" role="switch" aria-checked="${isPart}" aria-label="Show partition boards" data-wbtoggle><span></span></button>
      <span class="wb-switch-label ${isPart ? 'on' : ''}" data-wbmode="Partition">Partition</span>
    </div>` : '';
    const priceLine = (g) => g.price == null || g.price === 0 ? '<em>Unit price not set</em>' : `${wbMoney(g.price)} per sheet${g.mixed ? ' <em>(older prices differ)</em>' : ''}`;
    const unstocked = isPart ? [] : chartRows(b.name);
    const colourCount = (c) => groups[c].count + unstocked.filter((r) => r.boardCategory === c).length;
    const catCards = `<div class="wb-cats">${cats.map((c) => { const g = groups[c]; return `<div class="wb-cat ${wbCat === c ? 'on' : ''}">
        <button type="button" class="wb-cat-main" data-wbcat="${esc(c)}" aria-pressed="${wbCat === c}"><small>${esc(WB.label(c))}</small><b class="tnum">${moneyShort(g.value)}</b><span>${wbSheets(g.qty)} &middot; ${colourCount(c)} ${colourCount(c) === 1 ? 'colour' : 'colours'}</span></button>
        <div class="wb-cat-price"><span>${priceLine(g)}</span>${canW ? `<button type="button" class="wb-price-btn" data-wbprice="${esc(mode)}|${esc(c)}" ${g.count ? '' : 'disabled title="Add a colour to this category first"'}>${ic('pen')}Edit unit price</button>` : ''}</div>
      </div>`; }).join('')}
      ${wbStat(`Total ${b.name} ${mode.toLowerCase()} quantity`, num(typeQty), 'sheets')}
      ${wbStat(`Total ${b.name} ${mode.toLowerCase()} stock value`, moneyShort(typeVal), isPart ? 'Normal colours' : 'All cladding categories', 'accent')}</div>`;
    const totalQty = sum(shown, (r) => r.qty), totalVal = sum(shown, WB.value);
    const noun = isPart ? 'partition colour' : 'cladding';
    const table = `<div class="table-wrap wb-table"><table><thead><tr><th>Board category</th><th>Colour / finish</th><th>Warehouse</th><th class="r">On hand</th><th class="r">Reserved</th><th class="r">Damaged</th><th class="r">Available</th><th class="r">Unit price</th><th class="r">Total stock value</th><th class="r">Actions</th></tr></thead><tbody>
      ${shown.map((r) => `<tr class="static"><td data-label="Board category">${esc(WB.label(r.boardCategory))}</td><td data-label="Colour / finish"><b>${wbColour(r)}</b></td>
        <td data-label="Warehouse">${esc(nm('warehouses', r.warehouseId))}</td><td class="r tnum" data-label="On hand">${num(r.qty)}</td><td class="r tnum" data-label="Reserved">${num(GT_INVENTORY.balance(r).reserved)}</td><td class="r tnum" data-label="Damaged">${num(GT_INVENTORY.balance(r).damaged)}</td><td class="r tnum" data-label="Available">${num(GT_INVENTORY.balance(r).available)}</td><td class="r tnum" data-label="Unit price">${wbMoney(r.unitCost)}</td><td class="r tnum" data-label="Total stock value"><b>${wbMoney(WB.value(r))}</b></td>
        <td class="r" data-label="Actions">${canW ? `<div class="wb-actions"><button class="ghost" data-wbedit="${r.id}" aria-label="Edit ${esc(r.finish)}">${ic('pen')}Edit</button></div>` : '<span class="muted">View only</span>'}</td></tr>`).join('')
      || `<tr class="static"><td colspan="10" class="wb-empty-row">${list.length ? 'Nothing matches this filter.' : `No ${esc(b.name)} ${noun} recorded yet.${canW ? ` <button class="link" data-wbaddcat="${esc(wbCat === 'All' ? '' : wbCat)}">Add the first one</button>` : ''}`}</td></tr>`}
      ${shown.length ? `<tr class="static total"><td data-label="Totals" colspan="2"><b>${wbCat === 'All' && !q ? `Total ${esc(b.name)} ${mode.toLowerCase()}` : 'Total shown'}</b></td><td></td><td class="r tnum" data-label="Quantity"><b>${num(totalQty)}</b></td><td></td><td></td><td class="r tnum">${num(sum(shown,r => GT_INVENTORY.balance(r).available))}</td><td class="r" data-label=""></td><td class="r tnum" data-label="Stock value"><b>${wbMoney(totalVal)}</b></td><td></td></tr>` : ''}
    </tbody></table></div>`;
    // brand colour chart: every colour as a chip, grouped by category; same filter and search as the table
    const chartGrid = !isPart && GT_COLOURS.brandChart(b.name).length ? (() => {
      const all = GT_COLOURS.brandChart(b.name).map((o) => ({ ...o, rows: list.filter((r) => (GT_COLOURS.chartOf(b.name, r.finish) || {}).code === o.code) }))
        .map((o) => ({ ...o, cat: o.rows.length ? o.rows[0].boardCategory : o.category, qty: sum(o.rows, (r) => r.qty) }))
        .filter((o) => (wbCat === 'All' || o.cat === wbCat) && (!q || `${WB.label(o.cat)} ${o.value}`.toLowerCase().includes(q)));
      const chip = (o) => { const text = `<i style="background:${o.hex}"></i><b>${esc(o.name)}</b><small>${esc(o.code)}</small><span class="${o.qty ? 'has' : ''}">${o.rows.length ? wbSheets(o.qty) : 'No stock yet'}</span>`;
        return canW ? `<button type="button" class="ec-chip" ${o.rows.length ? (o.rows.length === 1 ? `data-wbedit="${esc(o.rows[0].id)}"` : `data-wbfind="${esc(o.code)}"`) : `data-wbchart="${esc(o.code)}"`} aria-label="${o.rows.length ? 'Open' : 'Add stock for'} ${esc(o.value)}">${text}</button>` : `<div class="ec-chip">${text}</div>`; };
      const parts = cats.map((c) => [c, all.filter((o) => o.cat === c)]).filter(([, l]) => l.length);
      return `<div class="panel ec-chart"><div class="ec-head"><h3>${esc(b.name)} colour chart</h3><p>${canW ? 'Press a colour to add its stock, or to open it if it is already in stock.' : `Every colour on the ${esc(b.name)} chart.`}</p></div>${parts.map(([c, l]) => `<section><h4>${esc(WB.label(c))} <span class="tnum">${l.length}</span></h4><div class="ec-grid">${l.map(chip).join('')}</div></section>`).join('') || '<p class="ec-none">No chart colour matches this filter.</p>'}</div>`;
    })() : '';
    const filter = cats.length > 1 ? `<div class="seg wb-filter">${['All'].concat(cats).map((c) => `<button data-wbcat="${esc(c)}" class="${wbCat === c ? 'on' : ''}">${c === 'All' ? 'All categories' : esc(WB.label(c))}</button>`).join('')}</div>` : '<div class="wb-filter"></div>';
    const tools = `<div class="wb-tools">${filter}
      <label class="search wb-search">${ic('search')}<input placeholder="Search colour or finish" value="${esc(wbQuery)}" data-wbq aria-label="Search ${esc(b.name)} ${mode.toLowerCase()}"></label>
      ${canW ? `<button class="pill-btn solid" data-wbaddcat="${esc(wbCat === 'All' ? '' : wbCat)}">${ic('plus')}${isPart ? 'Add partition colour' : 'Add cladding'}</button>` : ''}</div>`;
    const intro = isPart ? `All ${esc(b.name)} partition boards are Normal colours and share one unit price, set on the card below.`
      : `${cats.length} pricing categories. Each category has one unit price, set on its card; every colour in it uses that price.`;
    return `${hero}${switcher}<section class="wb-section"><div class="wb-section-head"><div><h2>${esc(b.name)} ${mode.toLowerCase()}</h2><p>${intro}</p></div></div>
      ${catCards}${tools}${chartGrid}${table}</section>
      ${x.hasPartition ? '' : '<p class="wb-note wb-note-block">Ella is a foreign brand: it carries cladding only, so there is no partition section.</p>'}`;
  }

  /* ---------- add / edit a colour (quantity only: the unit price comes from the category) ---------- */
  function boardForm(rec = {}, preset = {}) {
    if (!GT.can('write', 'stock')) return toast("Your role doesn't allow this");
    const editing = !!rec.id, locked = editing && !!rec.boardType;
    const start = { brand: WB.brand(rec.brand) ? rec.brand : preset.brand || 'Tinong', boardType: rec.boardType || preset.boardType || 'Cladding', boardCategory: rec.boardCategory || preset.boardCategory || '' };
    const opt = (list, cur) => list.map((v) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(WB.label(v))}</option>`).join('');
    const m = modal(locked ? `Edit ${rec.brand} ${String(rec.boardType).toLowerCase()} colour` : editing ? 'Assign brand and board type' : 'Add board stock', `<form class="wb-form" novalidate>
      <div class="fld-row"><label class="fld">Brand<select name="brand" ${locked ? 'disabled' : ''}>${WB.BRANDS.map((b) => `<option value="${esc(b.name)}" ${b.name === start.brand ? 'selected' : ''}>${esc(b.name)} (${b.origin.toLowerCase()})</option>`).join('')}</select></label>
        <label class="fld">Inventory type<select name="boardType" ${locked ? 'disabled' : ''}></select></label></div>
      <div class="fld-row"><label class="fld">Category<select name="boardCategory"></select></label>
        <label class="fld">Colour / finish<input name="finish" maxlength="80" list="wb-finishes" autocomplete="off" placeholder="e.g. a colour or finish name" required><datalist id="wb-finishes"></datalist></label></div>
      <label class="fld">On-hand quantity (sheets, includes reserved and damaged)<input name="qty" type="number" min="0" step="1" inputmode="numeric" required></label>
      ${field({ name: 'warehouseId', label: 'Warehouse', type: 'select', options: () => [['', 'Not assigned'], ...db.all('warehouses').map(w => [w.id, w.name])] }, rec.warehouseId)}
      ${field({ name: 'itemId', label: 'Catalogue variant (base unit must be sheet)', type: 'select', options: () => [['', 'Not linked'], ...db.all('items').filter(i => i.unit === 'sheet').map(i => [i.id, `${i.code} - ${itemTitle(i)}`])] }, rec.itemId)}
      <p class="wb-form-note" data-wbtypenote></p>
      <p class="auth-err" role="alert"></p>
      <div class="modal-foot"><button type="button" class="ghost" data-close>Cancel</button><button class="pill-btn solid" type="submit" data-wbsave>${editing ? 'Save changes' : 'Add stock'}</button></div>
    </form>`);
    const f = $('form', m), el = (n) => f.elements[n];
    if(editing) lockBalance(m);
    el('finish').value = rec.finish || preset.finish || ''; el('qty').value = rec.qty ?? '';
    function sync() {
      const b = WB.brand(el('brand').value) || WB.BRANDS[0];
      const type = b.types.includes(el('boardType').value) ? el('boardType').value : (b.types.includes(start.boardType) ? start.boardType : b.types[0]);
      el('boardType').innerHTML = opt(b.types, type); el('boardType').value = type;
      const cats = WB.shownCategories(b, type, wbRows());
      const cat = cats.includes(el('boardCategory').value) ? el('boardCategory').value : (cats.includes(start.boardCategory) ? start.boardCategory : cats[0]);
      el('boardCategory').innerHTML = opt(cats, cat); el('boardCategory').value = cat;
      el('boardCategory').disabled = cats.length === 1;
      const g = WB.categoryPrice(db.all('stock'), b.name, type, cat, rec.id);
      const own = editing && rec.boardType === type && rec.boardCategory === cat && rec.brand === b.name;
      let price = g.price != null ? g.price : own ? Number(rec.unitCost) || 0 : null; if (price === 0) price = null;
      const typeNote = type === 'Partition' ? `${b.name} partition boards are Normal colours only. ` : b.origin === 'Foreign' ? `${b.name} is a foreign brand: cladding only. ` : '';
      $('[data-wbtypenote]', f).innerHTML = `${typeNote}Unit price: <b>${price == null ? 'not set yet' : wbMoney(price) + ' per sheet'}</b>, the ${esc(b.name)} ${type.toLowerCase()} ${esc(WB.label(cat).toLowerCase())} price. ${price == null ? 'Set it on the category card after adding this colour.' : 'Change it on the category card.'}`;
      const known = wbRows().filter((r) => r.brand === b.name && r.boardType === type && r.boardCategory === cat).map((r) => r.finish);
      const chart = GT_COLOURS.brandChart(b.name);
      const examples = !chart.length && b.origin === 'Local' && type === 'Cladding' ? (WB.EXAMPLES[cat] || []) : [];
      $('#wb-finishes', f).innerHTML = [...new Set(examples.concat(known))].map((v) => `<option value="${esc(v)}">`).join('')
        + chart.filter((o) => !known.includes(o.value)).map((o) => `<option value="${esc(o.value)}" label="${esc(type === 'Cladding' ? WB.label(o.category) : o.chart)}">`).join('');
    }
    // a chart colour brings its own cladding category
    el('finish').addEventListener('change', () => {
      const o = GT_COLOURS.chartOf(el('brand').value, el('finish').value); if (!o) return;
      el('finish').value = o.value;
      if (el('boardType').value === 'Cladding' && el('boardCategory').value !== o.category) { el('boardCategory').value = o.category; el('boardCategory').dispatchEvent(new Event('change', { bubbles: true })); if (window.GTSelect) GTSelect.refresh(el('boardCategory')); }
    });
    el('brand').addEventListener('change', sync); el('boardType').addEventListener('change', sync); el('boardCategory').addEventListener('change', sync);
    sync();

    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = $('.auth-err', f), btn = $('[data-wbsave]', f);
      const input = { id: rec.id, brand: locked ? rec.brand : el('brand').value, boardType: locked ? rec.boardType : el('boardType').value,
        boardCategory: el('boardCategory').value, finish: el('finish').value, qty: el('qty').value, unitCost: rec.unitCost, warehouseId: el('warehouseId').value };
      let clean;
      try { clean = WB.validate(input, db.all('stock').filter((r) => WB.isBoard(r) && !WB.isLegacy(r))); } catch (ex) { err.textContent = ex.message; return; }
      Object.assign(clean, { warehouseId: el('warehouseId').value, itemId: el('itemId').value, unit: 'sheet' });
      err.textContent = ''; btn.disabled = true; btn.textContent = 'Saving…';
      const before = editing ? { ...db.get('stock', rec.id) } : null;
      if (editing) { HOOK.stock({ ...before, ...clean }, before); db.update('stock', rec.id, clean); } else db.insert('stock', clean);
      if (await wbCommitted()) { closeModal(); toast(editing ? 'Board stock updated' : `${clean.item} added`); route(); }
      else { btn.disabled = false; btn.textContent = editing ? 'Save changes' : 'Add stock'; err.textContent = 'Not saved. See the message above and try again.'; }
    });
  }

  /* ---------- one unit price for a whole category ---------- */
  function boardPriceModal(brandName, type, cat) {
    if (!GT.can('write', 'stock')) return toast("Your role doesn't allow this");
    const rows = wbRows().filter((r) => r.brand === brandName && r.boardType === type && r.boardCategory === cat);
    if (!rows.length) return toast(`Add a colour to ${brandName} ${WB.label(cat).toLowerCase()} first, then set its unit price.`);
    const g = WB.categoryPrice(rows, brandName, type, cat), qty = sum(rows, (r) => r.qty);
    const m = modal(`Edit unit price · ${brandName} ${type.toLowerCase()}`, `<form class="wb-form" novalidate>
      <p class="page-sub" style="margin:0 0 12px"><b>${esc(WB.label(cat))}</b>: one unit price for all ${rows.length} colour${rows.length === 1 ? '' : 's'} (${wbSheets(qty)}).${g.mixed ? ' Some colours currently have different prices; saving gives them all this one price.' : ''}</p>
      <label class="fld">Unit price (&#8358; per sheet)<input name="price" type="number" min="0" step="any" inputmode="decimal" required></label>
      <div class="wb-calc" aria-live="polite"></div>
      <p class="auth-err" role="alert"></p>
      <div class="modal-foot"><button type="button" class="ghost" data-close>Cancel</button><button class="pill-btn solid" type="submit" data-wbsave>Save unit price</button></div></form>`);
    const f = $('form', m), inp = f.elements.price;
    inp.value = g.price ?? '';
    const calc = () => { const p = Number(inp.value), ok = inp.value !== '' && p >= 0;
      $('.wb-calc', f).innerHTML = `<span>New ${esc(WB.label(cat).toLowerCase())} stock value</span><b class="tnum">${ok ? wbMoney(qty * p) : '—'}</b><small>${ok ? `${wbSheets(qty)} &times; ${wbMoney(p)}` : 'Total sheets × unit price'}</small>`; };
    inp.addEventListener('input', calc); calc(); setTimeout(() => inp.focus(), 30);
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = $('.auth-err', f), btn = $('[data-wbsave]', f);
      let ups;
      try { if (inp.value === '') throw new Error('Enter the unit price.'); ups = WB.priceUpdates(rows, brandName, type, cat, inp.value); } catch (ex) { err.textContent = ex.message; return; }
      btn.disabled = true; btn.textContent = 'Saving…';
      ups.forEach(({ id, patch }) => { const before = { ...db.get('stock', id) }; HOOK.stock({ ...before, ...patch }, before); db.update('stock', id, patch); });
      if (await wbCommitted()) { closeModal(); toast(`${brandName} ${WB.label(cat).toLowerCase()} unit price set to ${wbMoney(Number(inp.value))}`); route(); }
      else { btn.disabled = false; btn.textContent = 'Save unit price'; err.textContent = 'Not saved. See the message above and try again.'; }
    });
  }

  // waits for the database; false if it rejected the change (the global handler shows why and reloads)
  async function wbCommitted() {
    let failed = false; const onErr = () => { failed = true; };
    window.addEventListener('gt:error', onErr);
    try { await db.flush(); } finally { window.removeEventListener('gt:error', onErr); }
    return !failed;
  }
  function boardDelete(rec) {
    const r = db.get('stock', rec.id); if (!r) return;
    const m = modal('Delete board stock?', `<p class="wb-confirm">This removes <b>${esc(r.item || r.finish)}</b> from ${esc(r.brand || 'this')} inventory: ${wbSheets(r.qty)} worth ${wbMoney(WB.value(r))}. Totals update immediately. This cannot be undone.</p>
      <div class="modal-foot"><button type="button" class="ghost" data-close>Cancel</button><button type="button" class="pill-btn danger-btn" data-wbconfirm>Delete permanently</button></div>`);
    $('[data-wbconfirm]', m).addEventListener('click', async (e) => {
      e.target.disabled = true; e.target.textContent = 'Deleting…';
      db.remove('stock', r.id);
      if (await wbCommitted()) { closeModal(); toast('Board stock deleted'); route(); } else closeModal();
    });
  }
  function wbClick(e) {
    const t = e.target; let x;
    if (!location.hash.includes(WB.PAGE_KEY)) return false;
    const sub = wbSub(), b = sub === 'overview' ? null : WB.brand(sub);
    const mode = b && b.types.includes(wbMode) ? wbMode : 'Cladding';
    if (t.closest('[data-act="wb-add"]')) { boardForm({}, b ? { brand: b.name, boardType: mode } : {}); return true; }
    if (t.closest('[data-wbtoggle]')) { wbMode = mode === 'Partition' ? 'Cladding' : 'Partition'; wbCat = 'All'; wbQuery = ''; wallBoardsPage(); const sw = $('[data-wbtoggle]', main); if (sw) sw.focus(); return true; }
    if ((x = t.closest('[data-wbmode]'))) { if (x.dataset.wbmode !== mode) { wbMode = x.dataset.wbmode; wbCat = 'All'; wbQuery = ''; wallBoardsPage(); } return true; }
    if ((x = t.closest('[data-wbprice]'))) { const [type, cat] = x.dataset.wbprice.split('|'); boardPriceModal(b.name, type, cat); return true; }
    if ((x = t.closest('[data-wbcat]'))) { wbCat = wbCat === x.dataset.wbcat && x.closest('.wb-cat') ? 'All' : x.dataset.wbcat; wallBoardsPage(); return true; }
    if ((x = t.closest('[data-wbaddcat]'))) { boardForm({}, { brand: b.name, boardType: mode, boardCategory: x.dataset.wbaddcat || undefined }); return true; }
    if ((x = t.closest('[data-wbchart]'))) { const o = GT_COLOURS.chartOf(b.name, x.dataset.wbchart); boardForm({}, { brand: b.name, boardType: 'Cladding', boardCategory: o.category, finish: o.value }); return true; }
    if ((x = t.closest('[data-wbfind]'))) { wbQuery = x.dataset.wbfind; wallBoardsPage(); return true; }
    if ((x = t.closest('[data-wbedit]'))) { boardForm(db.get('stock', x.dataset.wbedit)); return true; }
    if ((x = t.closest('[data-wbdel]'))) { boardDelete(db.get('stock', x.dataset.wbdel)); return true; }
    return false;
  }
  main.addEventListener('input', (e) => { if (e.target.matches('[data-wbq]')) { wbQuery = e.target.value; wallBoardsPage(); } });
  main.addEventListener('change', (e) => { if (e.target.matches('[data-ibrand-select]')) { itemBrand = e.target.value; PAGES.items(); } });
  // keep the selected category tab in view when a tab bar is wider than the screen
  new MutationObserver(() => main.querySelectorAll('.tabbar').forEach((bar) => {
    const on = bar.querySelector('.on');
    if (on && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = Math.max(0, on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2);
  })).observe(main, { childList: true });

  function moduleClick(e) {
    if (e.target.closest('[data-new-customer]')) { clientForm({}); return true; }
    const filter=e.target.closest('[data-inv-filter]');
    if(filter){inventoryFilter=filter.dataset.invFilter;PAGES.stock();return true;}
    const invoiceButton=e.target.closest('[data-order-invoice]');
    if(invoiceButton && GT.can('write','invoices')){
      const order=db.get('sales_orders',invoiceButton.dataset.orderInvoice);
      if(!order || !db.get('clients',order.clientId)){toast('Check the customer on this sale first.');return true;}
      const doc={...blankDoc('invoices'),status:'Draft',salesOrderId:order.id,clientId:order.clientId,
        items:GT_SALES.lines(order).map(l=>({...l,desc:l.desc+' ('+l.unit+')'}))};
      ED={kind:'invoices',doc,dirty:true,saved:false,url:'#/invoices/new'};
      if(doc.items.some(l=>!(Number(l.rate)>0)))toast('Some items have no selling price. Enter it on the invoice.');
      location.hash=ED.url;return true;
    }
    const orderStock = e.target.closest('[data-orderstock]');
    if (orderStock) { const [k, id] = orderStock.dataset.orderstock.split(':'); orderStockModal(k === 'p', id); return true; }
    const docPost = e.target.closest('[data-docpost]');
    if (docPost) {
      const [col, id] = docPost.dataset.docpost.split(':'), rec = db.get(col, id);
      if (!confirm(`Post ${rec.ref} to stock? Verify the exact batch, base-unit quantity and warehouse. Do not post if these goods were already entered manually. Posted documents are locked.`)) return true;
      docPost.disabled = true;
      GT.inventory.postDocument(col, id).then(() => { route(); toast('Document posted to stock'); }).catch(err => { toast(err.message); docPost.disabled = false; });
      return true;
    }
    const inventoryAction = e.target.closest('[data-inventory]');
    if (inventoryAction) { if (inventoryAction.dataset.inventory === 'history') inventoryHistory(); else inventoryModal(); return true; }
    if (wbClick(e)) return true;
    const t = e.target; let x;
    if (t.closest('[data-stop]')) return true;
    if ((x = t.closest('[data-al-price]'))) { aluminiumPriceModal(x.dataset.alPrice); return true; }
    if ((x = t.closest('[data-category]'))) { itemCat = x.dataset.category; itemGrp = x.dataset.group || 'All'; itemBrand = 'All'; location.hash = '#/items'; return true; }
    if ((x = t.closest('[data-allgroup]'))) { e.preventDefault(); itemGrp = x.dataset.allgroup; itemCat = 'All'; itemBrand = 'All'; location.hash = '#/items'; return true; }
    if ((x = t.closest('[data-igroup]'))) { itemGrp = x.dataset.igroup; itemCat = 'All'; PAGES.items(); return true; }
    if ((x = t.closest('[data-boardcat]'))) { const [type, cat, brandKey] = x.dataset.boardcat.split('|'); wbCatBrand = brandKey; wbMode = type; wbCat = type === 'Partition' ? 'All' : cat; wbQuery = ''; location.hash = `#/stock/${GT_BOARDS.PAGE_KEY}/${brandKey}`; return true; }
    if ((x = t.closest('[data-adv]'))) { advanceDeal(x.dataset.adv); return true; }
    if ((x = t.closest('[data-rtab]'))) { rTab = x.dataset.rtab; PAGES.returns(); return true; }
    if ((x = t.closest('[data-mark]'))) { const [eid, st] = x.dataset.mark.split('|'); markAttendance(eid, st); return true; }
    if ((x = t.closest('[data-attnav]'))) { const n = Number(x.dataset.attnav); if (!n) attDate = today(); else { const d = pd(attDate); d.setDate(d.getDate() + n); attDate = GT.iso(d); } PAGES.attendance(); return true; }
    if ((x = t.closest('[data-att]'))) { if (GT.can('write', 'attendance')) attendanceModal(x.dataset.att); return true; }
    if ((x = t.closest('[data-run]'))) { payRun = x.dataset.run; PAGES.payroll(); return true; }
    if ((x = t.closest('[data-payact]'))) { payAction(x.dataset.payact); return true; }
    if ((x = t.closest('[data-pl]'))) { plPeriod = x.dataset.pl; PAGES.pnl(); return true; }
    if ((x = t.closest('[data-vatnav]'))) { const [y, m] = vatYm.split('-').map(Number); vatYm = GT.iso(new Date(y, m - 1 + Number(x.dataset.vatnav), 1)).slice(0, 7); PAGES.vat(); return true; }
    if (t.closest('[data-act="run-payroll"]')) { runPayrollModal(); return true; }
    if ((x = t.closest('[data-icat]'))) { itemCat = x.dataset.icat; PAGES.items(); return true; }
    if ((x = t.closest('[data-ibrand]'))) { itemBrand = x.dataset.ibrand; PAGES.items(); return true; }
    if (t.closest('[data-act="import-items"]')) { importItemsModal(); return true; }
    return false;
  }
  function inventoryModal() {
    if (!GT.can('write', 'stock')) return;
    const rows = stockCategoryRows(stockCategoryKey()).filter(r=>['aluminium-materials',GT_BOARDS.PAGE_KEY].includes(stockCategoryKey()) || !siteFilter || (r.warehouseId||'none')===siteFilter);
    if (!rows.length) { toast('Create a stock batch first, with its warehouse and base unit.'); return; }
    const fields = [
      { name: 'stock', label: 'Stock variant / warehouse / batch', type: 'select', required: true, options: [['','Select a batch'], ...rows.map(r => [r.id, `${r.sku || ''} ${r.item} / ${nm('warehouses', r.warehouseId)} / ${r.batch || 'No batch'} / ${GT_INVENTORY.unit(r)}`])] },
      { name: 'kind', label: 'Operation', type: 'select', options: ['Receipt', 'Dispatch', 'Reserve', 'Release', 'Dispatch reserved', 'Count', 'Damage count'] },
      { name: 'quantity', label: 'Quantity (Count = total physically counted; Damage count = total damaged)', type: 'number', min: 0, step: 'any', required: true },
      { name: 'pack', label: 'Quantity entered as', type: 'select', options: [['base', 'Stock base units'], ['pack', 'Purchase packs (configured on the linked item)']] },
      { name: 'reference', label: 'Receipt / invoice / order / count reference', required: true },
      { name: 'reason', label: 'Reason / supplier / customer details', type: 'textarea', required: true },
    ];
    const m = modal('Stock transaction', `<form>${fields.map(f => field(f, '')).join('')}<div class="al-calculation" data-balance aria-live="polite"></div><p data-result role="status"></p><div class="modal-foot"><button type="button" class="ghost" data-close>Cancel</button><button type="submit" class="pill-btn solid">Post stock transaction</button></div></form>`, { wide: true });
    const form = $('form', m), result = $('[data-result]', m), button = $('[type=submit]', m);
    let request = null, posted = false;
    const refresh = () => {
      if(!form.elements.stock.value){$('[data-balance]',m).textContent='Select the exact batch to view its balance.';return;}
      const row = rows.find(r => r.id === form.elements.stock.value), b = GT_INVENTORY.balance(row), item = db.get('items', row.itemId);
      $('[data-balance]', m).textContent = `On hand: ${num(b.qty)} · Reserved: ${num(b.reserved)} · Damaged: ${num(b.damaged)} · Available: ${num(b.available)} ${GT_INVENTORY.unit(row)}${item && item.packSize ? ` · 1 ${item.purchaseUnit || 'pack'} = ${item.packSize} ${item.unit || 'pc'}` : ''}. Receipts change quantity only; review valuation separately. References link your paperwork; posting here does not change its status.`;
    };
    form.addEventListener('change', () => { if (!request) refresh(); }); refresh();
    form.addEventListener('submit', async e => {
      e.preventDefault(); if (posted || button.disabled) return;
      try {
        if (!request) {
          const values = Object.fromEntries(new FormData(form)), row = rows.find(r => r.id === values.stock), item = db.get('items', row.itemId);
          let q = Number(values.quantity);
          if (values.pack === 'pack') {
            if (!item || !item.packSize || (item.unit || 'pc') !== GT_INVENTORY.unit(row)) throw new Error('Link an item with the same base unit and a purchase pack size first.');
            q = q === 0 ? 0 : GT_INVENTORY.quantity(q, item.packSize);
          }
          if (!Number.isFinite(q) || q < 0 || (q === 0 && !['Count', 'Damage count'].includes(values.kind))) throw new Error('Enter a valid quantity.');
          if (!values.reference.trim() || !values.reason.trim()) throw new Error('Reference and reason are required.');
          request = { p_id: GT.uid('mv'), p_stock: values.stock, p_kind: values.kind, p_quantity: q, p_reference: values.reference.trim(), p_reason: values.reason.trim() };
          if(['Count','Damage count'].includes(values.kind)) request.p_previous=row.lastMovement?.id||'';
          form.querySelectorAll('input,select,textarea').forEach(el => { el.disabled = true; });
        }
        button.disabled = true; result.textContent = 'Posting stock transaction…';
        await GT.inventory.post(request); posted = true;
        closeModal(); route(); toast('Stock transaction posted');
      } catch (err) {
        result.textContent = `${err.message}. Retry uses the same transaction ID to prevent duplicate posting. If a balance or quantity needs correcting, close this form and start again.`;
      } finally { button.disabled = false; }
    });
  }
  async function inventoryHistory() {
    const m = modal('Stock movements', '<p data-history role="status">Loading stock history…</p>', { wide: true });
    try {
      const rows = await GT.inventory.history();
      if (!m.isConnected) return;
      const columns = ['Recorded at','Operation','Item','SKU','Warehouse','Batch','Unit','Entered quantity','On-hand change','Before','After','Reserved','Damaged','Reference','Reason','Staff ID'];
      const values = rows.map(r => [r.created_at, r.kind, r.snapshot.item || r.stock_id, r.snapshot.sku||'', nm('warehouses', r.snapshot.warehouseId), r.snapshot.batch || '', GT_INVENTORY.unit(r.snapshot), r.snapshot.lastMovement?.id===r.id?r.snapshot.lastMovement.quantity:'', Number(r.quantity), Number(r.before_qty), Number(r.after_qty), Number(r.reserved_qty), Number(r.damaged_qty), r.reference, r.reason,r.created_by||'']);
      $('[data-history]',m).outerHTML=`<div class="toolbar"><label class="search">${ic('search')}<input type="search" placeholder="Item, batch, warehouse or reference" data-history-search></label><button class="ghost" data-movement-export>Export Excel</button></div><div class="fld-row">${field({type:'date',label:'From',name:'from'})}${field({type:'date',label:'To',name:'to'})}</div><p class="page-sub" data-history-count></p><div class="table-wrap"><table><thead><tr>${columns.map(c=>'<th>'+esc(c)+'</th>').join('')}</tr></thead><tbody></tbody></table></div><div class="modal-foot"><button class="ghost" data-prev>Previous</button><button class="ghost" data-next>Next</button></div>`;
      let page=0, matched=[];
      const dateFmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Lagos'});
      const dates=rows.map(r=>dateFmt.format(new Date(r.created_at)));
      function draw(){
        const q=$('[data-history-search]',m).value.trim().toLowerCase(), start=$('[name=from]',m).value,end=$('[name=to]',m).value;
        matched=values.filter((r,i)=>(!q||r.join(' ').toLowerCase().includes(q))&&(!start||dates[i]>=start)&&(!end||dates[i]<=end));
        const offset=page*50;
        $('tbody',m).innerHTML=matched.slice(offset,offset+50).map(row=>'<tr>'+row.map((v,i)=>'<td data-label="'+columns[i]+'">'+esc(v)+'</td>').join('')+'</tr>').join('');
        $('[data-history-count]',m).textContent=matched.length?`${offset+1}–${Math.min(offset+50,matched.length)} of ${matched.length} movements · date filters use Lagos time`:'No matching movements';
        $('[data-prev]',m).disabled=!page; $('[data-next]',m).disabled=offset+50>=matched.length;
        $('[data-movement-export]',m).disabled=!matched.length;
      }
      m.oninput=()=>{page=0;draw();}; $('[data-prev]',m).onclick=()=>{page--;draw()}; $('[data-next]',m).onclick=()=>{page++;draw()};draw();
      $('[data-movement-export]',m).onclick=()=>GT_EXCEL.download({title:'GORPAT stock movements',sheets:[{name:'Stock movements',headers:columns,rows:matched}]},'GORPAT-stock-movements-'+today());
    } catch (err) { if (m.isConnected) ($('[data-history]', m)||$('[data-history-count]',m)).textContent = `Could not load movements: ${err.message}. Apply supabase/010_inventory_movements.sql if it has not been installed.`; }
  }
  main.addEventListener('change', (e) => {
    if(e.target.matches('[data-site-filter]')){siteFilter=e.target.value;PAGES.stock();return;}
    if (e.target.matches('[data-stock-category]')) location.hash = '#/stock' + (e.target.value === 'all' ? '' : '/' + e.target.value);
    if (e.target.matches('[data-attdate]') && e.target.value) { attDate = e.target.value; PAGES.attendance(); }
  });


  /* ================= EVENTS ================= */
  main.addEventListener('click', (e) => {
    if (moduleClick(e)) return;
    const at = e.target.closest('[data-atab]'); if (at) { location.hash = '#/account/' + at.dataset.atab; return; }
    const go = e.target.closest('[data-go]'); if (go) { location.hash = go.dataset.go; return; }
    const enq = e.target.closest('[data-enq]'); if (enq) return enquiryModal(enq.dataset.enq);
    const ed = e.target.closest('[data-edit]'); if (ed) { const [c, id] = ed.dataset.edit.split(':'); return editRecord(c, id); }
    const md = e.target.closest('[data-mode]'); if (md) { const k = location.hash.includes('quotations') ? 'quotations' : 'invoices'; LIST[k].mode = md.dataset.mode; return docList(k); }
    const fl = e.target.closest('[data-filter]'); if (fl) { const k = location.hash.includes('quotations') ? 'quotations' : 'invoices'; LIST[k].filter = fl.dataset.filter; return docList(k); }
    const ct = e.target.closest('[data-ctab]'); if (ct) { clientTab = ct.dataset.ctab; return PAGES.clients(); }
    const sf = e.target.closest('[data-staff]'); if (sf) return staffForm(sf.dataset.staff);
    const it = e.target.closest('[data-item]'); if (it) return itemModal(Number(it.dataset.item));
    const a = e.target.closest('[data-act]'); if (!a) return;
    const act = a.dataset.act;
    const k = location.hash.includes('quotations') ? 'quotations' : 'invoices';
    if (/^add-/.test(act) && act !== 'add-staff' && FIELDS[act.slice(4)]) return editRecord(act.slice(4));
    switch (act) {
      case 'export-excel': return exportExcel();
      case 'search': return searchModal();
      case 'prev': case 'next': { const L = LIST[k]; const [y, m] = L.ym.split('-').map(Number); const d = L.mode === 'year' ? new Date(y + (act === 'next' ? 1 : -1), m - 1, 1) : new Date(y, m - 1 + (act === 'next' ? 1 : -1), 1); L.ym = GT.iso(d).slice(0, 7); return docList(k); }
      case 'new-invoices': location.hash = '#/invoices/new'; return;
      case 'new-quotations': location.hash = '#/quotations/new'; return;
      case 'add-clients': case 'add-vendors': case 'add-procurement': case 'add-expenses': case 'add-payments': return editRecord(act.slice(4));
      case 'pay': return paymentForm({});
      case 'exp': return editRecord('expenses');
      case 'add-staff': e.preventDefault(); return staffForm();
      case 'me': location.hash = '#/account'; return;
      case 'load-demo': case 'clear-data': {
        const clear = act === 'clear-data';
        if (!confirm(clear ? 'Delete ALL clients, invoices, quotations, payments and other records? The item catalogue, admin accounts and settings are kept. This cannot be undone.' : 'Replace all records with the demo data? Everything currently entered will be removed.')) return;
        (clear ? GT.clearAll() : GT.loadDemo()).then(() => GT.load()).then(() => { toast(clear ? 'All records deleted' : 'Demo data loaded'); route(); }).catch((err) => toast(err.message));
        return;
      }
      // editor
      case 'save': return saveDoc();
      case 'preview': return previewDoc();
      case 'item': return itemModal();
      case 'client': return clientPicker((id) => { ED.doc.clientId = id; dirty(); });
      case 'req-client': return clientForm({ name: ED.doc.request.name, company: ED.doc.request.name, email: ED.doc.request.email, phone: ED.doc.request.phone, address: ED.doc.request.city }, (c) => { ED.doc.clientId = c.id; dirty(); });
      case 'number': return formModal('Document number', [{ name: 'number', label: 'Number', required: true }], ED.doc, (d) => { ED.doc.number = d.number.trim(); dirty(); });
      case 'details': {
        const isInv = ED.kind === 'invoices';
        return formModal('Details', [
          { name: 'number', label: 'Number', required: true, half: true }, { name: 'date', label: 'Issue date', type: 'date', half: true },
          { name: 'terms', label: isInv ? 'Payment terms' : 'Validity', type: 'select', options: isInv ? ['Due on receipt', 'Net 7', 'Net 14', 'Net 30', 'Net 60'] : ['Valid 7 days', 'Valid 14 days', 'Valid 30 days', 'Valid 60 days'], half: true },
          { name: 'status', label: 'Status', type: 'select', options: isInv ? [['Draft', 'Draft'], ['Sent', 'Sent / issued']] : ['Request', 'Draft', 'Sent', 'Accepted', 'Declined'], half: true },
        ], ED.doc, (d) => { Object.assign(ED.doc, d); dirty(); });
      }
      case 'discount': {
        const m = formModal('Discount', [{ name: 'type', label: 'Type', type: 'select', options: [['percent', 'Percentage (%)'], ['amount', 'Fixed amount']] }, { name: 'value', label: 'Value', type: 'number', min: 0, step: 'any' }], ED.doc.discount, (d) => { ED.doc.discount = d; dirty(); });
        return m;
      }
      case 'tax': if (!ED.doc.taxOn) { ED.doc.taxOn = true; return dirty(); }
        return formModal('VAT', [{ name: 'taxOn', label: 'Apply VAT', type: 'select', options: [['1', 'Yes'], ['', 'No']] }, { name: 'taxRate', label: 'Rate %', type: 'number', step: 'any', min: 0 }], { taxOn: ED.doc.taxOn ? '1' : '', taxRate: ED.doc.taxRate }, (d) => { ED.doc.taxOn = !!d.taxOn; ED.doc.taxRate = d.taxRate; dirty(); });
      case 'record-pay': return paymentForm({ invoiceId: ED.doc.id }, () => editor(ED.kind, ED.doc.id));
      case 'mark-sent': ED.doc.status = 'Sent'; ED.dirty = true; return saveDoc();
      case 'duplicate': { const c = clone(ED.doc); delete c.id; delete c.request; delete c.source; delete c.salesOrderId; c.number = db.nextNumber(ED.kind); c.date = today(); c.status = ED.kind === 'invoices' ? 'Draft' : 'Draft'; ED = null; const rec = db.insert(k, c); toast('Duplicated as ' + rec.number); location.hash = `#/${k}/${rec.id}`; return; }
      case 'convert': {
        if (ED.dirty && !saveDoc()) return;
        const q = ED.doc; const inv = clone(q); delete inv.id; delete inv.request; delete inv.source;
        if (!inv.clientId) { toast('Add a client before converting'); return; }
        inv.number = db.nextNumber('invoices'); inv.date = today(); inv.terms = 'Due on receipt'; inv.status = 'Draft';
        db.update('quotations', q.id, { status: 'Accepted' });
        const rec = db.insert('invoices', inv); ED = null; toast('Invoice ' + rec.number + ' created'); location.hash = '#/invoices/' + rec.id; return;
      }
      case 'delete': if (confirm(`Delete ${ED.doc.number}? This cannot be undone.`)) { db.remove(ED.kind, ED.doc.id); const kk = ED.kind; ED = null; toast('Deleted'); location.hash = '#/' + kk; } return;
    }
  });
  main.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[data-go]')) location.hash = e.target.dataset.go; });
  main.addEventListener('input', (e) => {
    if (e.target.matches('[data-notes]')) { ED.doc.notes = e.target.value; if (!ED.dirty) { ED.dirty = true; const b = $('[data-act=save]'); if (b) b.disabled = false; } }
    if (e.target.matches('[data-tblq]')) { TBL[e.target.dataset.tblq] = e.target.value; route(); }
  });
  document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 's' && ED) { e.preventDefault(); saveDoc(); } });

  /* ================= SYNC + SIGN-IN ================= */
  let booted = false;
  window.addEventListener('gt:error', async (e) => {
    toast(e.detail && e.detail.message ? e.detail.message : 'Could not save. Reloading.');
    if (e.detail && e.detail.status === 401) return;
    try { await GT.load(); ED = null; route(); } catch (err) { /* offline */ }
  });
  window.addEventListener('gt:changed', () => {
    if (ED && ED.saved && !ED.dirty) { const fresh = db.get(ED.kind, ED.doc.id); if (fresh) { ED.doc = clone(fresh); editor(ED.kind, fresh.id); } }
    else if (!ED) route();
  });
  window.addEventListener('gt:signedout', () => { if (booted) authScreen('login', 'Your session ended. Please sign in again.'); });
  // pick up changes made by other staff when you come back to the tab
  window.addEventListener('focus', async () => {
    if (!booted || !modalEl.hidden || (ED && ED.dirty) || db.pending) return;
    try { await GT.load(); if (ED && ED.saved) ED = null; route(); } catch (e) { /* ignore */ }
  });

  // Animated brand backdrop for sign-in screens. If GT_CONFIG.signinVideo is set
  // (e.g. a Higgsfield clip in assets/video/), it plays underneath the light effects.
  function authBg() {
    const v = (window.GT_CONFIG && window.GT_CONFIG.signinVideo) || '';
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const src = v && (/^(https?:)?\//.test(v) ? v : '../' + v);
    return `<div class="auth-bg" aria-hidden="true">
      ${src ? `<video class="auth-video" src="${esc(src)}" muted loop playsinline preload="metadata" ${calm ? '' : 'autoplay'}></video>` : ''}
      <div class="ab-glow g1"></div><div class="ab-glow g2"></div><div class="ab-glow g3"></div>
      <div class="ab-grid"></div>
      <img class="ab-mark" src="../assets/mark.svg" alt="">
      <span class="ab-route r1"></span><span class="ab-route r2"></span><span class="ab-route r3"></span><span class="ab-route r4"></span>
      <div class="ab-grain"></div><div class="ab-vignette"></div>
    </div>`;
  }
  const AUTH = {
    setup: { title: 'Set up your admin', sub: 'Create the head admin account. This is a one-time step: the head admin approves every other admin.', fields: ['name', 'email', 'password'], btn: 'Create Owner account' },
    login: { title: 'Staff sign-in', sub: 'Sign in to manage clients, procurement and invoices.', fields: ['email', 'password'], btn: 'Sign in' },
    signup: { title: 'Request admin access', sub: 'After you confirm your email, the head admin reviews your request and decides which sections you can use.', fields: ['name', 'email', 'password'], btn: 'Request access' },
    reset: { title: 'Reset your password', sub: "Enter your email and we'll send you a link to choose a new password.", fields: ['email'], btn: 'Send reset link' },
    newpass: { title: 'Choose a new password', sub: 'Enter a new password for your account.', fields: ['password'], btn: 'Save password' },
  };
  function authScreen(mode, note = '', noteKind = '') {
    booted = false;
    document.body.classList.remove('booting');
    document.body.classList.add('auth-mode');
    const A = AUTH[mode];
    const F = {
      name: field({ name: 'name', label: 'Your name', required: true }),
      email: field({ name: 'email', label: 'Email', type: 'email', required: true }),
      password: field({ name: 'password', label: mode === 'login' ? 'Password' : 'Password (at least 8 characters)', type: 'password', required: true }),
    };
    const links = {
      login: '<a href="#" data-auth="reset">Forgot password?</a><a href="#" data-auth="signup">Request admin access</a>',
      signup: '<a href="#" data-auth="login">Already have an account? Sign in</a>',
      reset: '<a href="#" data-auth="login">Back to sign-in</a>',
    }[mode] || '';
    main.innerHTML = `<div class="auth">${authBg()}<form class="auth-card" novalidate>
      <img src="../assets/logo-black.svg" alt="Gorpat Trading Limited">
      <h1>${A.title}</h1>
      <p class="auth-sub">${A.sub}</p>
      ${note ? `<p class="auth-note ${noteKind}">${esc(note)}</p>` : ''}
      ${A.fields.map((f) => F[f]).join('')}
      <p class="auth-err" role="alert"></p>
      <button class="pill-btn solid auth-btn" type="submit">${A.btn}</button>
      ${links ? `<div class="auth-links">${links}</div>` : ''}
      <a class="auth-back" href="../">← Back to website</a>
    </form></div>`;
    const form = $('.auth-card');
    const em = $('[name=email]', form); if (em) em.setAttribute('autocomplete', 'username');
    const pw = $('[name=password]', form); if (pw) pw.setAttribute('autocomplete', mode === 'login' ? 'current-password' : 'new-password');
    setTimeout(() => { const i = form.querySelector('input'); if (i) i.focus(); }, 30);
    form.addEventListener('click', (e) => { const a = e.target.closest('[data-auth]'); if (a) { e.preventDefault(); authScreen(a.dataset.auth); } });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      const err = $('.auth-err', form); const btn = $('.auth-btn', form);
      if ((mode === 'setup' || mode === 'signup' || mode === 'newpass') && String(d.password || '').length < 8) { err.textContent = 'Password must be at least 8 characters'; return; }
      btn.disabled = true; err.textContent = '';
      try {
        if (mode === 'login') { await GT.auth.signIn(d.email.trim(), d.password); return await start(); }
        if (mode === 'setup' || mode === 'signup') {
          const r = await GT.auth.signUp(d.name.trim(), d.email.trim(), d.password);
          if (!r.confirm) return await start();
          return authScreen('login', `We've sent a confirmation link to ${d.email.trim()}. Open it, then sign in here.`, 'ok');
        }
        if (mode === 'reset') { await GT.auth.sendReset(d.email.trim()); return authScreen('login', 'If that email has an account, a reset link is on its way.', 'ok'); }
        if (mode === 'newpass') { await GT.auth.setPassword(d.password); toast('Password updated'); return await start(); }
      } catch (ex) { err.textContent = ex.message; btn.disabled = false; }
    });
  }
  function waitingScreen(me) {
    booted = false;
    document.body.classList.remove('booting');
    document.body.classList.add('auth-mode');
    const disabled = me.role === 'Disabled';
    main.innerHTML = `<div class="auth">${authBg()}<div class="auth-card">
      <img src="../assets/logo-black.svg" alt="Gorpat Trading Limited">
      <h1>${disabled ? 'Account disabled' : 'Waiting for approval'}</h1>
      <p class="auth-sub">${disabled ? 'This account no longer has access. Contact the head admin if you think this is a mistake.' : `You're signed in as <b>${esc(me.email)}</b>. The head admin needs to approve your account and choose what you can access. Once they have, press Check again.`}</p>
      <button class="pill-btn solid auth-btn" data-w="again">Check again</button>
      <div class="auth-links"><a href="#" data-w="out">Sign out</a></div>
    </div></div>`;
    main.querySelector('.auth-card').addEventListener('click', async (e) => {
      const w = e.target.closest('[data-w]'); if (!w) return; e.preventDefault();
      if (w.dataset.w === 'out') { await GT.auth.signOut(); return authScreen('login'); }
      start().catch((ex) => toast(ex.message));
    });
  }

  async function start() {
    const c = await GT.load();
    if (!['Owner', 'Staff', 'Procurement', 'Finance'].includes(c.user.role)) return waitingScreen(c.user);
    document.body.classList.remove('auth-mode', 'booting');
    booted = true;
    if (!location.hash || location.hash === '#') history.replaceState(null, '', '#/overview');
    route();
  }

  (async function boot() {
    try {
      const back = GT.auth.consumeRedirect();
      if (back && back.error) return authScreen('login', back.error);
      if (back && back.type === 'recovery') { await GT.auth.whoami(); return authScreen('newpass'); }
      if (back) { await GT.auth.whoami(); return await start(); }
      if (GT.auth.signedIn) {
        try { return await start(); } catch (e) { if (e.status !== 401) throw e; await GT.auth.signOut(); }
      }
      if (await GT.auth.needsSetup()) return authScreen('setup');
      authScreen('login');
    } catch (e) {
      document.body.classList.remove('booting'); document.body.classList.add('auth-mode');
      main.innerHTML = `<div class="auth">${authBg()}<div class="auth-card"><h1>Can't reach the database</h1><p class="auth-sub">${esc(e.message)}. Check your internet connection and reload this page. If this is a new install, make sure <code>supabase/schema.sql</code> has been run in the Supabase SQL Editor.</p></div></div>`;
    }
  })();
})();
