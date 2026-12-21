-- Apply after 011 or the combined 010/011 installer. Does not repost historical records.
begin;
do $check$
begin
  if to_regprocedure('public.sales_order_lines_guard()') is null then
    raise exception 'Install 010 and 011 first, or use GORPAT_repair_010_011.sql.';
  end if;
end;
$check$;

create index if not exists gorpat_receipts_po on public.records ((data->>'purchaseId')) where col='purchase_receives';
create index if not exists gorpat_return_package on public.records ((data->>'packageId')) where col='returns';
create index if not exists gorpat_packages_order on public.records ((data->>'orderId')) where col='packages';
create index if not exists gorpat_history_date on public.inventory_movements (created_at desc,id desc);

create or replace function public.inventory_controls() returns trigger
language plpgsql security definer set search_path=public,pg_temp as $guard$
declare
  doc jsonb; batch jsonb; line jsonb; received numeric; line_key text; ids text[] := '{}';
begin
  if tg_op='DELETE' then
    if old.col='cost_ledger' and old.data ? 'stockId' then raise exception 'Stock cost history is read-only.'; end if;
    if old.col='sales_orders' and exists(select 1 from public.records where col='invoices' and data->>'salesOrderId'=old.id) then raise exception 'This order is linked to an invoice.'; end if;
    if old.col='warehouses' and exists(select 1 from public.records where col='stock' and data->>'warehouseId'=old.id) then
      raise exception 'This warehouse still has stock batches.';
    elsif old.col='procurement' and exists(select 1 from public.records where col='purchase_receives' and data->>'purchaseId'=old.id) then
      raise exception 'Retain the purchase order linked to these receipts.';
    elsif old.col='returns' and old.data->>'inventoryPosted'='true' then
      raise exception 'A posted return cannot be deleted.';
    end if;
    return old;
  end if;
  if tg_op='UPDATE' and old.col='cost_ledger' and old.data ? 'stockId' then raise exception 'Stock cost history is read-only.'; end if;
  if new.col in ('sales_orders','procurement','purchase_receives','packages','stock_adjustments','returns','transfers')
    and (tg_op='INSERT' or new.data->>'ref' is distinct from old.data->>'ref') and nullif(trim(new.data->>'ref'),'') is not null then
    perform pg_advisory_xact_lock(hashtext(new.col||lower(trim(new.data->>'ref'))));
    if exists(select 1 from public.records where col=new.col and id<>new.id and lower(trim(data->>'ref'))=lower(trim(new.data->>'ref'))) then
      raise exception 'That reference was already used. Refresh and choose another.';
    end if;
  end if;
  if new.col='invoices' and nullif(new.data->>'salesOrderId','') is not null then
    perform pg_advisory_xact_lock(hashtext('invoice:'||(new.data->>'salesOrderId')));
    if exists(select 1 from public.records where col='invoices' and id<>new.id and data->>'salesOrderId'=new.data->>'salesOrderId') then raise exception 'This order already has an invoice.'; end if;
    if not exists(select 1 from public.records where col='sales_orders' and id=new.data->>'salesOrderId' and data->>'clientId'=new.data->>'clientId') then raise exception 'Invoice customer must match the order.'; end if;
  end if;
  if new.col='items' and nullif(trim(new.data->>'barcode'),'') is not null and (tg_op='INSERT' or new.data->>'barcode' is distinct from old.data->>'barcode') then
    perform pg_advisory_xact_lock(hashtext('barcode:'||lower(trim(new.data->>'barcode'))));
    if exists(select 1 from public.records where col='items' and id<>new.id and lower(trim(data->>'barcode'))=lower(trim(new.data->>'barcode'))) then raise exception 'Barcode already assigned to another variant.'; end if;
  end if;
  if new.col='packages' and new.data->>'status' in ('Shipped','Delivered') and new.data->>'inventoryPosted' is distinct from 'true'
    and (tg_op='INSERT' or old.data->>'status' is distinct from new.data->>'status') then raise exception 'Use Dispatch stock to post the package.'; end if;
  if new.col='transfers' and new.data->>'status'='Completed' and new.data->>'inventoryPosted' is distinct from 'true'
    and (tg_op='INSERT' or old.data->>'status' is distinct from 'Completed') then raise exception 'Use Post to stock to complete a transfer.'; end if;
  if new.col='stock' then
    if tg_op='UPDATE' and (new.data->'lastMovement' is distinct from old.data->'lastMovement'
      or coalesce((new.data->>'qty')::numeric,0)<>coalesce((old.data->>'qty')::numeric,0)
      or coalesce((new.data->>'damagedQty')::numeric,0)<>coalesce((old.data->>'damagedQty')::numeric,0)
      or coalesce((new.data->>'reservedQty')::numeric,0)<>coalesce((old.data->>'reservedQty')::numeric,0))
      and (nullif(current_setting('gorpat.inventory_operation',true),'') is null
        or current_setting('gorpat.inventory_operation',true) is distinct from new.data->'lastMovement'->>'id'
        or new.data->'lastMovement' is not distinct from old.data->'lastMovement') then
      raise exception 'Stock changed. Refresh and use Receive / issue stock for balance changes.';
    end if;
    if tg_op='UPDATE' and new.data->'lastMovement' is distinct from old.data->'lastMovement'
      and new.data->'lastMovement'->>'kind' in ('Reserve','Dispatch','Dispatch reserved')
      and nullif(new.data->>'expiry','')::date < (now() at time zone 'Africa/Lagos')::date
      then
      raise exception 'Expired stock cannot be reserved or dispatched. Record a count or write-off.';
    end if;
  elsif new.col='returns' then
    if tg_op='UPDATE' and old.data->>'inventoryPosted'='true' then raise exception 'Posted returns are locked.'; end if;
    if new.data->>'inventoryPosted'='true' and current_setting('gorpat.return_id',true) is distinct from new.id then raise exception 'Use Post to stock for returns.'; end if;
  elsif new.col='procurement' then
    if tg_op='UPDATE' and exists(select 1 from public.records where col='purchase_receives' and data->>'purchaseId'=old.id and data->>'inventoryPosted'='true')
      and (new.data - array['status','notes'] is distinct from old.data - array['status','notes'] or new.data->>'status' in ('Cancelled','Sourcing')) then
      raise exception 'Received purchase orders retain their supplier, items and quantities.';
    end if;
    if new.data ? 'items' then
      if jsonb_array_length(new.data->'items') not between 1 and 100 then raise exception 'Enter 1 to 100 purchase lines.'; end if;
      for line in select value from jsonb_array_elements(new.data->'items') loop
        if nullif(line->>'id','') is null or line->>'id'=any(ids) or nullif(trim(line->>'desc'),'') is null
          or jsonb_typeof(line->'qty') is distinct from 'number' or jsonb_typeof(line->'rate') is distinct from 'number'
          or (line->>'qty')::numeric<=0 or (line->>'rate')::numeric<0 or nullif(line->>'unit','') is null then raise exception 'Invalid purchase order line.'; end if;
        ids:=array_append(ids,line->>'id');
        if nullif(line->>'itemId','') is not null and not exists(select 1 from public.records where col='items' and id=line->>'itemId' and coalesce(data->>'unit','pc')=line->>'unit') then raise exception 'Purchase unit must match the catalogue.'; end if;
      end loop;
    end if;
  elsif new.col='purchase_receives' and new.data->>'inventoryPosted'='true' then
    select data into doc from public.records where col='procurement' and id=new.data->>'purchaseId' for update;
    if not found or coalesce(doc->>'status','') not in ('Ordered','In transit','Delivered') then raise exception 'Select an ordered purchase before receiving goods.'; end if;
    select data into batch from public.records where col='stock' and id=new.data->>'stockId';
    if nullif(new.data->>'batch','') is not null and new.data->>'batch' is distinct from batch->>'batch' then raise exception 'Receipt batch number does not match the selected stock.'; end if;
    if nullif(batch->>'vendorId','') is not null and nullif(doc->>'vendorId','') is not null and batch->>'vendorId'<>doc->>'vendorId' then raise exception 'The batch belongs to another supplier.'; end if;
    if doc ? 'items' and (nullif(batch->>'warehouseId','') is null or nullif(doc->>'vendorId','') is null) then raise exception 'Assign a supplier and receiving warehouse.'; end if;
    line_key:='legacy';
    line:=doc;
    if doc ? 'items' then
      line_key:=new.data->>'orderLineId';
      select value into line from jsonb_array_elements(doc->'items') where value->>'id'=line_key;
      if not found then raise exception 'Select a purchase order line.'; end if;
    end if;
    if nullif(line->>'itemId','') is not null and line->>'itemId' is distinct from batch->>'itemId' then raise exception 'Receipt does not match the ordered variant.'; end if;
    if nullif(line->>'unit','') is not null and line->>'unit' is distinct from new.data->>'unit' then raise exception 'Receipt does not match the ordered unit.'; end if;
    select coalesce(sum((data->>'qty')::numeric),0) into received from public.records where col='purchase_receives'
      and data->>'purchaseId'=new.data->>'purchaseId' and data->>'inventoryPosted'='true' and id<>new.id and coalesce(nullif(data->>'orderLineId',''),'legacy')=line_key;
    if line->>'rate' is not null then
      new.data:=new.data||jsonb_build_object('receivedCost',(line->>'rate')::numeric,'receivedValue',(line->>'rate')::numeric*(new.data->>'qty')::numeric);
    end if;
    if received+(new.data->>'qty')::numeric > coalesce((line->>'qty')::numeric,0) then raise exception 'Receipt exceeds the remaining purchase quantity.'; end if;
  end if;
  return new;
