const test = require('node:test');
const assert = require('node:assert/strict');
const I = require('../assets/js/inventory.js');
test('damaged and allocated lengths are excluded from sale availability', () => {
  assert.deepEqual(I.balance({ qty: 100, reservedQty: 25, damagedQty: 5 }), { qty: 100, reserved: 25, damaged: 5, available: 70 });
});
test('variants never borrow stock from similar codes or mix sheet and piece units', () => {
  const item = { id: 'it_blue', unit: 'sheet', reorderLevel: 10 };
  const stock = [{ itemId: 'it_blue', unit: 'sheet', qty: 8 }, { itemId: 'it_blue', unit: 'sheet', qty: 6, reservedQty: 5 }, { itemId: 'it_red', unit: 'sheet', qty: 100 }];
  assert.equal(I.itemBalance(item, stock).available, 9);
  assert.equal(I.itemBalance(item, stock).low, true);
  assert.equal(I.itemBalance(item, [...stock, { itemId: 'it_blue', unit: 'pc', qty: 4 }]).incompatible, true);
  assert.equal(I.itemBalance({ id: 'it_missing' }, stock).linked, 0);
});
test('purchase cartons convert into stock units without changing the stored base unit', () => {
  assert.equal(I.quantity(3, 24), 72);
  assert.equal(I.quantity(0.3, 0.1), 0.03);
  assert.throws(() => I.quantity(1, 0));
  assert.throws(() => I.quantity(Infinity));
  assert.equal(I.unit({ category: 'Cladding / partition boards' }), 'sheet');
});
