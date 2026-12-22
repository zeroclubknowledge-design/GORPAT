# GORPAT inventory controls

## What the catalogue represents

GORPAT trades aluminium profiles, accessories, cladding/partition boards, wall decorative boards/panels, wrought iron and electrical/electronic items. A catalogue item represents a saleable variant: its code, brand, colour, size/type, gauge and dimensions. A stock batch represents that variant held in one warehouse. Similar descriptions do not establish a stock link: select the exact catalogue variant.

The design uses metal-distribution software as a reference for dimensions and multiple units, and Zoho Inventory as a reference for variants, warehouse balances and documented adjustments:

- https://www.epicor.com/en-us/solutions/industries/distribution/ptw-metal-services/
- https://www.zoho.com/us/inventory/help/items/inventory-adjustments.html
- https://www.zoho.com/us/inventory/help/items/items-overview.html

## Install before using stock posting

1. Back up the Supabase database.
2. In the Supabase SQL Editor, run `supabase/010_inventory_movements.sql` after migrations 002–009 and the original schema, then run `supabase/011_sales_order_items.sql` for multi-item sales and dispatch checks. The combined `GORPAT_repair_010_011.sql` replaces those two scripts when recovering from a failed installation. After either path, run `supabase/012_inventory_controls.sql` and check for `012 inventory controls installed` before publishing the app. This migration is supplied locally; it has not been applied to the live database.
3. Publish the updated static files together using `./push-gorpat.ps1` from PowerShell in the project folder. There is no separate application build.
4. Reload the admin app. Grant Stock Edit plus the relevant document section's Edit access to staff who should post documents. Stock View permits movement-history reads but cannot post.

The migration leaves existing quantities and prices unchanged. Stock history begins at installation; it does not reconstruct earlier movements or reapply old receipts. Verify historical entries before using Post to stock. Migration 010 is repeatable and retains movement history. Do not rerun earlier function-permission migrations after it without rerunning 010.

## Set up products and batches

| Product group | Useful variant details | Typical base unit |
|---|---|---|
| Aluminium materials | Code, brand, colour, gauge, length, weight per piece or pieces per tonne | pc / length |
| Accessories | Code, manufacturer, colour, size/type, purchase carton size | pc / set |
| Cladding / partition boards | Brand, board type, pricing category, colour/finish, sheet size | sheet |
| Wall decorative boards/panels | Material, finish, panel dimensions | sheet / pc |
| Wrought iron | Section, dimensions, length, weight | length / kg |
| Electrical/electronic items | Manufacturer, model, rating/size, barcode | pc / set / roll |

Choose units based on how the actual product is counted. Do not aggregate sheets, pieces, kilograms and metres into one quantity. Enter selling price and purchase cost separately in Items. Purchase packs are optional: for example, base unit pc and pack size 24 means three cartons receive 72 pieces. Pack conversion applies in Receive / issue stock; document posting uses base-unit quantities only.

Create a batch per warehouse, link its catalogue variant and enter its opening balance. For linked items, stock and catalogue base units must agree. Existing unlinked stock is labelled Not linked in the catalogue rather than guessed as zero. Units and linked variants cannot change while the batch holds quantity. An unassigned legacy batch can be linked or assigned a warehouse after checking its identity. A new variant should be used for a different physical unit.

Aluminium retains tonnage valuation: pieces × kg per piece ÷ 1,000, or pieces ÷ pieces per tonne when weight is unavailable. Boards retain their existing shared brand/type/category price. The same board finish may now be held in different warehouses.

## Inventory audit and operating instructions — 19 December 2026

This review covers the repository and a disposable PostgreSQL database. It does not certify live quantities, historical stock values or staff access in the production database.

| Area | Issue found | How to use the revised workflow |
|---|---|---|
| Items | Imports could discard group, colour and size | Use Group, Colour, Size, Barcode, Purchase cost and Unit columns. Select the intended group before importing a sheet without a Group column. |
| Purchasing | Receipts could exceed orders | Create a purchase order with one or more lines and a supplier. Set it to Ordered. In Purchase receives select the order, line and exact batch. Enter the quantity received and post after inspection. The remaining quantity and receipt value are tracked. |
| Stock | Direct edits could overwrite newer movements | Use Receive / issue stock for physical counts and changes. If another posting changes the balance during a count, refresh and recount. The cost ledger records successful valuation changes in the same transaction. |
| Warehouses | Unlike quantities were added together | Check each unit separately. A percentage is meaningful only when the warehouse capacity uses the same unit as all positive balances. |
| Sales | Re-entering a complete order in an invoice created transcription risk | Open Sales orders and use Create invoice on a confirmed order. Review and save the draft. Dispatch through Packages. An invoice alone leaves stock unchanged. |
| Returns | Recorded returns did not change balances | Staff need Returns and Stock edit plus Packages view. Select the original posted package, inspect the returned quantity, choose Saleable or Damaged, approve and post. Goods return to the original batch. Issue a credit note separately when due. |
| Exceptions | Reserved, damaged and expired stock was difficult to find | In Stock & batches select a warehouse and an exception filter. Needs review identifies missing catalogue links, missing locations and zero or missing costs. |
| Audit | Only the most recent 500 entries were visible | Filter Stock movements by date or text and export all matches. Counts replace physical balances. A reservation changes availability without changing on-hand quantity. |

