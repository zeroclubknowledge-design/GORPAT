/* Aluminium stock is counted in pieces and valued in metric tons (1,000 kg). */
(function (root) {
  const number = (value) => value === '' || value == null || !Number.isFinite(Number(value)) ? null : Number(value);
  function profile(stock, catalogue = []) {
    const candidates = catalogue.filter((i) => i.code === stock.sku && (!stock.brand || i.brand === stock.brand) && (!stock.gauge || Number(i.gauge) === Number(stock.gauge)) && (!stock.length || Number(i.length) === Number(stock.length)));
    const match = stock.itemId ? catalogue.find((i) => i.id === stock.itemId) : candidates.length === 1 ? candidates[0] : null;
    const p = { ...match };
    for (const key of ['brand', 'gauge', 'length', 'weight', 'pcsPerTon']) if (stock[key] !== '' && stock[key] != null) p[key] = stock[key];
    p.code = stock.sku || p.code || '';
    p.name = stock.item || p.name || '';
    return p;
  }
  function metrics(stock, catalogue = []) {
    const p = profile(stock, catalogue);
    const qty = Math.max(0, number(stock.qty) || 0), weight = number(p.weight), suppliedPcs = number(p.pcsPerTon);
    const tonsPerPiece = weight > 0 ? weight / 1000 : suppliedPcs > 0 ? 1 / suppliedPcs : null;
    const pcsPerTon = suppliedPcs > 0 ? suppliedPcs : weight > 0 ? 1000 / weight : null;
    const tons = tonsPerPiece == null ? (qty === 0 ? 0 : null) : qty * tonsPerPiece;
    const savedPrice = number(stock.unitPricePerTon), legacyCost = number(stock.unitCost);
    const price = savedPrice != null ? savedPrice : legacyCost != null && tonsPerPiece ? legacyCost / tonsPerPiece : null;
    const unitCost = price != null && tonsPerPiece ? price * tonsPerPiece : legacyCost;
    const value = tons != null && price != null ? tons * price : legacyCost != null ? qty * legacyCost : qty === 0 ? 0 : null;
    const reorder = number(stock.reorderLevel);
    return { ...p, qty, tonsPerPiece, pcsPerTon, tons, price, unitCost, value, damaged: Math.max(0, number(stock.damagedQty) || 0), needsReorder: reorder != null && qty - (Number(stock.reservedQty)||0) - (Number(stock.damagedQty)||0) <= reorder };
  }
  function reprice(stock, price, catalogue = []) {
    const m = metrics(stock, catalogue), rate = number(price);
    if (rate == null || rate < 0) throw new Error('Enter a valid price per ton.');
    if (!m.tonsPerPiece) throw new Error('Enter weight per piece or pieces per ton before setting the price.');
    return { unitPricePerTon: rate, unitCost: rate * m.tonsPerPiece };
  }
  const api = { profile, metrics, reprice };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GT_ALUMINIUM = api;
})(typeof window !== 'undefined' ? window : globalThis);
