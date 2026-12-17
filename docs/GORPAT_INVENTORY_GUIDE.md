# GORPAT inventory controls

## What the catalogue represents

GORPAT trades aluminium profiles, accessories, cladding/partition boards, wall decorative boards/panels, wrought iron and electrical/electronic items. A catalogue item represents a saleable variant: its code, brand, colour, size/type, gauge and dimensions. A stock batch represents that variant held in one warehouse. Similar descriptions do not establish a stock link: select the exact catalogue variant.

The design uses metal-distribution software as a reference for dimensions and multiple units, and Zoho Inventory as a reference for variants, warehouse balances and documented adjustments:

- https://www.epicor.com/en-us/solutions/industries/distribution/ptw-metal-services/
- https://www.zoho.com/us/inventory/help/items/inventory-adjustments.html
- https://www.zoho.com/us/inventory/help/items/items-overview.html

## Install before using stock posting

1. Back up the Supabase database.
2. In the Supabase SQL Editor, run `supabase/010_inventory_movements.sql` after migrations 002–009 and the original schema, then run `supabase/011_sales_order_items.sql` for multi-item sales and dispatch checks. This migration is supplied locally; it has not been applied to the live database.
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

## Daily stock work

**Available = on hand − reserved − damaged.** Damaged goods remain physically on hand until written off. Quantities cannot fall below zero or below the sum reserved and damaged. Pieces, lengths, sheets, sets, boxes, bundles and rolls require whole units; weight and measurement units allow decimals.

In Stock & batches, **Receive / issue stock** supports:

- Receipt: add goods received or returned to stock.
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

Items shows availability and reorder status across explicitly linked stock batches. Incompatible units are flagged for review. Stock lists show on hand, reserved, damaged and available quantities, and board lists identify warehouses. Export Excel downloads the current stock/item views. Stock movements shows and exports the latest 500 entries, including before/after balances, references and reasons. This is a recent history view, not an unlimited audit export.

Run `node --test tests/*.test.cjs` for the calculation, permission and workbook checks. The isolated Postgres suite additionally needs `@electric-sql/pglite`; set `GORPAT_PGLITE` to its installed package directory or install it in Node's module search path. It tests the actual SQL against a disposable database, including double posting, rejected overselling, document locking, transfer rollback and existing board valuation triggers. It never connects to production.

## Scope still requiring further development

This update implements stock control and posting, not a complete ERP. Receipts change quantity at the batch's recorded valuation rate; automatic landed-cost allocation, FIFO/weighted-average costing, accounting journals and recognised cost of sales are not implemented. Purchase Cost on the catalogue is a default for new generic batches, not an automatic revaluation of existing stock. Existing P&L reporting remains based on procurement/expenses.

Reservations currently belong to a batch and reference, without automatic per-order allocation/release. Sales orders support up to 100 item lines under one customer and do not themselves reserve stock. Add another item keeps the sale open; Save sale saves all its lines together. Package posting checks the selected item line, matching unit, catalogue variant and remaining quantity for that line; existing shipped/delivered packages count toward that limit. Multi-line purchase orders, serial/warranty tracking, barcode scanning, aluminium cut planning/remnants, and unlimited inventory audit exports remain future work. Tenant branding, subscription billing, offline storage and synchronization are separate future-platform work documented in `GORPAT_FUTURE_PLATFORM_README.md`.
