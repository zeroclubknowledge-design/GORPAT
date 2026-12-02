-- =====================================================================
-- GORPAT migration 006: Cladding / partition boards (cladding and partitioning board inventory)
-- Run AFTER 005_trading_workspace.sql in Supabase → SQL Editor. Transactional and safe to re-run.
-- If you already ran the earlier 006_wall_boards.sql, run this file too: it replaces it.
--
-- Board inventory is stored in the existing "stock" record type with
--   category = 'Cladding / partition boards'
-- so it keeps the existing Stock & batches access rules, timestamps (created_at / updated_at)
-- and audit log. This migration adds the business rules the database must never let slip:
--   * brands: Tinong, Rong Tai (local) and Ella (foreign)
--   * Tinong and Rong Tai have Cladding and Partition; Ella has Cladding only
--   * cladding categories per brand (Tinong / Rong Tai: Normal colours, Mirror colours,
--     Special finishes; Ella: Normal, Brushed, Formica, Mirror, Exclusive colours)
--   * one partition record per brand (partition boards share one unit price)
--   * no duplicate colour / finish within a brand's cladding category
--   * quantities are whole numbers of sheets, zero or more; unit prices zero or more
--   * stock value is always quantity × unit price, calculated here, never typed in
-- Rules are mirrored in assets/js/boards.js (tested in tests/boards.test.cjs).
-- =====================================================================
begin;

create or replace function public.cladding_boards_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  d jsonb := new.data;
  b text; t text; c text; f text; q numeric; p numeric;
begin
  if new.col <> 'stock' or coalesce(d->>'category', '') <> 'Cladding / partition boards' then
    return new;
  end if;

  -- older stock records in this category that were never given a board type stay editable as they are;
  -- new records (and any record that has a board type) must follow every rule below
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

  if t = 'Cladding' then
    if (b = 'Ella' and c not in ('Normal colours', 'Brushed colours', 'Formica colours', 'Mirror colours', 'Exclusive colours'))
       or (b <> 'Ella' and c not in ('Normal colours', 'Mirror colours', 'Special finishes'))
       or c is null then
      raise exception 'Choose a % cladding category.', b using errcode = 'P0001';
    end if;
    if f = '' then
      raise exception 'Enter the colour or finish.' using errcode = 'P0001';
    end if;
  else
    c := 'Partition';
    f := '';
  end if;

  begin
    q := (d->>'qty')::numeric;
    p := (d->>'unitCost')::numeric;
  exception when others then
    raise exception 'Quantity and unit price must be numbers.' using errcode = 'P0001';
  end;
  if q is null or q < 0 or q <> trunc(q) then
    raise exception 'Quantity must be a whole number of board sheets, zero or more.' using errcode = 'P0001';
  end if;
  if p is null or p < 0 then
    raise exception 'Unit price must be a number, zero or more.' using errcode = 'P0001';
  end if;

  -- serialise writes per brand so the uniqueness checks below cannot race
  perform pg_advisory_xact_lock(hashtext('gt_wall_boards_' || b));

  if t = 'Partition' and exists (
      select 1 from public.records r
      where r.col = 'stock' and r.id <> new.id
        and r.data->>'category' = 'Cladding / partition boards'
        and r.data->>'brand' = b and r.data->>'boardType' = 'Partition') then
    raise exception '% already has a partition stock record. Edit it in the Partition section instead.', b using errcode = 'P0001';
  end if;
  if t = 'Cladding' and exists (
      select 1 from public.records r
      where r.col = 'stock' and r.id <> new.id
        and r.data->>'category' = 'Cladding / partition boards'
        and r.data->>'brand' = b and r.data->>'boardType' = 'Cladding'
        and r.data->>'boardCategory' = c
        and lower(regexp_replace(btrim(coalesce(r.data->>'finish', '')), '\s+', ' ', 'g')) = lower(f)) then
    raise exception '% % already lists "%". Edit that row instead.', b, lower(c), f using errcode = 'P0001';
  end if;

  new.data := d || jsonb_build_object(
    'boardCategory', c, 'finish', f, 'qty', q, 'unitCost', p,
    'value', q * p,                                   -- calculated stock value
    'item', b || ' ' || t || case when f <> '' then ' — ' || f else ' boards' end);
  return new;
end $$;

-- replace the earlier version of this rule, which was attached to the wrong stock category
drop trigger if exists records_wall_boards on public.records;
drop function if exists public.wall_boards_guard();
drop trigger if exists records_cladding_boards on public.records;
create trigger records_cladding_boards before insert or update on public.records
  for each row execute function public.cladding_boards_guard();

-- move any board records saved under the wrong category by the earlier version
-- (only rows created by the board page, which always have a boardType; other
-- "Wall decorative boards & panels" stock is left untouched)
update public.records
   set data = jsonb_set(data, '{category}', to_jsonb('Cladding / partition boards'::text))
 where col = 'stock'
   and data->>'category' = 'Wall decorative boards & panels'
   and data->>'boardType' in ('Cladding', 'Partition');

-- function permissions (re-applied because a function was created)
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.submit_quote(jsonb), public.submit_enquiry(jsonb), public.needs_setup() to anon, authenticated;
grant execute on function public.my_role(), public.can_read(text), public.can_write(text), public.clear_records() to authenticated;

commit;
