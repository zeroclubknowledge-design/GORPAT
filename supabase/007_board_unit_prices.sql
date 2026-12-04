-- =====================================================================
-- GORPAT migration 007: one unit price per board category; partition in Normal colours
-- Run AFTER 006_cladding_partition_boards.sql in Supabase → SQL Editor. Transactional and safe to re-run.
--
-- Changes to the Cladding / partition boards rules:
--   * Unit price belongs to a brand + type + category, not to each colour. A new colour (or a
--     colour moved to another category) automatically takes that category's current price;
--     the price is changed for the whole category at once from its card.
--   * Partition boards are recorded per colour like cladding, in the Normal colours category
--     only, sharing one unit price. (Previously one partition record per brand.)
--   * Existing partition records are moved to Normal colours. A partition record without a
--     colour gets "Colour not specified" so it can be renamed on the page; nothing is invented.
--   * Unchanged: brands, Ella has no partition, cladding categories, no duplicate colour within
--     a brand + type + category, whole non-negative quantities, value = quantity × unit price.
-- Rules are mirrored in assets/js/boards.js (tested in tests/boards.test.cjs).
-- =====================================================================
begin;

create or replace function public.cladding_boards_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  d jsonb := new.data;
  b text; t text; c text; f text; q numeric; p numeric; inherited numeric;
begin
  if new.col <> 'stock' or coalesce(d->>'category', '') <> 'Cladding / partition boards' then
    return new;
  end if;

  -- older stock records in this category that were never given a board type stay editable as they are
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

  -- serialise writes per brand so the checks below cannot race
  perform pg_advisory_xact_lock(hashtext('gt_wall_boards_' || b));

  if exists (
      select 1 from public.records r
      where r.col = 'stock' and r.id <> new.id
        and r.data->>'category' = 'Cladding / partition boards'
        and r.data->>'brand' = b and r.data->>'boardType' = t
        and r.data->>'boardCategory' = c
        and lower(regexp_replace(btrim(coalesce(r.data->>'finish', '')), '\s+', ' ', 'g')) = lower(f)) then
    raise exception '% % % already lists "%". Edit that row instead.', b, lower(t), lower(c), f using errcode = 'P0001';
  end if;

  -- a new colour, or a colour moved into another category, takes that category's current price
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
end $$;

drop trigger if exists records_cladding_boards on public.records;
create trigger records_cladding_boards before insert or update on public.records
  for each row execute function public.cladding_boards_guard();

-- existing partition records: one per brand before, now colours in Normal colours
update public.records
   set data = data || jsonb_build_object(
         'boardCategory', 'Normal colours',
         'finish', case when btrim(coalesce(data->>'finish', '')) = '' then 'Colour not specified' else data->>'finish' end)
 where col = 'stock'
   and data->>'category' = 'Cladding / partition boards'
   and data->>'boardType' = 'Partition'
   and (data->>'boardCategory' is distinct from 'Normal colours' or btrim(coalesce(data->>'finish', '')) = '');

-- function permissions (re-applied because a function was replaced)
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.submit_quote(jsonb), public.submit_enquiry(jsonb), public.needs_setup() to anon, authenticated;
grant execute on function public.my_role(), public.can_read(text), public.can_write(text), public.clear_records() to authenticated;

commit;
