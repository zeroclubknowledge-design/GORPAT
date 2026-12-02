const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../assets/js/boards.js');

const rec = (o) => ({ id: o.id || Math.random().toString(36).slice(2), category: B.CATEGORY, ...o });

test('Tinong cladding: quantity × unit price, per category and in total', () => {
  const rows = [
    rec({ brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Normal colours', finish: 'Blue', qty: 10, unitCost: 5000 }),
    rec({ brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Normal colours', finish: 'White', qty: 4, unitCost: 5000 }),
    rec({ brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Mirror colours', finish: 'Mirror Gold', qty: 3, unitCost: 9000 }),
    rec({ brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Special finishes', finish: 'Brushed Silver', qty: 2, unitCost: 12000 }),
  ];
  const t = B.summarize(rows).brands.tinong;
  assert.equal(t.categories['Normal colours'].value, 70000);
  assert.equal(t.categories['Mirror colours'].value, 27000);
  assert.equal(t.categories['Special finishes'].value, 24000);
  assert.equal(t.claddingQty, 19);
  assert.equal(t.claddingValue, 121000);
});

test('Tinong partition uses one common unit price, and the brand total combines both', () => {
  const rows = [
    rec({ brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Normal colours', finish: 'Pink', qty: 5, unitCost: 4000 }),
    rec({ brand: 'Tinong', boardType: 'Partition', boardCategory: 'Partition', finish: '', qty: 50, unitCost: 3000 }),
  ];
  const t = B.summarize(rows).brands.tinong;
  assert.equal(t.partitionQty, 50);
  assert.equal(t.partitionPrice, 3000);
  assert.equal(t.partitionValue, 150000);
  assert.equal(t.total, 20000 + 150000);
});

test('Rong Tai follows the same structure but keeps independent records and prices', () => {
  const rows = [
    rec({ brand: 'Tinong', boardType: 'Partition', boardCategory: 'Partition', qty: 10, unitCost: 3000 }),
    rec({ brand: 'Rong Tai', boardType: 'Partition', boardCategory: 'Partition', qty: 10, unitCost: 3500 }),
    rec({ brand: 'Rong Tai', boardType: 'Cladding', boardCategory: 'Mirror colours', finish: 'Mirror Silver', qty: 2, unitCost: 10000 }),
  ];
  const s = B.summarize(rows);
  assert.equal(s.brands.tinong.total, 30000);
  assert.equal(s.brands['rong-tai'].partitionValue, 35000);
  assert.equal(s.brands['rong-tai'].total, 55000);
});

test('Ella has five cladding categories and no partition', () => {
  const ella = B.brand('Ella');
  assert.deepEqual(ella.cladding, ['Normal colours', 'Brushed colours', 'Formica colours', 'Mirror colours', 'Exclusive colours']);
  assert.deepEqual(ella.types, ['Cladding']);
  const rows = ella.cladding.map((c, i) => rec({ brand: 'Ella', boardType: 'Cladding', boardCategory: c, finish: 'F' + i, qty: i + 1, unitCost: 1000 }));
  const e = B.summarize(rows).brands.ella;
  assert.equal(e.claddingQty, 15);
  assert.equal(e.claddingValue, 15000);
  assert.equal(e.partitionValue, 0);
  assert.equal(e.hasPartition, false);
  assert.throws(() => B.validate({ brand: 'Ella', boardType: 'Partition', qty: 1, unitCost: 1 }), /no partition/);
});

test('the overview aggregates all three brands exactly', () => {
  const rows = [
    rec({ brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Normal colours', finish: 'Blue', qty: 10, unitCost: 100 }),
    rec({ brand: 'Tinong', boardType: 'Partition', boardCategory: 'Partition', qty: 5, unitCost: 200 }),
    rec({ brand: 'Rong Tai', boardType: 'Cladding', boardCategory: 'Special finishes', finish: 'Brushed Gold', qty: 3, unitCost: 300 }),
    rec({ brand: 'Rong Tai', boardType: 'Partition', boardCategory: 'Partition', qty: 7, unitCost: 50 }),
    rec({ brand: 'Ella', boardType: 'Cladding', boardCategory: 'Exclusive colours', finish: 'Onyx', qty: 2, unitCost: 1000 }),
    { id: 'x', category: 'Aluminium materials', qty: 999, unitCost: 999 },
  ];
  const s = B.summarize(rows);
  assert.equal(s.claddingValue, 1000 + 900 + 2000);
  assert.equal(s.partitionValue, 1000 + 350);
  assert.equal(s.value, s.brands.tinong.total + s.brands['rong-tai'].total + s.brands.ella.total);
  assert.equal(s.value, 5250);
  assert.equal(s.sheets, 10 + 5 + 3 + 7 + 2);
});

test('validation: whole, non-negative quantities and prices; valid categories only', () => {
  const ok = { brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Mirror colours', finish: ' Mirror  Gold ', qty: '4', unitCost: '1500.50' };
  const v = B.validate(ok);
  assert.equal(v.finish, 'Mirror Gold');
  assert.equal(v.qty, 4);
  assert.equal(v.unitCost, 1500.5);
  assert.equal(v.category, B.CATEGORY);
  assert.throws(() => B.validate({ ...ok, qty: -1 }), /zero or more/);
  assert.throws(() => B.validate({ ...ok, qty: 2.5 }), /whole number/);
  assert.throws(() => B.validate({ ...ok, unitCost: -5 }), /Unit price/);
  assert.throws(() => B.validate({ ...ok, qty: '' }), /Quantity/);
  assert.throws(() => B.validate({ ...ok, boardCategory: 'Brushed colours' }), /cladding category/);
  assert.throws(() => B.validate({ ...ok, finish: '  ' }), /colour or finish/);
  assert.throws(() => B.validate({ ...ok, brand: 'Unknown' }), /brand/);
});

test('one partition record per brand, no duplicate finish within a category', () => {
  const existing = [
    rec({ id: 'p1', brand: 'Tinong', boardType: 'Partition', boardCategory: 'Partition', qty: 1, unitCost: 1 }),
    rec({ id: 'c1', brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Normal colours', finish: 'Blue', qty: 1, unitCost: 1 }),
  ];
  assert.throws(() => B.validate({ brand: 'Tinong', boardType: 'Partition', qty: 2, unitCost: 2 }, existing), /already has a partition/);
  assert.doesNotThrow(() => B.validate({ id: 'p1', brand: 'Tinong', boardType: 'Partition', qty: 2, unitCost: 2 }, existing));
  assert.doesNotThrow(() => B.validate({ brand: 'Rong Tai', boardType: 'Partition', qty: 2, unitCost: 2 }, existing));
  assert.throws(() => B.validate({ brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Normal colours', finish: 'blue', qty: 1, unitCost: 1 }, existing), /already lists/);
  assert.doesNotThrow(() => B.validate({ brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Mirror colours', finish: 'Blue', qty: 1, unitCost: 1 }, existing));
});

test('empty inventory gives zero totals, never invented figures', () => {
  const s = B.summarize([]);
  assert.equal(s.value, 0);
  assert.equal(s.sheets, 0);
  assert.equal(s.brands.tinong.partitionPrice, null);
});

test('older stock in the category without a board type is listed separately, never counted', () => {
  const rows = [
    rec({ brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Normal colours', finish: 'Blue', qty: 2, unitCost: 100 }),
    rec({ item: 'Old cladding entry', qty: 50, unitCost: 1000 }),
  ];
  assert.equal(B.isLegacy(rows[1]), true);
  assert.equal(B.isLegacy(rows[0]), false);
  assert.equal(B.summarize(rows).value, 200);
  assert.equal(B.summarize(rows).sheets, 2);
});

test('an older record can be converted by giving it a brand and board type', () => {
  const legacy = rec({ id: 'old1', item: 'Old entry', qty: 5, unitCost: 10 });
  const v = B.validate({ id: 'old1', brand: 'Rong Tai', boardType: 'Partition', qty: 5, unitCost: 10 }, [legacy]);
  assert.equal(v.category, 'Cladding / partition boards');
  assert.equal(v.boardType, 'Partition');
});
