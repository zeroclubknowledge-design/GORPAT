-- GORPAT recovery installer. Run as one query after 009. Includes BOTH 010 and 011.
-- A failed step rolls back all changes from this installer.
do $gorpat_install$
declare
  stage text := 'Checking prerequisites';
  detail_text text;
  context_text text;
begin
  if to_regclass('public.records') is null or to_regprocedure('public.can_write(text)') is null
    or to_regprocedure('public.can_read(text)') is null or not exists (
      select 1 from pg_trigger where tgrelid=to_regclass('public.records') and tgname='records_cladding_boards' and tgenabled <> 'D'
    ) then raise exception 'Check the base schema and migrations 002 through 009, including the board trigger.'; end if;
  stage := '010 step 1 - create or replace function public.cladding_boards_guard';
  execute $statement$create or replace function public.cladding_boards_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  d jsonb := new.data;
  b text; t text; c text; f text; q numeric; p numeric; inherited numeric;
begin
  if new.col <> 'stock' or coalesce(d->>'category', '') <> 'Cladding / partition boards' then
    return new;
  end if;
  if d->>'boardType' is null and tg_op = 'UPDATE' and old.data->>'boardType' is null then
    return new;
  end if;
  b := d->>'brand';
  t := d->>'boardType';
  c := d->>'boardCategory';
  f := regexp_replace(btrim(coalesce(d->>'finish', '')), '\s+', ' ', 'g');
  if b is null or b not in ('Tinong', 'Rong Tai', 'Ella') then
    raise exception 'Choose a brand: Tinong, Rong Tai or Ella.' using errcode = 'P0001';
  end if;
  if t is null or t not in ('Cladding', 'Partition') then
    raise exception 'Choose an inventory type.' using errcode = 'P0001';
  end if;
  if b = 'Ella' and t = 'Partition' then
    raise exception 'Ella (foreign) boards have no partition inventory.' using errcode = 'P0001';
  end if;
  if t = 'Partition' then
    if c is null or c = '' then c := 'Normal colours'; end if;
    if c <> 'Normal colours' then
      raise exception 'Partition boards are Normal colours only.' using errcode = 'P0001';
    end if;
  elsif c is null
     or (b = 'Ella' and c not in ('Normal colours', 'Brushed colours', 'Formica colours', 'Mirror colours', 'Exclusive colours'))
     or (b <> 'Ella' and c not in ('Normal colours', 'Mirror colours', 'Special finishes')) then
    raise exception 'Choose a % cladding category.', b using errcode = 'P0001';
  end if;
  if f = '' then
    raise exception 'Enter the colour or finish.' using errcode = 'P0001';
  end if;
  begin
    q := (d->>'qty')::numeric;
    p := coalesce(nullif(d->>'unitCost', '')::numeric, 0);
  exception when others then
    raise exception 'Quantity and unit price must be numbers.' using errcode = 'P0001';
  end;
  if q is null or q < 0 or q <> trunc(q) then
    raise exception 'Quantity must be a whole number of board sheets, zero or more.' using errcode = 'P0001';
  end if;
  if p < 0 then
    raise exception 'Unit price must be a number, zero or more.' using errcode = 'P0001';
  end if;
  perform pg_advisory_xact_lock(hashtext('gt_wall_boards_' || b));
  if exists (
      select 1 from public.records r
      where r.col = 'stock' and r.id <> new.id
        and r.data->>'category' = 'Cladding / partition boards'
        and r.data->>'brand' = b and r.data->>'boardType' = t
        and r.data->>'boardCategory' = c
        and coalesce(r.data->>'warehouseId','') = coalesce(d->>'warehouseId','')
        and lower(regexp_replace(btrim(coalesce(r.data->>'finish', '')), '\s+', ' ', 'g')) = lower(f)) then
    raise exception '% % % already lists "%". Edit that row instead.', b, lower(t), lower(c), f using errcode = 'P0001';
  end if;
  if tg_op = 'INSERT' or old.data->>'boardCategory' is distinct from c or old.data->>'boardType' is distinct from t then
    select (r.data->>'unitCost')::numeric into inherited
      from public.records r
     where r.col = 'stock' and r.id <> new.id
       and r.data->>'category' = 'Cladding / partition boards'
       and r.data->>'brand' = b and r.data->>'boardType' = t and r.data->>'boardCategory' = c
     order by r.updated_at desc
     limit 1;
    if inherited is not null then p := inherited; end if;
  end if;
  new.data := d || jsonb_build_object(
    'boardCategory', c, 'finish', f, 'qty', q, 'unitCost', p,
    'value', q * p,                                   -- calculated stock value
    'item', b || ' ' || t || ' — ' || f);
  return new;