end;
$guard$;
drop trigger if exists gorpat_inventory_controls on public.records;
create trigger gorpat_inventory_controls before insert or update or delete on public.records for each row execute function public.inventory_controls();

create or replace function public.post_inventory_return(p_record text) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $return$
declare doc jsonb; pkg jsonb; sale jsonb; batch jsonb; returned numeric; amount numeric; marker text; outcome jsonb;
begin
  if not coalesce(public.can_write('returns') and public.can_write('stock') and public.can_read('packages'),false) then
    raise exception 'Posting a return requires Returns and Stock edit access and Packages view access.' using errcode='42501';
  end if;
  select data into doc from public.records where col='returns' and id=p_record for update;
  if not found then raise exception 'Return not found.'; end if;
  if doc->>'inventoryPosted'='true' then return jsonb_build_object('replayed',true); end if;
  if coalesce(doc->>'status','') not in ('Approved','Credited') or coalesce(doc->>'condition','') not in ('Saleable','Damaged') then raise exception 'Approve the return and record its condition first.'; end if;
  select data into pkg from public.records where col='packages' and id=doc->>'packageId' for update;
  if not found or pkg->>'inventoryPosted' is distinct from 'true' then raise exception 'Select the original posted dispatch.'; end if;
  select data into sale from public.records where col='sales_orders' and id=pkg->>'orderId';
  if not found or nullif(sale->>'clientId','') is null or sale->>'clientId' is distinct from doc->>'clientId' then raise exception 'Return customer must match the original sale.'; end if;
  if nullif(doc->>'invoiceId','') is not null and not exists(select 1 from public.records where col='invoices' and id=doc->>'invoiceId' and data->>'clientId'=doc->>'clientId') then raise exception 'Invoice must belong to this customer.'; end if;
  select data into batch from public.records where col='stock' and id=pkg->>'stockId' for update;
  if not found or pkg->>'warehouseId' is distinct from batch->>'warehouseId' or pkg->>'unit' is distinct from coalesce(batch->>'unit',case when batch->>'boardType' is not null then 'sheet' else 'pc' end) then raise exception 'Original stock location or unit changed.'; end if;
  if exists(select 1 from public.inventory_movements where id=pkg->>'inventoryMovementId' and snapshot->>'itemId' is distinct from batch->>'itemId') then raise exception 'Original batch variant changed.'; end if;
  amount:=(doc->>'qty')::numeric;
  select coalesce(sum((data->>'qty')::numeric),0) into returned from public.records where col='returns' and data->>'packageId'=doc->>'packageId' and data->>'inventoryPosted'='true';
  if amount+returned>(pkg->>'qty')::numeric then raise exception 'Return exceeds the quantity dispatched.'; end if;
  marker:='mv_'||md5('return:'||p_record);
  outcome:=public.post_inventory(marker,pkg->>'stockId','Receipt',amount,doc->>'ref','Customer return / '||(pkg->>'ref'));
  if doc->>'condition'='Damaged' then
    outcome:=public.post_inventory(marker||'d',pkg->>'stockId','Damage count',amount+coalesce((batch->>'damagedQty')::numeric,0),doc->>'ref','Returned damaged goods');
  end if;
  perform set_config('gorpat.return_id',p_record,true);
  update public.records set data=doc||jsonb_build_object('inventoryPosted',true,'stockId',pkg->>'stockId','item',pkg->>'item','unit',pkg->>'unit','inventoryMovementId',marker,'inventoryPostedAt',now()) where col='returns' and id=p_record;
  return outcome;
