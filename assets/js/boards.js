/* Cladding / partition boards: cladding and partitioning board inventory.
 * Business rules and stock-value calculations, shared by the admin page and the tests
 * (the same rules are enforced in the database by supabase/013_tinong_board_categories.sql).
 *
 * Records live in the "stock" collection with category = CATEGORY and:
 *   brand          'Tinong' | 'Rong Tai' | 'Ella'
 *   boardType      'Cladding' | 'Partition'      (Ella: Cladding only)
 *   boardCategory  a category for that brand and type (Partition: Normal colours only)
 *   finish         colour / finish
 *   qty            whole number of board sheets, zero or more
 *   unitCost       unit price per sheet (₦): ONE price per brand + type + category, set on the
 *                  category card and copied to every colour in it; new colours inherit it
 * Stock value is always qty × unitCost, never typed in. */
(function (root) {
  const CATEGORY = 'Cladding / partition boards';
  const PAGE_KEY = 'cladding-partition-boards';
  const LOCAL_CLADDING = ['Normal colours', 'Mirror colours', 'Special finishes'];
  // 'Special finishes' was Tinong's group for brushed and formica before they became their own categories:
  // still valid for stock saved under it, but only shown while some is left (see shownCategories)
  const TINONG_CLADDING = ['Normal colours', 'Mirror colours', 'Brushed colours', 'Formica colours', 'Special finishes'];
  const PARTITION = ['Normal colours'];
  const BRANDS = [
    { key: 'tinong', name: 'Tinong', origin: 'Local', types: ['Cladding', 'Partition'], cladding: TINONG_CLADDING, retired: 'Special finishes', partition: PARTITION },
    { key: 'rong-tai', name: 'Rong Tai', origin: 'Local', types: ['Cladding', 'Partition'], cladding: LOCAL_CLADDING, partition: PARTITION },
    { key: 'ella', name: 'Ella', origin: 'Foreign', types: ['Cladding'], cladding: ['Normal colours', 'Brushed colours', 'Formica colours', 'Mirror colours', 'Exclusive colours'], partition: [] },
  ];
  // shown name of a category; the database keeps the original name for Ella's special colours
  const LABELS = { 'Exclusive colours': 'Special colours' };
  const label = (cat) => LABELS[cat] || cat;
  // Only the examples the client gave; used as typing suggestions, never as records.
  const EXAMPLES = {
    'Normal colours': ['Blue', 'White', 'Pink', 'Brown'],
    'Mirror colours': ['Mirror Gold', 'Mirror Silver'],
    'Special finishes': ['Brushed Silver', 'Brushed Gold', 'Formica (wooden colours)'],
  };

  const brand = (nameOrKey) => BRANDS.find((b) => b.name === nameOrKey || b.key === nameOrKey) || null;
  const categoriesFor = (b, type) => (!b ? [] : type === 'Partition' ? b.partition : b.cladding);
  // categories offered on screen: a retired one stays only while `records` still use it
  const shownCategories = (b, type, records = []) => categoriesFor(b, type).filter((c) => !b || c !== b.retired || records.some((r) => sameGroup(r, b.name, type, c)));
  const isBoard = (r) => !!r && r.category === CATEGORY;
  // stock saved in this category before the board page existed: no brand / board type yet
  const isLegacy = (r) => isBoard(r) && !r.boardType;
  const num = (v) => (v === '' || v == null ? NaN : Number(v));
  const value = (r) => (Number(r.qty) || 0) * (Number(r.unitCost) || 0);
  const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  const sameGroup = (r, b, type, cat) => isBoard(r) && !isLegacy(r) && r.brand === b && r.boardType === type && r.boardCategory === cat;

  /* The shared unit price of a brand + type + category, taken from its colours.
   * price: the common price (or the most recent one when older rows disagree); null if no colours yet. */
  function categoryPrice(records, brandName, type, cat, exceptId) {
    const rows = records.filter((r) => sameGroup(r, brandName, type, cat) && r.id !== exceptId);
    if (!rows.length) return { price: null, mixed: false, count: 0 };
    const prices = [...new Set(rows.map((r) => Number(r.unitCost) || 0))];
    const latest = rows.slice().sort((a, b) => String(b.updatedAt || b.received || '').localeCompare(String(a.updatedAt || a.received || '')))[0];
    return { price: prices.length === 1 ? prices[0] : Number(latest.unitCost) || 0, mixed: prices.length > 1, count: rows.length };
  }

  /* Validate and normalise a colour record before saving. `others` = the other board records.
   * The unit price is never typed per colour: it is inherited from the category (0 until the
   * category's price is set on its card). Throws on error. */
  function validate(input, others = []) {
    const b = brand(input.brand);
    if (!b) throw new Error('Choose a brand: Tinong, Rong Tai or Ella.');
    const type = input.boardType;
    if (!['Cladding', 'Partition'].includes(type)) throw new Error('Choose an inventory type.');
    if (!b.types.includes(type)) throw new Error(`${b.name} (foreign) boards have no partition inventory.`);
    const cats = categoriesFor(b, type);
    const category = type === 'Partition' && !input.boardCategory ? cats[0] : input.boardCategory;
    if (!cats.includes(category)) throw new Error(type === 'Partition' ? 'Partition boards are Normal colours only.' : `Choose a ${b.name} cladding category.`);
    const qty = num(input.qty);
    if (!Number.isFinite(qty) || qty < 0 || !Number.isInteger(qty)) throw new Error('Quantity must be a whole number of board sheets, zero or more.');
    const finish = norm(input.finish);
    if (!finish) throw new Error('Enter the colour or finish.');
    if (finish.length > 80) throw new Error('Colour / finish is too long.');
    const peers = others.filter((o) => o.id !== input.id);
    if (peers.some((o) => sameGroup(o, b.name, type, category) && (o.warehouseId || '') === (input.warehouseId || '') && norm(o.finish).toLowerCase() === finish.toLowerCase()))
      throw new Error(`${b.name} ${type.toLowerCase()} ${label(category).toLowerCase()} already lists “${finish}”. Edit that row instead.`);
    const inherited = categoryPrice(peers, b.name, type, category).price;
    const price = inherited != null ? inherited : Number.isFinite(num(input.unitCost)) ? num(input.unitCost) : 0;
    if (!(price >= 0)) throw new Error('Unit price must be a number, zero or more.');
    return {
      category: CATEGORY, brand: b.name, boardType: type, boardCategory: category, finish, qty, unitCost: price,
      item: `${b.name} ${type} — ${finish}`, sku: '',
    };
  }

  /* Patches that set one unit price for every colour in a brand + type + category. */
  function priceUpdates(records, brandName, type, cat, price) {
    const p = num(price);
    if (!Number.isFinite(p) || p < 0) throw new Error('Unit price must be a number, zero or more.');
    return records.filter((r) => sameGroup(r, brandName, type, cat)).map((r) => ({ id: r.id, patch: { unitCost: p } }));
  }

  /* Totals derived from the records — nothing is entered by hand. */
  function summarize(records) {
    const rows = records.filter((r) => isBoard(r) && !isLegacy(r));
    const out = { sheets: 0, value: 0, claddingValue: 0, partitionValue: 0, claddingQty: 0, partitionQty: 0, brands: {} };
    const group = (list, cat) => { const g = list.filter((r) => r.boardCategory === cat); return { qty: g.reduce((s, r) => s + (Number(r.qty) || 0), 0), value: g.reduce((s, r) => s + value(r), 0), count: g.length }; };
    for (const b of BRANDS) {
      const mine = rows.filter((r) => r.brand === b.name);
      const clad = mine.filter((r) => r.boardType === 'Cladding'), part = mine.filter((r) => r.boardType === 'Partition');
      const categories = {}, partCategories = {};
      for (const c of b.cladding) categories[c] = { ...group(clad, c), ...categoryPrice(rows, b.name, 'Cladding', c) };
      for (const c of b.partition) partCategories[c] = { ...group(part, c), ...categoryPrice(rows, b.name, 'Partition', c) };
      const s = {
        name: b.name, key: b.key, origin: b.origin, hasPartition: b.types.includes('Partition'), categories, partCategories,
        claddingQty: clad.reduce((t, r) => t + (Number(r.qty) || 0), 0), claddingValue: clad.reduce((t, r) => t + value(r), 0),
        partitionQty: part.reduce((t, r) => t + (Number(r.qty) || 0), 0), partitionValue: part.reduce((t, r) => t + value(r), 0),
        partitionPrice: b.partition.length ? categoryPrice(rows, b.name, 'Partition', b.partition[0]).price : null, records: mine.length,
      };
      s.total = s.claddingValue + s.partitionValue;
      s.sheets = s.claddingQty + s.partitionQty;
      out.brands[b.key] = s;
      out.sheets += s.sheets; out.value += s.total;
      out.claddingValue += s.claddingValue; out.partitionValue += s.partitionValue;
      out.claddingQty += s.claddingQty; out.partitionQty += s.partitionQty;
    }
    return out;
  }

  const api = { CATEGORY, PAGE_KEY, BRANDS, EXAMPLES, PARTITION, label, brand, categoriesFor, shownCategories, isBoard, isLegacy, value, categoryPrice, validate, priceUpdates, summarize };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GT_BOARDS = api;
})(typeof window !== 'undefined' ? window : globalThis);
