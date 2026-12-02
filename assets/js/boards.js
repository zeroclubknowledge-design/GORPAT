/* Cladding / partition boards: cladding and partitioning board inventory.
 * Business rules and stock-value calculations, shared by the admin page and the tests
 * (the same rules are enforced in the database by supabase/006_cladding_partition_boards.sql).
 *
 * Records live in the "stock" collection with category = CATEGORY and:
 *   brand          'Tinong' | 'Rong Tai' | 'Ella'
 *   boardType      'Cladding' | 'Partition'      (Ella: Cladding only)
 *   boardCategory  a cladding category for the brand, or 'Partition'
 *   finish         colour / finish (cladding; empty for partition)
 *   qty            whole number of board sheets, zero or more
 *   unitCost       unit price per sheet (₦), zero or more
 * Stock value is always qty × unitCost, never typed in. */
(function (root) {
  const CATEGORY = 'Cladding / partition boards';
  const PAGE_KEY = 'cladding-partition-boards';
  const LOCAL_CLADDING = ['Normal colours', 'Mirror colours', 'Special finishes'];
  const BRANDS = [
    { key: 'tinong', name: 'Tinong', origin: 'Local', types: ['Cladding', 'Partition'], cladding: LOCAL_CLADDING },
    { key: 'rong-tai', name: 'Rong Tai', origin: 'Local', types: ['Cladding', 'Partition'], cladding: LOCAL_CLADDING },
    { key: 'ella', name: 'Ella', origin: 'Foreign', types: ['Cladding'], cladding: ['Normal colours', 'Brushed colours', 'Formica colours', 'Mirror colours', 'Exclusive colours'] },
  ];
  // Only the examples the client gave; used as typing suggestions, never as records.
  const EXAMPLES = {
    'Normal colours': ['Blue', 'White', 'Pink', 'Brown'],
    'Mirror colours': ['Mirror Gold', 'Mirror Silver'],
    'Special finishes': ['Brushed Silver', 'Brushed Gold', 'Formica (wooden colours)'],
  };

  const brand = (nameOrKey) => BRANDS.find((b) => b.name === nameOrKey || b.key === nameOrKey) || null;
  const isBoard = (r) => !!r && r.category === CATEGORY;
  // stock saved in this category before the board page existed: no brand / board type yet
  const isLegacy = (r) => isBoard(r) && !r.boardType;
  const num = (v) => (v === '' || v == null ? NaN : Number(v));
  const value = (r) => (Number(r.qty) || 0) * (Number(r.unitCost) || 0);
  const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();

  /* Validate and normalise a record before saving. `others` = the other board records
   * (used for the one-partition-per-brand and no-duplicate-finish rules). Throws on error. */
  function validate(input, others = []) {
    const b = brand(input.brand);
    if (!b) throw new Error('Choose a brand: Tinong, Rong Tai or Ella.');
    const type = input.boardType;
    if (!['Cladding', 'Partition'].includes(type)) throw new Error('Choose an inventory type.');
    if (!b.types.includes(type)) throw new Error(`${b.name} (foreign) boards have no partition inventory.`);
    const qty = num(input.qty), price = num(input.unitCost);
    if (!Number.isFinite(qty) || qty < 0 || !Number.isInteger(qty)) throw new Error('Quantity must be a whole number of board sheets, zero or more.');
    if (!Number.isFinite(price) || price < 0) throw new Error('Unit price must be a number, zero or more.');
    let category = 'Partition', finish = '';
    if (type === 'Cladding') {
      category = input.boardCategory;
      if (!b.cladding.includes(category)) throw new Error(`Choose a ${b.name} cladding category.`);
      finish = norm(input.finish);
      if (!finish) throw new Error('Enter the colour or finish.');
      if (finish.length > 80) throw new Error('Colour / finish is too long.');
    }
    const peers = others.filter((o) => isBoard(o) && o.id !== input.id && o.brand === b.name);
    if (type === 'Partition' && peers.some((o) => o.boardType === 'Partition'))
      throw new Error(`${b.name} already has a partition stock record. Edit it in the Partition section instead.`);
    if (type === 'Cladding' && peers.some((o) => o.boardType === 'Cladding' && o.boardCategory === category && norm(o.finish).toLowerCase() === finish.toLowerCase()))
      throw new Error(`${b.name} ${category.toLowerCase()} already lists “${finish}”. Edit that row instead.`);
    return {
      category: CATEGORY, brand: b.name, boardType: type, boardCategory: category, finish, qty, unitCost: price,
      item: `${b.name} ${type}${finish ? ' — ' + finish : ' boards'}`, sku: '',
    };
  }

  /* Totals derived from the records — nothing is entered by hand. */
  function summarize(records) {
    const rows = records.filter((r) => isBoard(r) && !isLegacy(r));
    const out = { sheets: 0, value: 0, claddingValue: 0, partitionValue: 0, claddingQty: 0, partitionQty: 0, brands: {} };
    for (const b of BRANDS) {
      const mine = rows.filter((r) => r.brand === b.name);
      const clad = mine.filter((r) => r.boardType === 'Cladding'), part = mine.filter((r) => r.boardType === 'Partition');
      const categories = {};
      for (const c of b.cladding) {
        const inCat = clad.filter((r) => r.boardCategory === c);
        categories[c] = { qty: inCat.reduce((s, r) => s + (Number(r.qty) || 0), 0), value: inCat.reduce((s, r) => s + value(r), 0), count: inCat.length };
      }
      const partition = part[0] || null;
      const s = {
        name: b.name, key: b.key, origin: b.origin, hasPartition: b.types.includes('Partition'), categories,
        claddingQty: clad.reduce((t, r) => t + (Number(r.qty) || 0), 0), claddingValue: clad.reduce((t, r) => t + value(r), 0),
        partitionQty: part.reduce((t, r) => t + (Number(r.qty) || 0), 0), partitionValue: part.reduce((t, r) => t + value(r), 0),
        partitionPrice: partition ? Number(partition.unitCost) || 0 : null, partition, records: mine.length,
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

  const api = { CATEGORY, PAGE_KEY, BRANDS, EXAMPLES, brand, isBoard, isLegacy, value, validate, summarize };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GT_BOARDS = api;
})(typeof window !== 'undefined' ? window : globalThis);
