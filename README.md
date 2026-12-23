# Gorpat Trading Limited — website and admin

**Inventory upgrade** — After 010 and 011 (or the combined repair), apply [012_inventory_controls.sql](supabase/012_inventory_controls.sql) before deploying this version. See the [inventory audit and operating guide](docs/GORPAT_INVENTORY_GUIDE.md) for purchasing, returns, counts, warehouse filters, order invoicing and remaining limitations.


Public website plus a staff admin dashboard (clients, procurement, invoices, quotations, expenses, payments, vendors, reports), backed by **Supabase** (Postgres database + sign-in). The site itself is plain HTML/CSS/JS with no build step and no libraries, so it can be hosted for free on GitHub Pages.

| Path | What it is |
|---|---|
| `index.html` | Public website |
| `admin/` | Admin dashboard (staff sign-in) |
| `assets/js/config.js` | Supabase project URL and **public** anon key |
| `assets/js/store.js` | Talks to Supabase (database + auth) |
| `supabase/schema.sql` | Tables, roles and security rules — run once in the Supabase SQL Editor |
| `assets/logo-*.svg`, `assets/mark*.svg` | Vector logo extracted from the brand PDF |

## First-time setup

1. In Supabase → **SQL Editor** → New query, paste all of `supabase/schema.sql` and **Run**.
2. Run `supabase/002_head_admin_access.sql`, then `select public.make_head_admin('you@example.com');` with your email (see below).
3. In Supabase → **Authentication → URL Configuration**:
   - **Site URL**: `https://zeroclubknowledge-design.github.io/GORPAT/admin/`
   - **Redirect URLs**: add the same URL (and `http://localhost:5520/admin/` for local testing).

   This makes the confirmation and password-reset emails link back to the admin.
4. In the admin, open **Account → Business settings** and enter your real bank details (they print on invoices).

## Head admin and admin access

Run `supabase/002_head_admin_access.sql` in the SQL Editor (after `schema.sql`), then make yourself head admin:

```sql
select public.make_head_admin('you@example.com');
```

- There is exactly **one head admin**. Only the head admin approves new admins, sets what each admin can access, and changes settings. The role can only be transferred by running `make_head_admin` again in the SQL Editor.
- New admins open the admin page, choose **Request admin access**, and confirm their email. They wait with no access until the head admin reviews them under **Account → Admins**.
- For each admin, the head admin sets every section to **No access**, **View** or **Edit**: Clients, Website enquiries, Procurement, Quotations, Invoices, Payments, Expenses, Vendors, Reports. Presets (Full access, Procurement, Finance, View only) fill the grid in one tap. Set an admin to **Disabled** to remove all access.
- These limits are enforced in the database (Row Level Security), not just hidden in the menu.

## Items catalogue

**Items** (top of the sidebar) is the product catalogue: aluminium profiles with code, brand, gauge, length, weight per piece and pieces per ton, grouped into categories (Tracks & jambs, Mullions & transoms, Beads, EBM system, Ghana system, Angles & sub frames, and more). Filter by category and brand, search, add or edit items, or **Import spreadsheet** (.xlsx or .csv with a Code column; items already in the catalogue are skipped). Catalogue items are suggested when adding lines to quotations and invoices, and in Stock & batches.

Run `supabase/004_items.sql` in the SQL Editor (after 003). It adds the Items section and registers the 314 profiles from QUANTITY TABLE.xlsx. It is safe to re-run. "Delete all records" and "Load demo data" keep the catalogue.

## Item categories

**Items → Item categories** opens a dropdown in the sidebar with the same categories as the inventory (Aluminium materials, Accessories, Cladding / partition boards, Wall decorative boards & panels, Wrought iron, Electrical / electronic items). Each one opens its own page of sub-categories:

- **Aluminium materials**: the catalogue profile categories (Angles & sub frames, Beads, Tracks & jambs, …). Opening one lists those items.
- **Cladding / partition boards**: the board pricing categories (cladding categories per brand and Partition: Normal colours), opening the matching brand page of the board inventory.
- **Other categories**: the sub-categories of the catalogue items placed in that category. Each item has a **Category group** field. Existing items count as Aluminium materials, and a new item added from a category page starts in that category.