end;
$$$statement$;
  stage := '010 step 2 - create table if not exists public.inventory_movements ';
  execute $statement$create table if not exists public.inventory_movements (
  id text primary key,
  stock_id text not null,
  kind text not null,
  quantity numeric not null,
  before_qty numeric not null,
  after_qty numeric not null,
  reserved_qty numeric not null,
  damaged_qty numeric not null,
  reference text not null,
  reason text not null,
  snapshot jsonb not null,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
)$statement$;
  stage := '010 step 3 - alter table public.inventory_movements enable row level security';
  execute $statement$alter table public.inventory_movements enable row level security$statement$;
  stage := '010 step 4 - drop policy if exists inventory_read on public.inventory_movements';
  execute $statement$drop policy if exists inventory_read on public.inventory_movements$statement$;
  stage := '010 step 5 - create policy inventory_read on public.inventory_movements for select to authenticate';
  execute $statement$create policy inventory_read on public.inventory_movements for select to authenticated using (public.can_read('stock'))$statement$;
  stage := '010 step 6 - grant select on public.inventory_movements to authenticated';
  execute $statement$grant select on public.inventory_movements to authenticated$statement$;
  stage := '010 step 7 - revoke insert, update, delete on public.inventory_movements from authenticated, anon';
  execute $statement$revoke insert, update, delete on public.inventory_movements from authenticated, anon$statement$;
  stage := '010 step 8 - create or replace function public.inventory_balance_guard';
  execute $statement$create or replace function public.inventory_balance_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare q numeric; r numeric; d numeric; item jsonb;
begin
  if coalesce(new.col, old.col) = 'items' and tg_op='UPDATE' then
    if coalesce(new.data->>'unit','pc') is distinct from coalesce(old.data->>'unit','pc') and exists(select 1 from public.records where col='stock' and data->>'itemId'=old.id and coalesce((data->>'qty')::numeric,0)<>0) then raise exception 'Base unit cannot change while this variant has stock. Create a new variant.'; end if;
  end if;
  if tg_op='DELETE' and old.col='items' and exists(select 1 from public.records where col='stock' and data->>'itemId'=old.id) then raise exception 'This variant has stock history. Mark it discontinued instead of deleting it.'; end if;
  if coalesce(new.col, old.col) <> 'stock' then return coalesce(new, old); end if;
  if tg_op = 'DELETE' then
    raise exception 'Stock history must be retained. Set the stock balance to zero instead of deleting it.';
  end if;
  q := coalesce((new.data->>'qty')::numeric, 0);
  r := coalesce((new.data->>'reservedQty')::numeric, 0);
  d := coalesce((new.data->>'damagedQty')::numeric, 0);
  if q::text in ('NaN','Infinity','-Infinity') or r::text in ('NaN','Infinity','-Infinity') or d::text in ('NaN','Infinity','-Infinity') or q < 0 or r < 0 or d < 0 or r+d > q then
    raise exception 'Stock must be non-negative and cover reserved and damaged quantities.';
  end if;
  if coalesce(new.data->>'unit', case when new.data->>'category'='Cladding / partition boards' then 'sheet' else 'pc' end) in ('pc','length','sheet','set','box','bundle','roll') and (q<>trunc(q) or r<>trunc(r) or d<>trunc(d)) then raise exception 'This base unit requires whole quantities.'; end if;
  if nullif(new.data->>'itemId','') is not null then
    select data into item from public.records where col='items' and id=new.data->>'itemId';
    if not found then raise exception 'Catalogue item not found.'; end if;
    if coalesce(item->>'unit','pc') <> coalesce(new.data->>'unit',case when new.data->>'category'='Cladding / partition boards' then 'sheet' else 'pc' end) then raise exception 'Stock base unit must match the catalogue item.'; end if;
  end if;
  if tg_op = 'UPDATE' and (coalesce(old.data->>'unit',case when old.data->>'category'='Cladding / partition boards' then 'sheet' else 'pc' end) is distinct from coalesce(new.data->>'unit',case when new.data->>'category'='Cladding / partition boards' then 'sheet' else 'pc' end) or (nullif(old.data->>'itemId','') is not null and old.data->>'itemId' is distinct from new.data->>'itemId') or (nullif(old.data->>'warehouseId','') is not null and old.data->>'warehouseId' is distinct from new.data->>'warehouseId'))
    and (coalesce((old.data->>'qty')::numeric,0) <> 0 or q <> 0) then
    raise exception 'Item, warehouse and unit cannot change while a stock row holds quantity. Create a separate batch.';
  end if;
  return new;
