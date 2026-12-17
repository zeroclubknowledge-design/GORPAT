/* Shared inventory calculations. Quantities always use the stock row's base unit. */
(function (root) {
  'use strict';
  const unit = row => row.unit || (row.category === 'Cladding / partition boards' ? 'sheet' : 'pc');
  function balance(row) {
    const qty = Number(row.qty) || 0, reserved = Number(row.reservedQty) || 0, damaged = Number(row.damagedQty) || 0;
    return { qty, reserved, damaged, available: Math.max(0, qty - reserved - damaged) };
  }
  function itemBalance(item, stock) {
    const rows = stock.filter(r => r.itemId === item.id);
    const units = [...new Set(rows.map(unit))];
    if (units.some(u => u !== (item.unit || 'pc'))) return { linked: rows.length, incompatible: true };
    const result = rows.reduce((s, r) => { const b = balance(r); for (const k of ['qty', 'reserved', 'damaged', 'available']) s[k] += b[k]; return s; }, { qty: 0, reserved: 0, damaged: 0, available: 0 });
    return { ...result, linked: rows.length, low: result.available <= (Number(item.reorderLevel) || 0) };
  }
  function quantity(input, factor = 1) {
    const q = Number(input), f = Number(factor);
    if (!Number.isFinite(q) || q <= 0 || !Number.isFinite(f) || f <= 0) throw new Error('Enter a positive quantity and pack conversion.');
    return Math.round(q * f * 1e6) / 1e6;
  }
  const api = { balance, itemBalance, quantity, unit };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GT_INVENTORY = api;
})(typeof window === 'object' ? window : globalThis);