end;
$return$;
revoke all on function public.inventory_controls(),public.post_inventory_return(text) from public,anon,authenticated;
grant execute on function public.post_inventory_return(text) to authenticated;
-- Keep cost changes and their ledger entries in the same transaction.
create or replace function public.inventory_cost_entry() returns trigger
language plpgsql security definer set search_path=public,pg_temp as $cost$
begin
  if new.col='stock' and coalesce((old.data->>'unitCost')::numeric,0)<>coalesce((new.data->>'unitCost')::numeric,0) then
    insert into public.records(col,id,data) values('cost_ledger','co_'||replace(gen_random_uuid()::text,'-',''),
      jsonb_build_object('date',(now() at time zone 'Africa/Lagos')::date,'item',new.data->>'item','stockId',new.id,
      'vendorId',new.data->>'vendorId','change','Revalued','oldCost',coalesce((old.data->>'unitCost')::numeric,0),
      'newCost',coalesce((new.data->>'unitCost')::numeric,0),'reason','Stock valuation / '||coalesce(nullif(new.data->>'batch',''),new.id)));
  end if;
  return new;
end;
$cost$;
drop trigger if exists gorpat_inventory_cost on public.records;
create trigger gorpat_inventory_cost after update on public.records for each row execute function public.inventory_cost_entry();
revoke all on function public.inventory_cost_entry() from public,anon,authenticated;
-- Reject physical counts based on an earlier balance, including after another staff member posts.
create or replace function public.post_inventory_count(p_id text,p_stock text,p_kind text,p_quantity numeric,p_reference text,p_reason text,p_previous text)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $count$
declare current_marker text;
begin
  if not coalesce(public.can_write('stock'),false) then raise exception 'Stock edit access required.' using errcode='42501'; end if;
  if p_kind not in ('Count','Damage count') then raise exception 'Choose a count operation.'; end if;
  perform pg_advisory_xact_lock(hashtext(p_id));
  select coalesce(data->'lastMovement'->>'id','') into current_marker from public.records where col='stock' and id=p_stock for update;
  if not found then raise exception 'Stock batch not found.'; end if;
  if current_marker is distinct from p_previous and not exists(select 1 from public.inventory_movements where id=p_id) then
    raise exception 'Stock moved during this count. Refresh and recount before posting.';
  end if;
  return public.post_inventory(p_id,p_stock,p_kind,p_quantity,p_reference,p_reason);
end;
$count$;
revoke all on function public.post_inventory_count(text,text,text,numeric,text,text,text) from public,anon,authenticated;
grant execute on function public.post_inventory_count(text,text,text,numeric,text,text,text) to authenticated;
commit;
select '012 inventory controls installed' as migration_status;