end;
$$$statement$;
  stage := '010 step 9 - drop trigger if exists zz_inventory_balance_guard on public.records';
  execute $statement$drop trigger if exists zz_inventory_balance_guard on public.records$statement$;
  stage := '010 step 10 - create trigger zz_inventory_balance_guard before insert or update or delete on public';
  execute $statement$create trigger zz_inventory_balance_guard before insert or update or delete on public.records for each row execute function public.inventory_balance_guard()$statement$;
  stage := '010 step 11 - create or replace function public.inventory_audit';
  execute $statement$create or replace function public.inventory_audit() returns trigger
language plpgsql security definer set search_path = public as $$
declare b jsonb := '{}'::jsonb; m jsonb; op text; delta numeric;
begin
  if new.col <> 'stock' then return new; end if;
  if tg_op = 'UPDATE' then b := old.data; end if;
  if tg_op = 'UPDATE' and (b->>'qty') is not distinct from (new.data->>'qty') and (b->>'reservedQty') is not distinct from (new.data->>'reservedQty') and (b->>'damagedQty') is not distinct from (new.data->>'damagedQty') and (b->'lastMovement') is not distinct from (new.data->'lastMovement') then return new; end if;
  m := new.data->'lastMovement';
  if current_setting('gorpat.inventory_operation',true) is distinct from m->>'id' then m:=null; end if;
  if tg_op = 'UPDATE' and m is not distinct from b->'lastMovement' then m := null; end if;
  op := coalesce(m->>'kind', case when tg_op = 'INSERT' then 'Opening balance' else 'Balance edit' end);
  delta := coalesce((new.data->>'qty')::numeric,0)-coalesce((b->>'qty')::numeric,0);
  insert into public.inventory_movements(id,stock_id,kind,quantity,before_qty,after_qty,reserved_qty,damaged_qty,reference,reason,snapshot)
  values (coalesce(m->>'id', 'mv_'||replace(gen_random_uuid()::text,'-','')),new.id,op,delta,coalesce((b->>'qty')::numeric,0),coalesce((new.data->>'qty')::numeric,0),coalesce((new.data->>'reservedQty')::numeric,0),coalesce((new.data->>'damagedQty')::numeric,0),coalesce(m->>'reference',''),coalesce(m->>'reason','Opening balance or manual stock edit'),new.data);
  return new;