Existing single-description purchase orders retain their old form. Only new purchase orders use the multi-item editor. Legacy orders without a usable quantity must be reconciled before posting. No migration guesses their missing values. Order progress is calculated from linked documents, while staff still manage order status. Entered purchase costs and batch valuations have different purposes. The stock valuation rate is still maintained explicitly, including the existing aluminium and board rules.

## Daily stock work

**Available = on hand − reserved − damaged** for unexpired batches. Expired batches have zero available and cannot be dispatched. Damaged goods remain physically on hand until written off. Quantities cannot fall below zero or below the sum reserved and damaged. Pieces, lengths, sheets, sets, boxes, bundles and rolls require whole units; weight and measurement units allow decimals.

In Stock & batches, **Receive / issue stock** supports:

- Receipt: record a standalone receipt only when it is not already posted through a return or purchase document.
- Dispatch: deduct unreserved, undamaged goods.
- Reserve / Release: allocate or release a quantity for an order reference.
- Dispatch reserved: deduct on-hand and reserved quantities together.
- Count: set the total quantity physically counted, not the difference.
- Damage count: set the total damaged quantity, not an additional damage amount.

Each transaction requires a reference and reason. References are traceability text; free-form transactions do not change the referenced document's status. Retrying a failed/network-interrupted submission uses the same ID so a committed transaction is not applied twice. When changing a rejected quantity, close the form and start a new transaction.

## Posting operational documents

| Document | Before posting | Effect |
|---|---|---|
| Purchase receives | Inspect and mark Accepted; choose exact stock batch, matching warehouse and base unit | Add received quantity once |
| Packages | Status Not shipped; choose exact batch, matching warehouse/unit and a confirmed order with remaining quantity | Deduct available stock and mark Shipped |
| Inventory adjustments | Choose exact batch and signed discrepancy | Add or deduct the discrepancy |
| Transfers | Link both batches to the same catalogue variant, with matching units and different warehouses; status Planned or In transit | Deduct source and add destination together; mark Completed |

For a new warehouse transfer destination, create a zero-quantity batch first. Source and destination changes either both succeed or both roll back. The destination keeps its recorded valuation rate; a transfer is not a cost-revaluation operation.

Posted source documents are retained and locked. Correct mistakes with a separate documented correction; do not edit/delete the original. Packages already marked Shipped before installation are not automatically deducted. Choose Available stock or Reserved stock in the package form. Reserved dispatch deducts both on-hand and reserved quantities together. Do not separately dispatch the same goods through Receive / issue stock.

## Reports and verification

Items shows availability and reorder status across explicitly linked stock batches. Incompatible units are flagged for review. Stock lists show on hand, reserved, damaged and available quantities, and board lists identify warehouses. Export Excel downloads the current stock/item views. Stock movements loads history in batches and shows 50 rows per page. Search by reference, SKU, warehouse or staff ID and set a Lagos date range. Export Excel includes all matching pages. Very large histories are limited by browser memory and Excel worksheet size.

Run `node --test tests/*.test.cjs` for the calculation, permission and workbook checks. The isolated Postgres suite additionally needs `@electric-sql/pglite`; set `GORPAT_PGLITE` to its installed package directory or install it in Node's module search path. It tests the actual SQL against a disposable database, including double posting, rejected overselling, document locking, transfer rollback and existing board valuation triggers. It never connects to production.

## Scope still requiring further development

This update implements stock control and posting, not a complete ERP. Receipts change quantity at the batch's recorded valuation rate; automatic landed-cost allocation, FIFO/weighted-average costing, accounting journals and recognised cost of sales are not implemented. Purchase Cost on the catalogue is a default for new generic batches, not an automatic revaluation of existing stock. Existing P&L reporting remains based on procurement/expenses.

Reservations currently belong to a batch and reference, without automatic per-order allocation/release. Sales orders support up to 100 item lines under one customer and do not themselves reserve stock. Add another item keeps the sale open; Save sale saves all its lines together. Package posting checks the selected item line, matching unit, catalogue variant and remaining quantity for that line; existing shipped/delivered packages count toward that limit. Serial and warranty records, camera-based barcode scanning and aluminium cut planning with offcut tracking remain future work. Tenant branding, subscription billing, offline storage and synchronization are separate future-platform work documented in `GORPAT_FUTURE_PLATFORM_README.md`.

## Dispatch stock and Post to stock (from the order)

- **Sales order → Dispatch stock** (stock goes down). The orange button sits next to the customer on the Sales orders list and at the bottom of an open order. Choose the batch each item leaves from and the quantity, then press Dispatch stock. GORPAT creates a package per item and dispatches it in one step; the order moves to Shipped when everything has gone. A Draft order asks to be confirmed first.
- **Purchase order → Post to stock** (stock goes up). The button sits next to the supplier on the Purchase orders list and at the bottom of an open order. Choose the batch each item goes into and how much arrived, tick that the goods were inspected and accepted, then press Post to stock. GORPAT creates an accepted purchase receive per item and posts it; the order moves to Delivered when everything has arrived. An order still in Sourcing asks to be marked Ordered first.
- Part deliveries are fine: enter what arrived or left, set the rest to 0, and press the button again later. Quantities above what is left on the order, or above a batch's available stock, are refused.
- Packages and Purchase receives still list every document these buttons create, with the same database checks.

## Prices on orders

- **Purchase orders are priced in tons**: line total = tons × price per ton. Tons fill in from the item's weight per piece (or pieces per ton) and the quantity; type them when the item has no weight. The cost per stock unit needed for receiving is calculated from this.
- **Sales orders show no prices.** An invoice created from an order starts with the catalogue selling prices; check or enter them on the invoice.
