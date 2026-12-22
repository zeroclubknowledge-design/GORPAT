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
  assert.equal(t.categories['Normal colours'].price, 5000);
  assert.equal(t.categories['Mirror colours'].value, 27000);
  assert.equal(t.categories['Special finishes'].value, 24000);
  assert.equal(t.claddingQty, 19);
  assert.equal(t.claddingValue, 121000);
});

test('a new colour inherits its category unit price; no price is typed per colour', () => {
  const rows = [rec({ brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Mirror colours', finish: 'Mirror Gold', qty: 3, unitCost: 9000 })];
  const v = B.validate({ brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Mirror colours', finish: 'Mirror Silver', qty: 5, unitCost: 1 }, rows);
  assert.equal(v.unitCost, 9000);
  const first = B.validate({ brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Special finishes', finish: 'Brushed Gold', qty: 2 }, rows);
  assert.equal(first.unitCost, 0, 'first colour in a category starts at 0 until its price is set');
});

test('editing a category unit price updates every colour in that category only', () => {
  const rows = [
    rec({ id: 'a', brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Normal colours', finish: 'Blue', qty: 10, unitCost: 0 }),
    rec({ id: 'b', brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Normal colours', finish: 'Pink', qty: 2, unitCost: 0 }),
    rec({ id: 'c', brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Mirror colours', finish: 'Mirror Gold', qty: 1, unitCost: 9000 }),
    rec({ id: 'd', brand: 'Rong Tai', boardType: 'Cladding', boardCategory: 'Normal colours', finish: 'Blue', qty: 1, unitCost: 4000 }),
  ];
  const ups = B.priceUpdates(rows, 'Tinong', 'Cladding', 'Normal colours', 5500);
  assert.deepEqual(ups.map((u) => u.id).sort(), ['a', 'b']);
  ups.forEach((u) => Object.assign(rows.find((r) => r.id === u.id), u.patch));
  const s = B.summarize(rows);
  assert.equal(s.brands.tinong.categories['Normal colours'].value, 12 * 5500);
  assert.equal(s.brands['rong-tai'].categories['Normal colours'].price, 4000, 'other brands keep their own price');
  assert.throws(() => B.priceUpdates(rows, 'Tinong', 'Cladding', 'Normal colours', -1), /zero or more/);
});

test('Tinong partition: Normal colours only, one shared unit price, brand total combines both', () => {
  const rows = [
    rec({ brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Normal colours', finish: 'Pink', qty: 5, unitCost: 4000 }),
    rec({ brand: 'Tinong', boardType: 'Partition', boardCategory: 'Normal colours', finish: 'White', qty: 30, unitCost: 3000 }),
    rec({ brand: 'Tinong', boardType: 'Partition', boardCategory: 'Normal colours', finish: 'Grey', qty: 20, unitCost: 3000 }),
  ];
  const t = B.summarize(rows).brands.tinong;
  assert.equal(t.partitionQty, 50);
  assert.equal(t.partitionPrice, 3000);
  assert.equal(t.partitionValue, 150000);
  assert.equal(t.total, 20000 + 150000);
  assert.deepEqual(B.brand('Tinong').partition, ['Normal colours']);
  assert.throws(() => B.validate({ brand: 'Tinong', boardType: 'Partition', boardCategory: 'Mirror colours', finish: 'Gold', qty: 1 }, rows), /Normal colours only/);
  const v = B.validate({ brand: 'Tinong', boardType: 'Partition', finish: 'Cream', qty: 4 }, rows);
  assert.equal(v.boardCategory, 'Normal colours');
  assert.equal(v.unitCost, 3000, 'partition colours inherit the partition price');
});

test('Rong Tai follows the same structure but keeps independent records and prices', () => {
  const rows = [
    rec({ brand: 'Tinong', boardType: 'Partition', boardCategory: 'Normal colours', finish: 'White', qty: 10, unitCost: 3000 }),
    rec({ brand: 'Rong Tai', boardType: 'Partition', boardCategory: 'Normal colours', finish: 'White', qty: 10, unitCost: 3500 }),
    rec({ brand: 'Rong Tai', boardType: 'Cladding', boardCategory: 'Mirror colours', finish: 'Mirror Silver', qty: 2, unitCost: 10000 }),
  ];
  const s = B.summarize(rows);
  assert.equal(s.brands.tinong.total, 30000);
  assert.equal(s.brands['rong-tai'].partitionValue, 35000);
  assert.equal(s.brands['rong-tai'].total, 55000);
  assert.equal(B.validate({ brand: 'Rong Tai', boardType: 'Partition', finish: 'Grey', qty: 1 }, rows).unitCost, 3500);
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
  assert.throws(() => B.validate({ brand: 'Ella', boardType: 'Partition', finish: 'X', qty: 1 }), /no partition/);
});

test('the overview aggregates all three brands exactly', () => {
  const rows = [
    rec({ brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Normal colours', finish: 'Blue', qty: 10, unitCost: 100 }),
    rec({ brand: 'Tinong', boardType: 'Partition', boardCategory: 'Normal colours', finish: 'White', qty: 5, unitCost: 200 }),
    rec({ brand: 'Rong Tai', boardType: 'Cladding', boardCategory: 'Special finishes', finish: 'Brushed Gold', qty: 3, unitCost: 300 }),
    rec({ brand: 'Rong Tai', boardType: 'Partition', boardCategory: 'Normal colours', finish: 'White', qty: 7, unitCost: 50 }),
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

test('validation: whole, non-negative quantities; valid categories; a colour is required', () => {
  const ok = { brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Mirror colours', finish: ' Mirror  Gold ', qty: '4' };
  const v = B.validate(ok);
  assert.equal(v.finish, 'Mirror Gold');
  assert.equal(v.qty, 4);
  assert.equal(v.category, B.CATEGORY);
  assert.throws(() => B.validate({ ...ok, qty: -1 }), /zero or more/);
  assert.throws(() => B.validate({ ...ok, qty: 2.5 }), /whole number/);
  assert.throws(() => B.validate({ ...ok, qty: '' }), /Quantity/);
  assert.throws(() => B.validate({ ...ok, brand: 'Rong Tai', boardCategory: 'Brushed colours' }), /cladding category/);
  assert.throws(() => B.validate({ ...ok, finish: '  ' }), /colour or finish/);
  assert.throws(() => B.validate({ ...ok, brand: 'Unknown' }), /brand/);
});

test('no duplicate colour within a brand, type and category', () => {
  const existing = [
    rec({ id: 'c1', brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Normal colours', finish: 'Blue', qty: 1, unitCost: 1 }),
    rec({ id: 'p1', brand: 'Tinong', boardType: 'Partition', boardCategory: 'Normal colours', finish: 'White', qty: 1, unitCost: 1 }),
  ];
  assert.throws(() => B.validate({ brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Normal colours', finish: 'blue', qty: 1 }, existing), /already lists/);
  assert.throws(() => B.validate({ brand: 'Tinong', boardType: 'Partition', finish: 'white', qty: 1 }, existing), /already lists/);
  assert.doesNotThrow(() => B.validate({ id: 'c1', brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Normal colours', finish: 'Blue', qty: 9 }, existing));
  assert.doesNotThrow(() => B.validate({ brand: 'Tinong', boardType: 'Partition', finish: 'Blue', qty: 1 }, existing), 'cladding and partition are separate');
  assert.doesNotThrow(() => B.validate({ brand: 'Tinong', boardType: 'Partition', finish: 'Grey', qty: 1 }, existing), 'several partition colours are allowed');
});

test('empty inventory gives zero totals, never invented figures', () => {
  const s = B.summarize([]);
  assert.equal(s.value, 0);
  assert.equal(s.sheets, 0);
  assert.equal(s.brands.tinong.partitionPrice, null);
  assert.equal(s.brands.tinong.categories['Normal colours'].price, null);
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

test('an older record can be converted by giving it a brand, type and colour', () => {
  const legacy = rec({ id: 'old1', item: 'Old entry', qty: 5, unitCost: 10 });
  const v = B.validate({ id: 'old1', brand: 'Rong Tai', boardType: 'Partition', finish: 'White', qty: 5, unitCost: 10 }, [legacy]);
  assert.equal(v.category, 'Cladding / partition boards');
  assert.equal(v.boardCategory, 'Normal colours');
  assert.equal(v.unitCost, 10, 'keeps its own price when the category has no price yet');
});

test('all 72 Ella chart colours sit in a valid Ella category', () => {
  const C = require('../assets/js/colours.js'), jx = C.jx(), count = (c) => jx.filter((o) => o.category === c).length;
  assert.equal(new Set(jx.map((o) => o.code)).size, 72);
  assert.ok(jx.every((o) => B.brand('Ella').cladding.includes(o.category)));
  assert.deepEqual(B.brand('Ella').cladding.map(count), [56, 4, 5, 4, 3]); // Normal, Brushed, Formica, Mirror, Special
  assert.equal(C.jxOf('jx 8863 black').category, 'Normal colours');
  assert.equal(C.jxOf('Tea Mirror').category, 'Mirror colours');
  assert.equal(C.jxOf('NT12 Black'), null);
  assert.equal(B.label('Exclusive colours'), 'Special colours');
});

test('Tinong chart colours follow the marked chart and valid Tinong categories', () => {
  const C = require('../assets/js/colours.js'), t = B.brand('Tinong'), nt = C.tinong(), codes = (c) => nt.filter((o) => o.category === c).map((o) => o.code).join(' ');
  assert.equal(new Set(nt.map((o) => o.code)).size, 57);
  assert.ok(nt.every((o) => t.cladding.includes(o.category)));
  assert.equal(codes('Mirror colours'), 'NT44 NT45 NT46');
  assert.equal(codes('Brushed colours'), 'NT47 NT48 NT49');
  assert.equal(codes('Formica colours'), 'NT51 NT52 NT53');
  assert.equal(C.chartOf('Tinong', 'nt5').name, 'Jade Silver');
  assert.equal(C.chartOf('Tinong', 'JX-8823 Black'), null);
  assert.deepEqual(C.brandChart('Rong Tai'), []);
  const old = rec({ brand: 'Tinong', boardType: 'Cladding', boardCategory: 'Special finishes', finish: 'x', qty: 1 });
  assert.ok(!B.shownCategories(t, 'Cladding', []).includes('Special finishes'));
  assert.ok(B.shownCategories(t, 'Cladding', [old]).includes('Special finishes'));
  assert.ok(B.shownCategories(B.brand('Rong Tai'), 'Cladding', []).includes('Special finishes'));
  assert.throws(() => B.validate({ brand: 'Rong Tai', boardType: 'Cladding', boardCategory: 'Brushed colours', finish: 'x', qty: 1 }));
});