No SQL migration is needed.

**Accessories catalogue:** run `supabase/008_accessories_items.sql` in the SQL Editor to add the 218 accessories transcribed from the handwritten UNIT stock books (screws, compasses and stoppers, brushes, rollers, handles, keys and locks, hinges and closers, rubbers, drill bits, nets, handrail fittings and glass accessories). Each item has its name and its colour / size in separate fields (Name "Door key", Colour "Black"), shown in the Colour / size column of the Items page; the stock-book pages are kept in the notes. If an earlier version of the file was already run, re-running it splits those names into name and colour. Items that already exist with the same name or code are skipped, and re-running adds nothing twice.

**Colours:** the Items page has a Colour column (with a small swatch) and a separate Size / type column; Length, Wt/pc and Pcs/ton are no longer shown there (aluminium stock still records them for tonnage). The colour box on the item form suggests plain colours plus every colour from the Tinong chart (NT01–NT57) and the JX chart printed under the Ella Bond and GORPAT covers (JX-8801–JX-8894); the list is in `assets/js/colours.js`. The board form suggests the Tinong chart for Tinong and the JX chart for Ella. Run `supabase/009_item_colour_size.sql` once to move the sizes that 008 put in the colour field (10x½, Big, Foreign, …) into Size / type.

## Cladding / partition boards

**Inventory → Stock & batches → Cladding / partition boards** is a dedicated board inventory page:

- **General overview**: total board sheets, total stock value, stock value per brand, a breakdown card per brand, and cross-brand totals (cladding = Tinong + Rong Tai + Ella; partition = Tinong + Rong Tai; inventory = all three).
- **Cladding / Partition switch**: Tinong and Rong Tai have a rounded switch at the top of their section that flips between their cladding and partition inventory, so only one is shown at a time.
- **Local boards: Tinong and Rong Tai**: Tinong cladding has Normal, Mirror, Brushed and Formica colours (older stock under Special finishes still shows until it is moved) with its 57 chart colours shown like Ella's; Rong Tai cladding has Normal colours, Mirror colours and Special finishes; partition in Normal colours only. The brand total is cladding + partition.
- **Foreign boards: Ella**: cladding only, in five categories (Normal, Brushed, Formica, Mirror, Special colours; the database stores Special as `Exclusive colours`). There is no partition switch. The Ella page and the Items page show all 72 chart colours, sorted into these categories in `assets/js/colours.js`; a colour without a stock record shows no stock until it is added.
- **One unit price per category**: every colour in a category shares that category's unit price. Use **Edit unit price** on the category card to change it for all its colours at once; new colours take the category price automatically, so the Add board stock form only asks for the colour and quantity.
- Add, edit and delete stock (with confirmation), category filter, search, Excel export of the current view.
- Every figure is calculated from the records (quantity x unit price); nothing is typed in by hand. Rules and calculations live in `assets/js/boards.js` (tests: `tests/boards.test.cjs`).

Run `supabase/006_cladding_partition_boards.sql` in the SQL Editor (after 005; it also replaces the earlier `006_wall_boards.sql` if that was run), then `supabase/007_board_unit_prices.sql`, and after 012 `supabase/013_tinong_board_categories.sql` (Tinong Brushed and Formica categories). Board records are stored as Stock & batches records (category "Cladding / partition boards"), so they keep the existing Stock access rules, timestamps and audit log. The database enforces the brand, type, category, partition-in-Normal-colours, no-duplicate-colour and non-negative whole-quantity rules, gives new colours their category's price and stores each row's calculated value. Migration 007 moves existing partition records into Normal colours; a partition record without a colour is named "Colour not specified" so it can be renamed on the page.

Older stock records already in the category without a brand or board type are listed in a notice on the page (not counted in totals) and can be converted by opening them.

To be confirmed by the business owner: real unit prices and quantities (none are pre-filled), the exact spelling of the brand names, the colour list for each category, whether partition boards ever need sizes, and whether cladding also needs board sizes or thicknesses.

## Admin modules

### Trading workspace update

