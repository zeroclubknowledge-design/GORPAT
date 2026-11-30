const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const window = { GT_CONFIG: { supabaseUrl: 'https://test.invalid', supabaseAnonKey: 'test' } };
vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/js/store.js'), 'utf8'), {
  window, localStorage: { getItem: () => null }, crypto: require('node:crypto').webcrypto,
});
const GT = window.GT;
const sections = ['sales_orders', 'packages', 'purchase_receives', 'bills', 'documents', 'stock_adjustments'];
test('new record types and access sections are registered in both database constraints', () => {
  const sql = fs.readFileSync(path.join(root, 'supabase/005_trading_workspace.sql'), 'utf8');
  const records = sql.match(/check \(col in \(([\s\S]*?)\)\);/)[1];
  const access = sql.match(/where k in \(([\s\S]*?)\)\s+and v/)[1];
  for (const section of sections) {
    assert.ok(GT.SECTIONS.includes(section), section);
    assert.ok(records.includes(`'${section}'`), section);
    assert.ok(access.includes(`'${section}'`), section);
  }
});
test('each section can be viewed without granting write access to it or related records', () => {
  for (const section of sections) {
    const p = GT.permsFor({ role: 'Staff', access: { [section]: 'view' } });
    assert.ok(p.read.includes(section));
    assert.equal(p.write.length, 0);
    assert.equal(p.settings, false);
  }
});
test('editing a trading register does not grant edits to its lookup data', () => {
  const dependencies = {
    sales_orders: ['clients', 'items'],
    packages: ['sales_orders', 'clients', 'warehouses', 'items', 'deliveries'],
    purchase_receives: ['procurement', 'warehouses', 'items'],
    bills: ['vendors', 'procurement', 'expenses'],
    documents: [],
    stock_adjustments: ['stock', 'warehouses'],
  };
  for (const [section, lookups] of Object.entries(dependencies)) {
    const p = GT.permsFor({ role: 'Staff', access: { [section]: 'edit' } });
    assert.equal(p.write.join(','), section);
    for (const lookup of lookups) assert.ok(p.read.includes(lookup), `${section} needs ${lookup}`);
  }
});
test('pending and disabled accounts have no access to the new registers', () => {
  for (const role of ['Pending', 'Disabled']) {
    const p = GT.permsFor({ role, access: Object.fromEntries(sections.map((s) => [s, 'edit'])) });
    assert.equal(p.read.length, 0);
    assert.equal(p.write.length, 0);
  }
});
test('currency labels use the naira, pound and euro symbols', () => {
  assert.ok(GT.money(1000, 'NGN').startsWith('\u20a6'));
  assert.ok(GT.money(1000, 'GBP').startsWith('\u00a3'));
  assert.ok(GT.money(1000, 'EUR').startsWith('\u20ac'));
});
