/* One customer order contains stable item lines; old single-item orders remain readable. */
(function (root) {
  const units = ['pc', 'length', 'sheet', 'kg', 'ton', 'bundle', 'set', 'box', 'roll', 'm', 'm2'];
  function lines(order = {}) {
    return Array.isArray(order.items) && order.items.length ? order.items.map(line => ({ ...line }))
      : order.item || order.itemId ? [{ id: 'legacy', itemId: order.itemId || '', desc: order.item || '', qty: Number(order.qty) || 0, unit: order.unit || 'pc', rate: Number(order.rate) || 0 }] : [];
  }
  const total = order => lines(order).reduce((s, line) => s + Number(line.qty) * Number(line.rate), 0);
  function validate(input, catalogue = []) {
    if (!input.length || input.length > 100) throw new Error('A sale must contain between 1 and 100 items.');
    const ids = new Set();
    return input.map((line, index) => {
      const qty = Number(line.qty), rate = Number(line.rate), desc = String(line.desc || '').trim();
      if (!line.id || ids.has(line.id)) throw new Error('Each sale item needs a unique line reference.');
      ids.add(line.id);
      if (!desc || !Number.isFinite(qty) || qty <= 0 || !Number.isFinite(rate) || rate < 0 || !Number.isFinite(qty * rate) || !units.includes(line.unit)) throw new Error(`Check item ${index + 1}: description, positive quantity, unit and non-negative price are required.`);
      if (['pc','length','sheet','bundle','set','box','roll'].includes(line.unit) && !Number.isInteger(qty)) throw new Error(`Item ${index + 1}: this unit requires a whole quantity.`);
      const item = catalogue.find(i => i.id === line.itemId);
      if (line.itemId && (!item || (item.unit || 'pc') !== line.unit)) throw new Error(`Item ${index + 1}: the unit must match the catalogue variant.`);
      return { id: line.id, itemId: line.itemId || '', desc, qty, unit: line.unit, rate };
    });
  }
  function quantities(order) {
    const grouped = {};
    lines(order).forEach(line => { grouped[line.unit || 'pc'] = (grouped[line.unit || 'pc'] || 0) + Number(line.qty); });
    return Object.entries(grouped).map(([unit, qty]) => `${qty.toLocaleString('en-NG')} ${unit}`).join(' / ');
  }
  const api = { lines, total, validate, quantities, units };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GT_SALES = api;
})(typeof window === 'object' ? window : globalThis);
