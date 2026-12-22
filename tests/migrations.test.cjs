const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
let PGlite;
try { ({ PGlite } = require(process.env.GORPAT_PGLITE || '@electric-sql/pglite')); } catch (_) {}
test('complete migration files install in order against the original schema', { skip: !PGlite && 'Install PGlite or set GORPAT_PGLITE to run full migration verification.' }, async () => {
  const db = new PGlite();
  try {
    await db.exec(`create role authenticated; create role anon; create role service_role;
      create schema auth; create table auth.users(id uuid primary key,email text,raw_user_meta_data jsonb default '{}');
      create function auth.uid() returns uuid language sql as $$ select '00000000-0000-0000-0000-000000000001'::uuid $$;`);
    const files = ['schema.sql','002_head_admin_access.sql','003_operations_modules.sql','004_items.sql','005_trading_workspace.sql','006_cladding_partition_boards.sql','007_board_unit_prices.sql','008_accessories_items.sql','009_item_colour_size.sql','010_inventory_movements.sql','011_sales_order_items.sql','012_inventory_controls.sql','013_tinong_board_categories.sql'];
    if(process.env.GORPAT_REPAIR_TEST==='1')files.splice(files.indexOf('010_inventory_movements.sql'),2,'GORPAT_repair_010_011.sql');
    for (const file of files) {
      try {
        const results = await db.exec(fs.readFileSync('supabase/'+file,'utf8'));
        if (file === '010_inventory_movements.sql') {
          const completion = results.at(-1).rows[0];
          assert.equal(completion.migration_status,'010_inventory_movements installed');
          for (const key of ['movement_table_ready','stock_posting_ready','document_posting_ready','transfers_ready']) assert.equal(completion[key],true,key);
        }
      }
      catch (error) { throw new Error(`${file}: ${error.message}`, { cause:error }); }
    }
    await db.exec(`insert into auth.users(id,email,raw_user_meta_data) values ('00000000-0000-0000-0000-000000000001','migration-test@example.invalid','{"name":"Migration test"}');`);
    await db.query(`insert into public.records(col,id,data) values ('stock','st_chain',$1)`,[JSON.stringify({id:'st_chain',item:'Test handle',unit:'pc',qty:4,unitCost:50,category:'Accessories'})]);
    await db.query(`select public.post_inventory('mv_chain','st_chain','Receipt',3,'CHAIN-TEST','Isolated migration test')`);
    assert.equal((await db.query(`select (data->>'qty')::numeric qty from public.records where col='stock' and id='st_chain'`)).rows[0].qty,'7');
    assert.equal((await db.query(`select count(*)::int n from public.inventory_movements where stock_id='st_chain'`)).rows[0].n,2);
    assert.equal((await db.query(`select has_table_privilege('authenticated','public.inventory_movements','INSERT') allowed`)).rows[0].allowed,false);
    const insert=(col,id,data)=>db.query('insert into public.records(col,id,data) values ($1,$2,$3)',[col,id,JSON.stringify({id,...data})]);
    const post=(col,id)=>db.query('select public.post_inventory_document($1,$2)',[col,id]);
    const stock=async()=> (await db.query("select data from public.records where id='st_batch'")).rows[0].data;
    await insert('items','it_sample',{name:'Handle',unit:'pc'});
    await insert('stock','st_batch',{warehouseId:'wh_test',itemId:'it_sample',unit:'pc',qty:0});
    const board=(id,brand,cat)=>insert('stock',id,{category:'Cladding / partition boards',brand,boardType:'Cladding',boardCategory:cat,finish:id,qty:0});
    await board('st_nt47','Tinong','Brushed colours'); await board('st_nt51','Tinong','Formica colours');
    await assert.rejects(board('st_rt','Rong Tai','Brushed colours'),/cladding category/);
    const line={id:'li_sample',itemId:'it_sample',qty:6,rate:20,desc:'Handle',unit:'pc'};
    await insert('procurement','pr_order',{vendorId:'ve_test',status:'Ordered',items:[line]});
    const receipt={stockId:'st_batch',purchaseId:'pr_order',orderLineId:'li_sample',warehouseId:'wh_test',qty:4,unit:'pc',status:'Accepted',ref:'GRN-1'};
    await insert('purchase_receives','pu_one',receipt);
    await post('purchase_receives','pu_one');
    await insert('purchase_receives','pu_two',{...receipt,ref:'GRN-2'});
    await assert.rejects(post('purchase_receives','pu_two'),/remaining purchase/);
    assert.equal((await stock()).qty,4);
    await assert.rejects(db.exec("update public.records set data=jsonb_set(data,'{qty}','0') where id='st_batch'"),/Stock changed/);
    await insert('sales_orders','so_sample',{clientId:'cl_test',status:'Confirmed',items:[line]});
    await insert('packages','pa_example',{orderId:'so_sample',orderLineId:'li_sample',stockId:'st_batch',warehouseId:'wh_test',item:'Handle',qty:3,unit:'pc',ref:'PKG-1',status:'Not shipped'});
    await post('packages','pa_example');
    const ret={packageId:'pa_example',clientId:'cl_test',qty:2,status:'Approved',condition:'Damaged',ref:'RT-1'};
    await insert('returns','re_sample',ret);
    const restore=id=>db.query('select public.post_inventory_return($1)',[id]);
    await restore('re_sample'); await restore('re_sample');
    assert.equal((await stock()).qty,3); assert.equal((await stock()).damagedQty,2);
    await insert('returns','re_extra',{...ret,ref:'RT-2',condition:'Saleable'});
    await assert.rejects(restore('re_extra'),/exceeds/);
    await insert('returns','re_good',{...ret,ref:'RT-3',qty:1,condition:'Saleable'});
    await restore('re_good');
    assert.equal((await stock()).qty,4); assert.equal((await stock()).damagedQty,2);
    await db.exec("update public.records set data=jsonb_set(data,'{unitCost}','35') where id='st_batch'");
    assert.equal((await db.query("select count(*)::int n from public.records where col='cost_ledger' and data->>'stockId'='st_batch'")).rows[0].n,1);
    assert.equal((await db.query("select data from public.records where id='pu_one'")).rows[0].data.receivedValue,80);
    await assert.rejects(insert('packages','pa_manual',{status:'Shipped',ref:'PKG-2'}),/Dispatch stock/);
    await assert.rejects(insert('returns','re_dup',{...ret,ref:'rt-1'}),/already used/);
    await assert.rejects(db.exec("select public.post_inventory_count('mv_stale','st_batch','Count',1,'REF','Test','')"),/Refresh and recount/);
    const count=()=>db.query("select public.post_inventory_count('mv_correct','st_batch','Count',4,'REF','Test',$1)",[marker]);
    const marker=(await stock()).lastMovement.id;
    await count();await count();
    await insert('stock','st_exp',{item:'Expired',qty:3,expiry:'2000-01-01'});
    await assert.rejects(db.exec("select public.post_inventory('mv_exp','st_exp','Dispatch',1,'REF-EX','Test')"),/Expired/);
    await db.exec(fs.readFileSync('supabase/012_inventory_controls.sql','utf8'));
    assert.equal((await stock()).qty,4);
  } finally { await db.close(); }
});
