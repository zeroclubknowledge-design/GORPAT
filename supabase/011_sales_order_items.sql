-- Run after 010_inventory_movements.sql. Existing orders and balances are unchanged.
begin;
create or replace function public.post_inventory_document(p_col text, p_record text) returns jsonb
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
end $$;
create or replace function public.inventory_document_guard() returns trigger
language plpgsql security definer set search_path=public as $$
begin
  if old.col in ('purchase_receives','packages','stock_adjustments','transfers') and old.data->>'inventoryPosted'='true' then raise exception 'Posted stock documents cannot be edited or deleted. Post a separate correcting stock transaction.'; end if;
  if tg_op='DELETE' and old.col='sales_orders' and exists(select 1 from public.records where col='packages' and data->>'orderId'=old.id) then raise exception 'This sales order has packages and must be retained.'; end if;
  if tg_op='DELETE' then return old; end if;
  if tg_op='UPDATE' and old.col='sales_orders' and exists(select 1 from public.records where col='packages' and data->>'orderId'=old.id and data->>'inventoryPosted'='true') and (new.data->'items' is distinct from old.data->'items' or new.data->>'qty' is distinct from old.data->>'qty' or new.data->>'unit' is distinct from old.data->>'unit' or new.data->>'itemId' is distinct from old.data->>'itemId' or new.data->>'clientId' is distinct from old.data->>'clientId') then raise exception 'A dispatched order cannot change its quantity, unit, variant or customer.'; end if;
  if new.col in ('purchase_receives','packages','stock_adjustments','transfers') and new.data->>'inventoryPosted'='true' and current_setting('gorpat.inventory_document',true) is distinct from new.id then raise exception 'Use Post to stock to mark a document posted.'; end if;
  return new;
end $$;

revoke all on function public.post_inventory_document(text,text), public.inventory_document_guard() from public, anon, authenticated;
grant execute on function public.post_inventory_document(text,text) to authenticated;
create or replace function public.sales_order_lines_guard() returns trigger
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
end $$;
drop trigger if exists sales_order_lines_guard on public.records;
create trigger sales_order_lines_guard before insert or update on public.records for each row execute function public.sales_order_lines_guard();
revoke all on function public.sales_order_lines_guard() from public, anon, authenticated;
commit;
