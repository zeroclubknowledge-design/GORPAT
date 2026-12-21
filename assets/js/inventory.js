/* Shared inventory calculations. Quantities always use the stock row's base unit. */
(function (root) {
  'use strict';
  const unit = row => row.unit || (row.category === 'Cladding / partition boards' ? 'sheet' : 'pc');
  const lagosDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Africa/Lagos' });
  function expired(row) { return !!row.expiry && row.expiry < lagosDate.format(new Date()); }
  function warehouse(rows, site) {
    const totals = new Map();
    for (const r of rows.filter(r=>r.warehouseId===site.id && Number(r.qty)>0)) totals.set(unit(r), (totals.get(unit(r)) || 0) + Number(r.qty));
    const capacityUnit = String(site.unit || '').trim().toLowerCase();
    const compatible = [...totals.keys()].every(u=>u===capacityUnit);
    return { totals: [...totals], percent: compatible && Number(site.capacity)>0 ? Math.round((totals.get(capacityUnit)||0)*100/site.capacity) : null };
  }
  function balance(row) {
    const qty = Number(row.qty) || 0, reserved = Number(row.reservedQty) || 0, damaged = Number(row.damagedQty) || 0;
    return { qty, reserved, damaged, available: expired(row) ? 0 : Math.max(0, Number((qty - reserved - damaged).toFixed(9))) };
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
  const api = { balance, itemBalance, quantity, unit, warehouse, expired };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GT_INVENTORY = api;
})(typeof window === 'object' ? window : globalThis);
