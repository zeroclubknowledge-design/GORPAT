const test = require('node:test');
const assert = require('node:assert/strict');
const { metrics, reprice } = require('../assets/js/aluminium.js');
test('pieces convert to metric tons and value using weight per piece', () => {
  const m = metrics({ qty: 1000, weight: 2, unitPricePerTon: 3000000, damagedQty: 4, reorderLevel: 1200 });
  assert.equal(m.tons, 2);
  assert.equal(m.pcsPerTon, 500);
  assert.equal(m.value, 6000000);
  assert.equal(m.unitCost, 6000);
  assert.equal(m.damaged, 4);
  assert.equal(m.needsReorder, true);
});
test('pieces per ton supplies a conversion when weight is missing', () => {
  assert.equal(metrics({ qty: 125, pcsPerTon: 500, unitPricePerTon: 2000000 }).value, 500000);
});
test('weight takes precedence over rounded supplier pieces-per-ton figures', () => {
  const m = metrics({ qty: 1000, weight: 2.19, pcsPerTon: 457, unitPricePerTon: 1000000 });
  assert.ok(Math.abs(m.tons - 2.19) < 1e-10);
});
test('explicit catalogue profile identifies the correct gauge variant', () => {
  const catalogue = [{ id: 'thin', code: 'RT-01', weight: 1 }, { id: 'thick', code: 'RT-01', weight: 2 }];
  assert.equal(metrics({ itemId: 'thick', qty: 100 }, catalogue).tons, 0.2);
});
test('missing conversion stays unknown and repricing refuses to invent a weight', () => {
  assert.equal(metrics({ qty: 100, unitPricePerTon: 1000 }).tons, null);
  assert.throws(() => reprice({ qty: 100 }, 2000), /weight/);
});
test('an ambiguous code never silently chooses a catalogue weight', () => {
  const catalogue = [{ id: 'thin', code: 'RT-01', weight: 1 }, { id: 'thick', code: 'RT-01', weight: 2 }];
  assert.equal(metrics({ sku: 'RT-01', qty: 100 }, catalogue).tons, null);
});
test('repricing keeps generic stock unit cost consistent with the tonnage valuation', () => {
  const stock = { qty: 40, weight: 2.5, unitCost: 300 };
  const patch = reprice(stock, 2500000);
  assert.equal(patch.unitCost, 6250);
  assert.equal(metrics({ ...stock, ...patch }).value, stock.qty * patch.unitCost);
});
test('old per-piece costs can be displayed as equivalent prices per ton', () => {
  const m = metrics({ qty: 10, weight: 2, unitCost: 1000 });
  assert.equal(m.price, 500000);
  assert.equal(m.value, 10000);
});
