-- GORPAT migration 005: Trading workspace
-- Run after 004_items.sql. Transactional and safe to re-run.
-- Adds order, packing, receiving, bill and document registers.
-- Existing RLS and per-section edit rules continue to apply.
begin;

-- allow the new record type
alter table public.records drop constraint if exists records_col_check;
alter table public.records add constraint records_col_check check (col in (
  'clients','vendors','invoices','quotations','procurement','payments','expenses','enquiries',
  'deals','returns','credit_notes','warehouses','stock','transfers','deliveries','drivers',
  'cost_ledger','employees','attendance','payroll','items','sales_orders','packages','purchase_receives','bills','documents','stock_adjustments'));

-- items can be read by anyone who builds quotes, invoices, orders or stock
create or replace function public.can_read(c text) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare r text; a jsonb;
begin
  select role, access into r, a from public.staff where id = auth.uid();
  if r = 'Owner' then return true; end if;
  if r is distinct from 'Staff' then return false; end if;
  return public._lvl(a, public._sec(c)) >= 1
    or (c = 'clients' and greatest(public._lvl(a,'invoices'), public._lvl(a,'quotations'), public._lvl(a,'procurement'),
                                   public._lvl(a,'payments'), public._lvl(a,'returns'), public._lvl(a,'deliveries'), public._lvl(a,'deals'), public._lvl(a,'sales_orders'), public._lvl(a,'packages')) >= 1)
    or (c = 'vendors' and greatest(public._lvl(a,'procurement'), public._lvl(a,'expenses'), public._lvl(a,'stock'), public._lvl(a,'cost_ledger'), public._lvl(a,'bills')) >= 1)
    or (c in ('invoices', 'credit_notes') and greatest(public._lvl(a,'invoices'), public._lvl(a,'payments'), public._lvl(a,'reports'),
                                                     public._lvl(a,'returns'), public._lvl(a,'deliveries')) >= 1)
    or (c in ('payments', 'expenses', 'procurement', 'payroll') and public._lvl(a,'reports') >= 1)
    or (c = 'warehouses' and greatest(public._lvl(a,'stock'), public._lvl(a,'transfers'), public._lvl(a,'packages'), public._lvl(a,'purchase_receives'), public._lvl(a,'stock_adjustments')) >= 1)
    or (c = 'stock' and greatest(public._lvl(a,'warehouses'), public._lvl(a,'stock_adjustments')) >= 1)
    or (c = 'drivers' and public._lvl(a,'deliveries') >= 1)
    or (c = 'employees' and greatest(public._lvl(a,'attendance'), public._lvl(a,'payroll')) >= 1)
    or (c = 'items' and greatest(public._lvl(a,'quotations'), public._lvl(a,'invoices'), public._lvl(a,'procurement'),
                                 public._lvl(a,'stock'), public._lvl(a,'sales_orders'), public._lvl(a,'transfers'), public._lvl(a,'packages'), public._lvl(a,'purchase_receives')) >= 1)
    or (c = 'sales_orders' and public._lvl(a,'packages') >= 1)
    or (c = 'deliveries' and public._lvl(a,'packages') >= 1)
    or (c = 'procurement' and greatest(public._lvl(a,'purchase_receives'), public._lvl(a,'bills')) >= 1)
    or (c = 'expenses' and public._lvl(a,'bills') >= 1);
end $$;

-- accept trading workspace sections in each admin access map
create or replace function public.staff_guard() returns trigger
language plpgsql set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    new.id := old.id; new.created_at := old.created_at;
    if current_user in ('anon', 'authenticated') then
      new.email := old.email;
      if old.role = 'Owner' and new.role <> 'Owner' then
        raise exception 'The head admin role can only be transferred with make_head_admin() in the SQL Editor' using errcode = 'P0001';
      end if;
      if new.role = 'Owner' and old.role <> 'Owner' then
        raise exception 'There can only be one head admin' using errcode = 'P0001';
      end if;
    end if;
    new.access := coalesce((
      select jsonb_object_agg(k, v) from jsonb_each_text(coalesce(new.access, '{}'::jsonb)) as e(k, v)
      where k in ('clients','enquiries','deals','quotations','invoices','returns','payments','procurement','vendors',
                  'warehouses','stock','transfers','deliveries','drivers','expenses','cost_ledger','reports',
                  'employees','attendance','payroll','items','sales_orders','packages','purchase_receives','bills','documents','stock_adjustments')
        and v in ('none','view','edit')), '{}'::jsonb);
  end if;
  return new;
end $$;


commit;
