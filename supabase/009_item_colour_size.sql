-- =====================================================================
-- GORPAT migration 009: separate Colour and Size / type on items
-- Run in Supabase -> SQL Editor (after 008). Transactional and safe to re-run.
--
-- 008 kept sizes in the colour field ("10x½", "Big", "Foreign", "B-1500"). The Items page now
-- has a Colour column (picked from the Tinong NT and JX colour charts, or a plain colour) and a
-- separate Size / type column. This moves every value that is not a colour (it contains a digit,
-- or is Big / Medium / Small / Local / Foreign) from "colour" into "size".
-- Real colours (Black, Silver, Gold, White, Cream, Transparent, B/W, Brown) stay where they are.
-- Length, weight per piece and pieces per ton are NOT deleted: they are only hidden from the
-- Items page, and aluminium stock still uses them for tonnage.
-- =====================================================================
begin;

update public.records
set data = (data - 'colour') || jsonb_build_object('size', data->>'colour')
where col = 'items'
  and coalesce(data->>'colour', '') <> ''
  and coalesce(data->>'size', '') = ''
  and (data->>'colour' ~ '[0-9]' or lower(trim(data->>'colour')) in ('big', 'medium', 'small', 'local', 'foreign'))
  and data->>'colour' !~* '^(NT[0-9]{2}|JX-?[0-9]{4}) ';

commit;
