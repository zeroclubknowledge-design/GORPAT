const test = require('node:test');
const assert = require('node:assert/strict');
const { workbook } = require('../assets/js/excel.js');
function entries(bytes) {
  const view = new DataView(bytes.buffer), decoder = new TextDecoder(), result = {}; let at = 0;
  while (view.getUint32(at, true) === 0x04034b50) {
    const size = view.getUint32(at + 18, true), n = view.getUint16(at + 26, true), extra = view.getUint16(at + 28, true);
    const name = decoder.decode(bytes.slice(at + 30, at + 30 + n)), start = at + 30 + n + extra;
    result[name] = decoder.decode(bytes.slice(start, start + size)); at = start + size;
  }
  assert.equal(view.getUint32(at, true), 0x02014b50);
  return result;
}
test('workbook contains a complete Excel ZIP package with linked worksheets', () => {
  const parts = entries(workbook({ title: 'GORPAT inventory', sheets: [{ name: 'Stock', headers: ['Code', 'Value'], rows: [['001', 1234.56]] }] }));
  for (const name of ['[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml', 'xl/styles.xml', 'xl/_rels/workbook.xml.rels', 'xl/worksheets/sheet1.xml']) assert.ok(parts[name], name);
  assert.match(parts['xl/_rels/workbook.xml.rels'], /Target="worksheets\/sheet1.xml"/);
});
test('amounts remain numbers and identifiers retain leading zeros', () => {
  const sheet = entries(workbook({ sheets: [{ headers: ['Code', 'Value'], rows: [['00042', 1250000.125]] }] }))['xl/worksheets/sheet1.xml'];
  assert.match(sheet, /r="A6"[^>]*t="inlineStr"[^>]*><is><t[^>]*>00042<\/t>/);
  assert.match(sheet, /r="B6"[^>]*><v>1250000.125<\/v>/);
});
test('formula-like user content is exported as text with XML escaped', () => {
  const sheet = entries(workbook({ sheets: [{ headers: ['Note'], rows: [['=HYPERLINK("https://example.com")'], ['<script>&\u0000']] }] }))['xl/worksheets/sheet1.xml'];
  assert.ok(!sheet.includes('<f>'));
  assert.match(sheet, /t="inlineStr"/);
  assert.ok(sheet.includes('&lt;script&gt;&amp;'));
  assert.ok(!sheet.includes('\u0000'));
});
test('workbook supports multiple unique and valid sheet names', () => {
  const parts = entries(workbook({ sheets: [{ name: 'Sales/Orders', headers: ['A'], rows: [] }, { name: 'Sales/Orders', headers: ['B'], rows: [] }] }));
  assert.match(parts['xl/workbook.xml'], /name="Sales Orders"/);
  assert.match(parts['xl/workbook.xml'], /name="Sales Orders 2"/);
  assert.ok(parts['xl/worksheets/sheet2.xml']);
});
test('export includes frozen headings, filters, date values and explicit zeroes', () => {
  const sheet = entries(workbook({ sheets: [{ headers: ['Date', 'Amount'], rows: [[new Date('2026-11-30T00:00:00Z'), 0]] }] }))['xl/worksheets/sheet1.xml'];
  assert.match(sheet, /state="frozen"/);
  assert.match(sheet, /autoFilter ref="A5:B6"/);
  assert.match(sheet, /r="A6" s="4"><v>\d+<\/v>/);
  assert.match(sheet, /r="B6"[^>]*><v>0<\/v>/);
});
test('invalid exports fail clearly instead of silently truncating data', () => {
  assert.throws(() => workbook({ sheets: [] }), /no data/);
  assert.throws(() => workbook({ sheets: [{ headers: ['Text'], rows: [['x'.repeat(32768)]] }] }), /character limit/);
});