**Excel downloads:** Head admins and admins with permission to view a page can choose **Export Excel** to download a standard `.xlsx` workbook. Table exports follow the current category, search and period filters. Reports include exact numeric financial results and supporting worksheets (P&L, cash flow, VAT, ageing, monthly collections and expenses). Invoice and quotation exports include line items; an open sales document can also be exported directly. Attendance uses the selected day and payroll uses the selected run. Catalogue, warehouse, pipeline and operational records can also be downloaded. Workbooks include labels, currency and export timestamp, numeric values, frozen headings and filters; they can be shared and opened separately in Excel. Exports run locally in the browser and never include authentication tokens or admin account settings. Downloaded files are snapshots; editing them does not sync back to GORPAT. Existing catalogue spreadsheet import remains separate. No SQL migration is needed for downloads.

**Aluminium stock:** Inventory > Stock & batches > Aluminium materials has its own profile ledger (code, brand, gauge, name, length, weight per piece, pieces per ton, quantity in pieces and tons, price per ton, value and remark). Catalogue profiles can fill the entry form, or profiles can be entered manually. Tons use `pieces × kg per piece / 1000`; pieces per ton is used if weight is missing. Damage is recorded separately and remains included in pieces on hand. Reorder thresholds are entered per batch. Editing the summary valuation or price applies one rate to all aluminium batches and updates their per-piece costs for the general stock overview. The buttons work even before any stock exists: the price per ton is then saved as the default rate for new batches (head admin / settings access). Batches without a weight keep the new price and are valued once their weight is added. Different per-profile rates can be entered in the batch forms.

The stock categories and aluminium fields use the existing JSON stock records, so this update needs no additional SQL migration. Run `node --test tests/aluminium.test.cjs tests/trading-workspace.test.cjs` for calculation and permission checks. To validate, commit and push this update from your own PowerShell, run `./push-gorpat.ps1` in the project folder (GitHub access is required).

The admin now uses a dark, collapsible sidebar inspired by the Zoho reference screenshots, with GORPAT's orange branding. Groups are Items, Inventory, Sales, Purchases, Financials, and HR & payroll, with Documents and Account & settings below. The header searches accessible pages and business records; press `/` to open search. Desktop invoices and quotations use table views, with compact cards and a menu on phones.

Run **`supabase/005_trading_workspace.sql` after migration 004** before using the new record forms in production. This migration has been prepared in the repository; it is not applied automatically by the website. It extends the existing records constraint and per-section access rules without changing current staff grants. The head admin can then grant View or Edit for the new sections.

New pages:

| Page | Purpose |
|---|---|
| Item categories | Browse aluminium profiles by category and brand, then open the filtered catalogue |
| Inventory adjustments | Record signed count discrepancies against a stock batch, with a reason |
| Sales orders | Track an item or profile order, customer, quantity, unit, price and dispatch date |
| Packages | Link packed bundles, quantities and weight to a sales order, warehouse and shipment |
| Purchase receives | Record goods received against a purchase order, warehouse and inspection status |
| Bills | Register supplier bills, due dates, status and the corresponding expense entry |
| Documents | Register secure links to invoices, packing lists, certificates and other documents |

With migration **010_inventory_movements.sql**, accepted purchase receives, packages, inventory adjustments and warehouse transfers can now **Post to stock**. Posting changes quantities and locks the source document in one database transaction. Select the exact stock batch and base unit first; existing records are never posted automatically. Read [the inventory guide](docs/GORPAT_INVENTORY_GUIDE.md) before posting historical records. Bills do not automatically post expenses or make payments; link the corresponding expense to avoid duplicate financial entries. Documents stores links, not uploaded files. Sales orders support multiple item lines for one customer: use Add another item, review the running total, then Save sale once. Run `supabase/011_sales_order_items.sql` after migration 010 before dispatching these orders; packages must select the exact sales order item. Invoices and quotations also offer Add & add another in the item dialog. Existing single-item orders remain readable.

Validation: `node --test tests/trading-workspace.test.cjs` checks the new access sections, lookup permissions, restricted accounts, database constraint coverage and currency symbols. Browser checks can use the existing ignored local preview at `admin/_preview.html`; it uses demo responses, not live database writes.