end;
$$$statement$;
  stage := '010 step 12 - drop trigger if exists inventory_audit on public.records';
  execute $statement$drop trigger if exists inventory_audit on public.records$statement$;
  stage := '010 step 13 - create trigger inventory_audit after insert or update on public.records for each row ';
  execute $statement$create trigger inventory_audit after insert or update on public.records for each row execute function public.inventory_audit()$statement$;
  stage := '010 step 14 - create or replace function public.post_inventory';
  execute $statement$create or replace function public.post_inventory(p_id text, p_stock text, p_kind text, p_quantity numeric, p_reference text, p_reason text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s jsonb; q numeric; r numeric; d numeric; movement public.inventory_movements;
begin
  if not coalesce(public.can_write('stock'),false) then raise exception 'Your role cannot change stock.' using errcode='42501'; end if;
  if p_id is null or p_id !~ '^mv_[A-Za-z0-9]{1,40}$' then raise exception 'Invalid transaction ID.'; end if;
  perform pg_advisory_xact_lock(hashtext(p_id));
  select * into movement from public.inventory_movements where id=p_id;
  if found then
    if movement.stock_id is distinct from p_stock or movement.kind is distinct from p_kind or movement.reference is distinct from p_reference or movement.reason is distinct from p_reason or (movement.snapshot->'lastMovement'->>'quantity')::numeric is distinct from p_quantity then raise exception 'Transaction ID already used.'; end if;
    return jsonb_build_object('id',p_id,'replayed',true);
  end if;
  if p_quantity is null or p_quantity::text in ('NaN','Infinity','-Infinity') or p_quantity < 0 or (p_quantity=0 and p_kind not in ('Count','Damage count')) then raise exception 'Enter a valid quantity.'; end if;
  if btrim(coalesce(p_reason,''))='' or btrim(coalesce(p_reference,''))='' then raise exception 'Reference and reason are required.'; end if;
  select data into s from public.records where col='stock' and id=p_stock for update;
  if not found then raise exception 'Stock batch not found.'; end if;
  q:=coalesce((s->>'qty')::numeric,0); r:=coalesce((s->>'reservedQty')::numeric,0); d:=coalesce((s->>'damagedQty')::numeric,0);
  case p_kind
    when 'Receipt' then q:=q+p_quantity;
    when 'Dispatch' then q:=q-p_quantity;
    when 'Reserve' then r:=r+p_quantity;
    when 'Release' then r:=r-p_quantity;
    when 'Dispatch reserved' then q:=q-p_quantity; r:=r-p_quantity;
    when 'Count' then q:=p_quantity;
    when 'Damage count' then d:=p_quantity;
    else raise exception 'Unknown stock operation.';
  end case;
  if q<0 or r<0 or d<0 or r+d>q then raise exception 'Insufficient available stock, or quantity exceeds reserved stock.'; end if;
  perform set_config('gorpat.inventory_operation',p_id,true);
  update public.records set data=s||jsonb_build_object('qty',q,'reservedQty',r,'damagedQty',d,'lastMovement',jsonb_build_object('id',p_id,'kind',p_kind,'quantity',p_quantity,'reference',p_reference,'reason',p_reason)) where col='stock' and id=p_stock;
  return jsonb_build_object('id',p_id,'qty',q,'reservedQty',r,'damagedQty',d);
end;
$$$statement$;
  stage := '010 step 15 - revoke all on function public.inventory_balance_guard';
  execute $statement$revoke all on function public.inventory_balance_guard(), public.inventory_audit(), public.post_inventory(text,text,text,numeric,text,text) from public, anon, authenticated$statement$;
  stage := '010 step 16 - grant execute on function public.post_inventory';
  execute $statement$grant execute on function public.post_inventory(text,text,text,numeric,text,text) to authenticated$statement$;
  stage := '010 step 17 - create or replace function public.post_inventory_document';
  execute $statement$create or replace function public.post_inventory_document(p_col text, p_record text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare doc jsonb; s jsonb; kind text; amount numeric; result jsonb; marker text; sales_order jsonb; shipped numeric;
begin
  if p_col not in ('purchase_receives','packages','stock_adjustments') or p_col is null then raise exception 'Unsupported stock document.'; end if;
  if not coalesce(public.can_write(p_col),false) or not coalesce(public.can_write('stock'),false) then raise exception 'Editing both this document and stock is required.' using errcode='42501'; end if;
  select data into doc from public.records where col=p_col and id=p_record for update;
  if not found then raise exception 'Document not found.'; end if;
  if doc->>'inventoryPosted'='true' then return jsonb_build_object('replayed',true); end if;
  select data into s from public.records where col='stock' and id=doc->>'stockId';
  if not found then raise exception 'Choose an exact stock batch on this document first.'; end if;
  if p_col='purchase_receives' then
    if doc->>'status' is distinct from 'Accepted' then raise exception 'Accept the receipt after inspection first.'; end if;
    kind:='Receipt'; amount:=(doc->>'qty')::numeric;
  elsif p_col='packages' then
    if doc->>'status' is distinct from 'Not shipped' then raise exception 'Only a not-shipped package can be dispatched. Existing shipped records must be reconciled separately.'; end if;
    kind:=case when doc->>'dispatchMode'='reserved' then 'Dispatch reserved' else 'Dispatch' end; amount:=(doc->>'qty')::numeric;
    select data into sales_order from public.records where col='sales_orders' and id=doc->>'orderId' for update;
    if not found or coalesce(sales_order->>'status','') not in ('Confirmed','Packed','Shipped') then raise exception 'Choose a confirmed sales order before dispatching a package.'; end if;
    if coalesce(sales_order->>'unit','pc') <> coalesce(doc->>'unit','pc') then raise exception 'Package and sales order units must match.'; end if;
    if nullif(sales_order->>'itemId','') is not null and sales_order->>'itemId' is distinct from s->>'itemId' then raise exception 'Package batch must match the sales order catalogue variant.'; end if;
    select coalesce(sum((data->>'qty')::numeric),0) into shipped from public.records where col='packages' and data->>'orderId'=doc->>'orderId' and data->>'status' in ('Shipped','Delivered');
    if (sales_order->>'qty')::numeric is null or shipped+amount>(sales_order->>'qty')::numeric then raise exception 'Package exceeds the sales order remaining quantity.'; end if;
  else
    amount:=(doc->>'delta')::numeric;
    kind:=case when amount>0 then 'Receipt' else 'Dispatch' end;
    amount:=abs(amount);
  end if;
  if p_col <> 'stock_adjustments' then
    if coalesce(doc->>'unit','pc') <> coalesce(s->>'unit',case when s->>'category'='Cladding / partition boards' then 'sheet' else 'pc' end) then raise exception 'Document unit must match the stock base unit. Enter base-unit quantities.'; end if;
    if doc->>'warehouseId' is distinct from s->>'warehouseId' then raise exception 'Document warehouse must match the stock batch.'; end if;
  end if;
  marker:='mv_'||substr(md5(p_col||':'||p_record),1,32);
  result:=public.post_inventory(marker,doc->>'stockId',kind,amount,doc->>'ref',coalesce(nullif(doc->>'reason',''),p_col)||' / '||p_record);
  perform set_config('gorpat.inventory_document',p_record,true);
  update public.records set data=doc||jsonb_build_object('inventoryPosted',true,'inventoryMovementId',marker,'inventoryPostedAt',now())||case when p_col='packages' then jsonb_build_object('status','Shipped') else '{}'::jsonb end where col=p_col and id=p_record;
  return result;
end;
$$$statement$;
  stage := '010 step 18 - create or replace function public.inventory_document_guard';
  execute $statement$create or replace function public.inventory_document_guard() returns trigger
language plpgsql security definer set search_path=public as $$
begin
  if old.col in ('purchase_receives','packages','stock_adjustments','transfers') and old.data->>'inventoryPosted'='true' then raise exception 'Posted stock documents cannot be edited or deleted. Post a separate correcting stock transaction.'; end if;
  if tg_op='DELETE' and old.col='sales_orders' and exists(select 1 from public.records where col='packages' and data->>'orderId'=old.id) then raise exception 'This sales order has packages and must be retained.'; end if;
  if tg_op='DELETE' then return old; end if;
  if tg_op='UPDATE' and old.col='sales_orders' and exists(select 1 from public.records where col='packages' and data->>'orderId'=old.id and data->>'inventoryPosted'='true') and (new.data->>'qty' is distinct from old.data->>'qty' or new.data->>'unit' is distinct from old.data->>'unit' or new.data->>'itemId' is distinct from old.data->>'itemId' or new.data->>'clientId' is distinct from old.data->>'clientId') then raise exception 'A dispatched order cannot change its quantity, unit, variant or customer.'; end if;
  if new.col in ('purchase_receives','packages','stock_adjustments','transfers') and new.data->>'inventoryPosted'='true' and current_setting('gorpat.inventory_document',true) is distinct from new.id then raise exception 'Use Post to stock to mark a document posted.'; end if;
  return new;
end;
$$$statement$;
  stage := '010 step 19 - drop trigger if exists inventory_document_guard on public.records';
  execute $statement$drop trigger if exists inventory_document_guard on public.records$statement$;
  stage := '010 step 20 - create trigger inventory_document_guard before insert or update or delete on public.r';
  execute $statement$create trigger inventory_document_guard before insert or update or delete on public.records for each row execute function public.inventory_document_guard()$statement$;
  stage := '010 step 21 - revoke all on function public.post_inventory_document';
  execute $statement$revoke all on function public.post_inventory_document(text,text), public.inventory_document_guard() from public, anon, authenticated$statement$;
  stage := '010 step 22 - grant execute on function public.post_inventory_document';
  execute $statement$grant execute on function public.post_inventory_document(text,text) to authenticated$statement$;
  stage := '010 step 23 - create or replace function public.post_inventory_transfer';
  execute $statement$create or replace function public.post_inventory_transfer(p_record text) returns jsonb
language plpgsql security definer set search_path=public as $$
declare doc jsonb; source jsonb; destination jsonb; result jsonb; prefix text;
begin
  if not coalesce(public.can_write('stock'),false) or not coalesce(public.can_write('transfers'),false) then raise exception 'Editing stock and transfers is required.' using errcode='42501'; end if;
  select data into doc from public.records where col='transfers' and id=p_record for update;
  if not found then raise exception 'Transfer not found.'; end if;
  if doc->>'inventoryPosted'='true' then return jsonb_build_object('replayed',true); end if;
  if coalesce(doc->>'status','') not in ('Planned','In transit') then raise exception 'Only a planned or in-transit transfer can be posted.'; end if;
  perform 1 from public.records where col='stock' and id in (doc->>'stockId',doc->>'toStockId') order by id for update;
  select data into source from public.records where col='stock' and id=doc->>'stockId';
  select data into destination from public.records where col='stock' and id=doc->>'toStockId';
  if source is null or destination is null or doc->>'stockId'=doc->>'toStockId' then raise exception 'Choose separate source and destination stock batches.'; end if;
  if nullif(source->>'itemId','') is null or source->>'itemId' is distinct from destination->>'itemId' then raise exception 'Both batches must link to the same catalogue variant.'; end if;
  if coalesce(source->>'unit','pc') <> coalesce(destination->>'unit','pc') then raise exception 'Transfer stock units must match.'; end if;
  if nullif(source->>'warehouseId','') is null or nullif(destination->>'warehouseId','') is null or source->>'warehouseId'=destination->>'warehouseId' then raise exception 'Choose two different warehouses.'; end if;
  if doc->>'fromId' is distinct from source->>'warehouseId' or doc->>'toId' is distinct from destination->>'warehouseId' then raise exception 'Transfer warehouses must match both stock batches.'; end if;
  prefix:=substr(md5('transfer:'||p_record),1,30);
  result:=public.post_inventory('mv_'||prefix||'a',doc->>'stockId','Dispatch',(doc->>'qty')::numeric,doc->>'ref','Transfer out / '||p_record);
  result:=public.post_inventory('mv_'||prefix||'b',doc->>'toStockId','Receipt',(doc->>'qty')::numeric,doc->>'ref','Transfer in / '||p_record);
  perform set_config('gorpat.inventory_document',p_record,true);
  update public.records set data=doc||jsonb_build_object('inventoryPosted',true,'status','Completed','inventoryPostedAt',now()) where col='transfers' and id=p_record;
  return result;
end;
$$$statement$;
  stage := '010 step 24 - revoke all on function public.post_inventory_transfer';
  execute $statement$revoke all on function public.post_inventory_transfer(text) from public, anon, authenticated$statement$;
  stage := '010 step 25 - grant execute on function public.post_inventory_transfer';
  execute $statement$grant execute on function public.post_inventory_transfer(text) to authenticated$statement$;
  stage := '011 step 26 - create or replace function public.post_inventory_document';
  execute $statement$create or replace function public.post_inventory_document(p_col text, p_record text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare doc jsonb; s jsonb; kind text; amount numeric; result jsonb; marker text; sales_order jsonb; shipped numeric; order_line jsonb; line_id text;
begin
  if p_col not in ('purchase_receives','packages','stock_adjustments') or p_col is null then raise exception 'Unsupported stock document.'; end if;
  if not coalesce(public.can_write(p_col),false) or not coalesce(public.can_write('stock'),false) then raise exception 'Editing both this document and stock is required.' using errcode='42501'; end if;
  select data into doc from public.records where col=p_col and id=p_record for update;
  if not found then raise exception 'Document not found.'; end if;
  if doc->>'inventoryPosted'='true' then return jsonb_build_object('replayed',true); end if;
  select data into s from public.records where col='stock' and id=doc->>'stockId';
  if not found then raise exception 'Choose an exact stock batch on this document first.'; end if;
  if p_col='purchase_receives' then
    if doc->>'status' is distinct from 'Accepted' then raise exception 'Accept the receipt after inspection first.'; end if;
    kind:='Receipt'; amount:=(doc->>'qty')::numeric;
  elsif p_col='packages' then
    if doc->>'status' is distinct from 'Not shipped' then raise exception 'Only a not-shipped package can be dispatched. Existing shipped records must be reconciled separately.'; end if;
    kind:=case when doc->>'dispatchMode'='reserved' then 'Dispatch reserved' else 'Dispatch' end; amount:=(doc->>'qty')::numeric;
    select data into sales_order from public.records where col='sales_orders' and id=doc->>'orderId' for update;
    if not found or coalesce(sales_order->>'status','') not in ('Confirmed','Packed','Shipped') then raise exception 'Choose a confirmed sales order before dispatching a package.'; end if;
    if jsonb_typeof(sales_order->'items')='array' and jsonb_array_length(sales_order->'items')>0 then
      line_id:=nullif(doc->>'orderLineId','');
      if line_id is null and jsonb_array_length(sales_order->'items')=1 then line_id:=sales_order->'items'->0->>'id'; end if;
      select value into order_line from jsonb_array_elements(sales_order->'items') where value->>'id'=line_id;
      if order_line is null then raise exception 'Choose the exact sales order item line before dispatching.'; end if;
      if coalesce(order_line->>'unit','pc') <> coalesce(doc->>'unit','pc') then raise exception 'Package and sales order item units must match.'; end if;
      if nullif(order_line->>'itemId','') is not null and order_line->>'itemId' is distinct from s->>'itemId' then raise exception 'Package batch must match this sales order item variant.'; end if;
      select coalesce(sum((data->>'qty')::numeric),0) into shipped from public.records where col='packages' and data->>'orderId'=doc->>'orderId' and data->>'status' in ('Shipped','Delivered') and (data->>'orderLineId'=line_id or (nullif(data->>'orderLineId','') is null and (line_id='legacy' or jsonb_array_length(sales_order->'items')=1)));
      if (order_line->>'qty')::numeric is null or shipped+amount>(order_line->>'qty')::numeric then raise exception 'Package exceeds this sales order item remaining quantity.'; end if;
      doc:=doc||jsonb_build_object('orderLineId',line_id);
    else
    if coalesce(sales_order->>'unit','pc') <> coalesce(doc->>'unit','pc') then raise exception 'Package and sales order units must match.'; end if;
    if nullif(sales_order->>'itemId','') is not null and sales_order->>'itemId' is distinct from s->>'itemId' then raise exception 'Package batch must match the sales order catalogue variant.'; end if;
    select coalesce(sum((data->>'qty')::numeric),0) into shipped from public.records where col='packages' and data->>'orderId'=doc->>'orderId' and data->>'status' in ('Shipped','Delivered');
    if (sales_order->>'qty')::numeric is null or shipped+amount>(sales_order->>'qty')::numeric then raise exception 'Package exceeds the sales order remaining quantity.'; end if;
    end if;
  else
    amount:=(doc->>'delta')::numeric;
    kind:=case when amount>0 then 'Receipt' else 'Dispatch' end;
    amount:=abs(amount);
  end if;
  if p_col <> 'stock_adjustments' then
    if coalesce(doc->>'unit','pc') <> coalesce(s->>'unit',case when s->>'category'='Cladding / partition boards' then 'sheet' else 'pc' end) then raise exception 'Document unit must match the stock base unit. Enter base-unit quantities.'; end if;
    if doc->>'warehouseId' is distinct from s->>'warehouseId' then raise exception 'Document warehouse must match the stock batch.'; end if;
  end if;
  marker:='mv_'||substr(md5(p_col||':'||p_record),1,32);
  result:=public.post_inventory(marker,doc->>'stockId',kind,amount,doc->>'ref',coalesce(nullif(doc->>'reason',''),p_col)||' / '||p_record);
  perform set_config('gorpat.inventory_document',p_record,true);
  update public.records set data=doc||jsonb_build_object('inventoryPosted',true,'inventoryMovementId',marker,'inventoryPostedAt',now())||case when p_col='packages' then jsonb_build_object('status','Shipped') else '{}'::jsonb end where col=p_col and id=p_record;
  return result;
end $$$statement$;
  stage := '011 step 27 - create or replace function public.inventory_document_guard';
  execute $statement$create or replace function public.inventory_document_guard() returns trigger
language plpgsql security definer set search_path=public as $$
begin
  if old.col in ('purchase_receives','packages','stock_adjustments','transfers') and old.data->>'inventoryPosted'='true' then raise exception 'Posted stock documents cannot be edited or deleted. Post a separate correcting stock transaction.'; end if;
  if tg_op='DELETE' and old.col='sales_orders' and exists(select 1 from public.records where col='packages' and data->>'orderId'=old.id) then raise exception 'This sales order has packages and must be retained.'; end if;
  if tg_op='DELETE' then return old; end if;
  if tg_op='UPDATE' and old.col='sales_orders' and exists(select 1 from public.records where col='packages' and data->>'orderId'=old.id and data->>'inventoryPosted'='true') and (new.data->'items' is distinct from old.data->'items' or new.data->>'qty' is distinct from old.data->>'qty' or new.data->>'unit' is distinct from old.data->>'unit' or new.data->>'itemId' is distinct from old.data->>'itemId' or new.data->>'clientId' is distinct from old.data->>'clientId') then raise exception 'A dispatched order cannot change its quantity, unit, variant or customer.'; end if;
  if new.col in ('purchase_receives','packages','stock_adjustments','transfers') and new.data->>'inventoryPosted'='true' and current_setting('gorpat.inventory_document',true) is distinct from new.id then raise exception 'Use Post to stock to mark a document posted.'; end if;
  return new;
end $$$statement$;
  stage := '011 step 28 - revoke all on function public.post_inventory_document';
  execute $statement$revoke all on function public.post_inventory_document(text,text), public.inventory_document_guard() from public, anon, authenticated$statement$;
  stage := '011 step 29 - grant execute on function public.post_inventory_document';
  execute $statement$grant execute on function public.post_inventory_document(text,text) to authenticated$statement$;
  stage := '011 step 30 - create or replace function public.sales_order_lines_guard';
  execute $statement$create or replace function public.sales_order_lines_guard() returns trigger
language plpgsql security definer set search_path=public as $$
declare line jsonb; q numeric; p numeric; ids text[] := array[]::text[]; catalogue jsonb;
begin
  if new.col <> 'sales_orders' or new.data->'items' is null or new.data->'items'='null'::jsonb then return new; end if;
  if jsonb_typeof(new.data->'items') <> 'array' then raise exception 'Sale items must be a list.'; end if;
  if jsonb_array_length(new.data->'items') not between 1 and 100 then raise exception 'A sale must contain between 1 and 100 items.'; end if;
  for line in select value from jsonb_array_elements(new.data->'items') loop
    if nullif(btrim(line->>'id'),'') is null or line->>'id'=any(ids) then raise exception 'Each sale item needs a unique line reference.'; end if;
    ids:=array_append(ids,line->>'id'); q:=(line->>'qty')::numeric; p:=(line->>'rate')::numeric;
    if nullif(btrim(line->>'desc'),'') is null or q is null or p is null or q<=0 or p<0 or q::text in ('NaN','Infinity','-Infinity') or p::text in ('NaN','Infinity','-Infinity') or coalesce(line->>'unit','') not in ('pc','length','sheet','kg','ton','bundle','set','box','roll','m','m2') then raise exception 'Check each sale item description, quantity, unit and price.'; end if;
    if line->>'unit' in ('pc','length','sheet','bundle','set','box','roll') and q<>trunc(q) then raise exception 'This sale item unit requires whole quantities.'; end if;
    if nullif(line->>'itemId','') is not null then
      select data into catalogue from public.records where col='items' and id=line->>'itemId';
      if not found or coalesce(catalogue->>'unit','pc') is distinct from line->>'unit' then raise exception 'Sale item must match a catalogue variant and its base unit.'; end if;
    end if;
  end loop;
  return new;
end $$$statement$;
  stage := '011 step 31 - drop trigger if exists sales_order_lines_guard on public.records';
  execute $statement$drop trigger if exists sales_order_lines_guard on public.records$statement$;
  stage := '011 step 32 - create trigger sales_order_lines_guard before insert or update on public.records for ';
  execute $statement$create trigger sales_order_lines_guard before insert or update on public.records for each row execute function public.sales_order_lines_guard()$statement$;
  stage := '011 step 33 - revoke all on function public.sales_order_lines_guard';
  execute $statement$revoke all on function public.sales_order_lines_guard() from public, anon, authenticated$statement$;
  stage := 'Checking installation';
  if to_regclass('public.inventory_movements') is null
    or to_regprocedure('public.post_inventory(text,text,text,numeric,text,text)') is null
    or to_regprocedure('public.post_inventory_document(text,text)') is null
    or to_regprocedure('public.post_inventory_transfer(text)') is null
    or (select count(*) from pg_trigger where tgrelid='public.records'::regclass and tgenabled <> 'D'
        and tgname in ('zz_inventory_balance_guard','inventory_audit','inventory_document_guard','sales_order_lines_guard')) <> 4
  then raise exception 'Missing inventory functions or triggers.'; end if;
exception when others then
  get stacked diagnostics detail_text = pg_exception_detail, context_text = pg_exception_context;
  raise exception 'GORPAT failed at % [%] %', stage, sqlstate, sqlerrm using detail=concat_ws(' ',detail_text,context_text);
end;
$gorpat_install$;

select 'GORPAT 010 + 011 installed' as migration_status, current_setting('server_version') as postgres_version;
