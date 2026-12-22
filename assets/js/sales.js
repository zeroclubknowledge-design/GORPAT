/* One customer order contains stable item lines; old single-item orders remain readable. */
(function (root) {
  const units = ['pc', 'length', 'sheet', 'kg', 'ton', 'bundle', 'set', 'box', 'roll', 'm', 'm2'];
  function lines(order = {}) {
    return Array.isArray(order.items) && order.items.length ? order.items.map(line => ({ ...line }))
      : order.item || order.itemId ? [{ id: 'legacy', itemId: order.itemId || '', desc: order.item || '', qty: Number(order.qty) || 0, unit: order.unit || 'pc', rate: Number(order.rate) || 0 }] : [];
  }
  const positive = value => value !== '' && value != null && Number.isFinite(Number(value)) && Number(value) > 0 ? Number(value) : null;
  /* Purchase lines are priced by weight: tons x price per ton. `rate` is then only the cost per stock unit that
   * receiving needs. Lines without tonnage (sales, older purchases) are quantity x rate. */
  const byWeight = line => positive(line.tons) != null && positive(line.pricePerTon) != null;
  const amount = line => byWeight(line) ? Number(line.tons) * Number(line.pricePerTon) : Number(line.qty) * Number(line.rate);
  const total = order => lines(order).reduce((s, line) => s + amount(line), 0);
  // tons in one stock unit, or null when the weight is unknown
  function tonsPerUnit(unit, item) {
    if (unit === 'ton') return 1;
    if (unit === 'kg') return 0.001;
    if (!item || (item.unit || 'pc') !== unit) return null;
    return positive(item.weight) ? Number(item.weight) / 1000 : positive(item.pcsPerTon) ? 1 / Number(item.pcsPerTon) : null;
  }
  // tonnage of an order; `missing` counts the lines whose weight is unknown
  function tonnage(order, catalogue = []) {
    return lines(order).reduce((out, line) => {
      const each = tonsPerUnit(line.unit || 'pc', catalogue.find(i => i.id === line.itemId));
      const tons = positive(line.tons) ?? (each ? Number(line.qty) * each : null);
      if (tons == null) out.missing++; else out.tons += tons;
      return out;
    }, { tons: 0, missing: 0 });
  }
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
      const out = { id: line.id, itemId: line.itemId || '', desc, qty, unit: line.unit, rate };
      if (positive(line.pricePerTon) != null && positive(line.tons) == null) throw new Error(`Item ${index + 1}: enter the tons for this price per ton.`);
      if (positive(line.tons) != null) out.tons = Number(line.tons);
      if (byWeight(line)) { out.pricePerTon = Number(line.pricePerTon); out.rate = amount(line) / qty; }
      return out;
    });
  }
  function quantities(order) {
    const grouped = {};
    lines(order).forEach(line => { grouped[line.unit || 'pc'] = (grouped[line.unit || 'pc'] || 0) + Number(line.qty); });
    return Object.entries(grouped).map(([unit, qty]) => `${qty.toLocaleString('en-NG')} ${unit}`).join(' / ');
  }
  const api = { lines, total, amount, tonsPerUnit, tonnage, validate, quantities, units };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GT_SALES = api;
})(typeof window === 'object' ? window : globalThis);