Customer registration is under **Sales > Customers & enquiries > Add customer**. Sales orders also have a **New customer** shortcut, and customer dropdown fields offer **+ New customer** to authorized staff without losing an open sales draft. Every enhanced dropdown has a **Type to search** field, with keyboard selection and a clear empty-results message. The desktop workspace header has **Collapse sidebar / Expand sidebar**, with the choice remembered on this browser; phones retain the existing menu toggle. These interface changes need no additional SQL migration.

The admin sidebar is grouped into:

- **Items**: All items, Item categories
- **Inventory**: Stock & batches, Warehouses, Inventory adjustments, Transfer orders, Packages, Shipments & deliveries, Drivers & routes
- **Sales**: Customers & enquiries, Sales pipeline, Quotations, Sales orders, Invoices, Payments received, Returns & credit notes
- **Purchases**: Vendors, Purchase orders, Purchase receives, Bills
- **Financials**: Expenses, P&L statement, Cash flow, VAT summary, Cost ledger, Reports
- **HR & payroll**: Staff, Attendance, Payroll
- **Documents** and **Account & settings**: document register, profile, business settings and admin access

Run `supabase/003_operations_modules.sql` in the SQL Editor (after 002) to enable these modules. Every module is a section in the access editor (No access / View / Edit).

## How the website and admin connect

- **Request a quotation** → `submit_quote` → appears in admin **Quotations** as "Website request".
- **Client enquiries** → `submit_enquiry` → appears in **Clients › Enquiries**.

Visitors can only call those two functions: input is validated, submissions are rate-limited per visitor, and a hidden field traps spam bots. They cannot read any data.

## Security notes

- `config.js` contains the **anon** key, which is public by design. Never put the `service_role` key or the database password in this repo.
- Supabase stores passwords (hashed) and handles sign-in; sessions refresh automatically.
- Every change to business records is written to the `audit` table (Owner can read it in Supabase).
- If the wrong account ever becomes head admin, run `select public.make_head_admin('you@example.com');` in the SQL Editor.

## Hosting

GitHub Pages serves the site from the `main` branch: website at `https://zeroclubknowledge-design.github.io/GORPAT/`, admin at `.../GORPAT/admin/`. Any static host (Netlify, Vercel, Cloudflare Pages) works the same way.

## Run locally

```bash
python -m http.server 5520
```

Then open http://localhost:5520 — it uses the same Supabase project as the live site.

## Before going live

- Replace the stock hero photo (Unsplash) with your own photography.
- Supabase's built-in email sender is limited to a few emails per hour; for many staff sign-ups, add your own SMTP under Authentication → Emails.

## Sign-in screen background

The admin sign-in screen has an animated brand backdrop built in CSS (no download cost, respects "reduce motion"). To add a video (for example one made in Higgsfield) underneath it:

1. Export a short seamless loop (8–12 s), MP4 (H.264), 1920×1080, ideally under 4 MB, no audio.
2. Put it in the repo as `assets/video/signin.mp4`.
3. In `assets/js/config.js` set `signinVideo: 'assets/video/signin.mp4'`, then push.

## Motion and 3D

- Libraries live in `assets/vendor/` (versions and licences in its README): GSAP, Lenis, Swiper, Three.js. There is no build step.
- Website: `assets/js/motion.js` runs the animations; `assets/js/container3d.js` is the 3D container, loaded only near its section and skipped on 2G, data-saver, low-memory or non-WebGL devices, which keep the drawn container.
- Website: `assets/js/products3d.js` draws one 3D animation per product group in the Procurement section, under the same conditions (otherwise the line drawings stay). The six groups match the inventory categories in the admin; if those change, update the cards and the quotation form in `index.html`.
- Admin: `assets/js/admin-motion.js` (figures count up once per page, chart bars grow, windows close softly).
- Visitors who ask their device for reduced motion get still pages.

## Icons

Solar Icons (line-duotone) by 480 Design, licensed CC BY 4.0, the same pack as Spyda. Admin icons are in `assets/js/icons.js`; the few on the website are inline in `index.html`.
