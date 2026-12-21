$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    # This is a static HTML/CSS/JS app; no separate build is required.
    node --check assets/js/admin.js
    if ($LASTEXITCODE -ne 0) { throw 'Admin JavaScript validation failed.' }
    node --check assets/js/aluminium.js
    if ($LASTEXITCODE -ne 0) { throw 'Aluminium JavaScript validation failed.' }
    node --check assets/js/excel.js
    if ($LASTEXITCODE -ne 0) { throw 'Excel JavaScript validation failed.' }
    node --check assets/js/boards.js
    if ($LASTEXITCODE -ne 0) { throw 'Board inventory JavaScript validation failed.' }
    node --check assets/js/store.js
    if ($LASTEXITCODE -ne 0) { throw 'Data layer validation failed.' }
    node --check assets/js/gselect.js
    if ($LASTEXITCODE -ne 0) { throw 'Searchable dropdown validation failed.' }
    node --check assets/js/inventory.js
    if ($LASTEXITCODE -ne 0) { throw 'Inventory JavaScript validation failed.' }
    node --check assets/js/sales.js
    if ($LASTEXITCODE -ne 0) { throw 'Sales JavaScript validation failed.' }
    node --test --test-concurrency=1 tests/*.test.cjs
    if ($LASTEXITCODE -ne 0) { throw 'Tests failed. Nothing was pushed.' }

    git add -- README.md index.html admin/index.html assets/css/admin.css assets/css/gselect.css assets/js/admin.js assets/js/gselect.js assets/js/store.js assets/js/inventory.js assets/js/sales.js assets/js/aluminium.js assets/js/excel.js assets/js/boards.js tests/aluminium.test.cjs tests/excel.test.cjs tests/boards.test.cjs tests/inventory.test.cjs tests/inventory-database.test.cjs tests/customer-navigation.test.cjs tests/sales.test.cjs tests/sales-flow.test.cjs tests/migrations.test.cjs tests/inventory-workflows.test.cjs supabase/012_inventory_controls.sql supabase/GORPAT_repair_010_011.sql supabase/006_cladding_partition_boards.sql supabase/007_board_unit_prices.sql supabase/008_accessories_items.sql supabase/009_item_colour_size.sql supabase/010_inventory_movements.sql supabase/011_sales_order_items.sql push-gorpat.ps1 docs/GORPAT_FUTURE_PLATFORM_README.md docs/GORPAT_INVENTORY_GUIDE.md
    if ($LASTEXITCODE -ne 0) { throw 'Could not stage the changes.' }
    git diff --cached --quiet
    if ($LASTEXITCODE -eq 1) {
        git commit -m 'Validate receipts, returns and counts across inventory workflows'
        if ($LASTEXITCODE -ne 0) { throw 'Commit failed. Nothing was pushed.' }
    } elseif ($LASTEXITCODE -ne 0) {
        throw 'Could not check staged changes.'
    }
    git push origin main
    if ($LASTEXITCODE -ne 0) { throw 'GitHub push failed. Review the error above.' }
    Write-Host 'GORPAT update pushed to GitHub successfully.'
} finally {
    Pop-Location
}
