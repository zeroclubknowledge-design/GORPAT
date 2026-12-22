const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../assets/js/sales.js');
test('one customer sale totals all item lines without mixing stock units', () => {
  const order = { items: [{ id:'a',desc:'Handles',qty:4,unit:'pc',rate:500 }, { id:'b',desc:'Profile',qty:2.5,unit:'m',rate:1000 }] };
  assert.equal(S.total(order),4500);
  assert.equal(S.quantities(order),'4 pc / 2.5 m');
  assert.equal(S.validate(order.items).length,2);
});
test('legacy sales retain their original single line, amount and stable fulfilment reference', () => {
  const order = { item:'Handle',qty:6,unit:'pc',rate:250,itemId:'it_a' };
  assert.equal(S.total(order),1500);
  assert.equal(S.lines(order)[0].id,'legacy');
  assert.equal(S.lines(order)[0].itemId,'it_a');
});
test('sales reject missing items, duplicate references, wrong units and invalid amounts', () => {
  const line = { id:'a',desc:'Handle',qty:2,unit:'pc',rate:50 };
  assert.throws(()=>S.validate([]));
  assert.throws(()=>S.validate([line,line]),/unique/);
  assert.throws(()=>S.validate([{...line,qty:0}]));
  assert.throws(()=>S.validate([{...line,qty:0.5}]),/whole/);
  assert.throws(()=>S.validate([{...line,rate:-1}]));
  assert.throws(()=>S.validate([{...line,rate:Infinity}]));
  assert.throws(()=>S.validate([{...line,itemId:'it_a'}],[{id:'it_a',unit:'sheet'}]),/unit/);
});
test('purchase lines are priced by tons and keep a cost per stock unit for receiving', () => {
  const profile = { id:'it_p',unit:'pc',weight:8 };
  assert.equal(S.tonsPerUnit('pc',profile),0.008);
  assert.equal(S.tonsPerUnit('pc',{ unit:'pc',pcsPerTon:125 }),0.008);
  assert.equal(S.tonsPerUnit('pc',{ unit:'pc' }),null);
  assert.equal(S.tonsPerUnit('ton'),1);
  const [line] = S.validate([{ id:'a',itemId:'it_p',desc:'Profile',qty:250,unit:'pc',rate:0,tons:'2',pricePerTon:'3000000' }],[profile]);
  assert.equal(line.rate,24000);
  assert.equal(S.total({ items:[line] }),6000000);
  assert.deepEqual(S.tonnage({ items:[line,{ id:'b',desc:'Key',qty:5,unit:'pc',rate:0 }] },[profile]),{ tons:2,missing:1 });
  assert.throws(()=>S.validate([{ id:'a',desc:'Profile',qty:1,unit:'pc',rate:0,tons:'',pricePerTon:'100' }]),/tons/);
});
