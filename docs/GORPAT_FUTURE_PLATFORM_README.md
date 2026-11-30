# GORPAT: White-label subscriptions and offline operation

Prepared: 30 November 2026  
Status: Future implementation plan. This document does not mean these features have been built or activated.

## Purpose

Turn the GORPAT inventory application into a product that similar trading companies can use under their own branding, paying an annual subscription to GORPAT.

Each customer should be able to enter its company name, upload its logo and choose its brand colour. The application, invoices, quotations, printed documents and Excel exports should then use those settings automatically. Once activated online and prepared on a device, the application should support everyday work without an internet connection.

## Current foundation

The existing application uses static HTML, CSS and JavaScript, with Supabase authentication and database storage. It includes inventory and trading modules, an aluminium stock page, admin access controls and Excel downloads.

The current application is designed around one company's workspace. Its existing in-memory cache and write queue are not a durable offline database. Company separation, subscription licensing, offline sign-in, application caching and reliable synchronisation require additional development.

Existing Excel downloads are shareable snapshots. Editing an exported workbook does not update GORPAT.

## 1. Company workspaces and branding

### Customer onboarding

1. Register a company and create its owner account online.
2. Activate the annual subscription.
3. Enter the company name, logo, primary colour, address and contact information.
4. Configure bank details, currency, invoice numbering and document preferences.
5. Invite staff and assign permissions.
6. Prepare the device for offline use.

Branding should be driven by one company settings record, rather than separate hardcoded names and colours throughout the software. Save logo assets for offline use and apply theme colours consistently, with readable text contrast.

Customer identity should appear on:

- Sign-in and application screens.
- Navigation, buttons and company details.
- Invoices, quotations and delivery documents.
- Print layouts and Excel export headings.
- Installed application identity where the browser/platform supports it.

An approved branding update should synchronise to the company's other devices when they reconnect. Previously issued documents should retain the company information captured when they were issued, rather than changing their historical identity silently.

### Separate each company's data

Assign every company an immutable identifier. All company-owned records, settings, documents, memberships and numbering sequences must belong to that company.

Enforce company membership and access permissions in the database, not only by hiding menu items. A user must not be able to access another company's information by changing a URL, record identifier or request.

Local databases, caches and pending edits must also be separated by company and user. Switching companies must never expose the previous company's cached data.

## 2. Roles and administration

| Role | Purpose |
| --- | --- |
| GORPAT platform administrator | Manage customer companies, plans, activation, renewals and service operations. This is separate from being a customer's company owner. |
| Company owner / super admin | Manage that company's branding, settings, staff and permissions. |
| Company admin / staff | Work within the modules and actions granted by the company owner. |

Customer data access for support should be explicit, scoped and audited. Platform administration should not automatically expose every customer's daily records in the normal workspace.

## 3. Offline application design

### Starting approach: installable web application

Use a Progressive Web App (PWA). A service worker caches the application files needed to open its screens without internet. IndexedDB stores structured company records, authorised offline access information and pending changes on the device.

Preparing offline use must download the required application files, branding and permitted business data. Show **Ready for offline use** only after preparation succeeds. Test reopening the installed application after closing the browser and restarting the device while disconnected.

Do not rely on keeping a browser tab open, ordinary JavaScript variables or an online authentication token alone.

### Proposed availability

| Works offline after preparation | Needs internet |
| --- | --- |
| View downloaded stock, customers and suppliers | Initial company registration and device activation |
| Record stock activity and sales | First sign-in on a new device |
| Prepare invoices, quotations and orders | Downloading data that was not previously prepared |
| Record purchases, expenses and payments received manually | Processing online payments |
| Print documents using locally available assets | Sending emails and server-delivered notifications |
| Produce Excel exports from locally available records | Synchronisation, subscription renewal and software updates |

Offline reports reflect that device's available records. They must show the last synchronisation time and indicate when changes are still pending.

### Offline sign-in and device protection

Require an initial online sign-in and explicit device preparation. Design a bounded offline access grant and a local unlock mechanism, with appropriate protection for locally stored business data. Never store the user's plain-text password or a server administrator key on the device.

Cached permissions must remain scoped to the authorised company and user. The server must revalidate membership, permissions and subscription status when accepting synchronised changes.

Revocations and permission changes cannot take immediate effect on a disconnected device. Decide the permitted offline period and reconnection rules before release.

## 4. Reliable synchronisation

### Durable change queue

Save each local change and its pending synchronisation operation together in a local transaction. Every operation needs a unique identifier, company and device context, record identifier and applicable record version.

The application must retain pending work through browser closure, device restart and network failure. Retrying the same operation must not create duplicate invoices, payments or stock movements.

On reconnection:

1. Confirm the signed-in user's current company access and subscription status.
2. Upload pending operations with idempotency protection.
3. Validate permissions and business rules on the server.
4. Download authoritative updates, version changes and deletions.
5. Reconcile conflicts and update the local database.
6. Show the synchronisation result and retain rejected operations for appropriate review.

Do not silently overwrite conflicting financial records or silently discard unsynchronised work.

### Status indicators

- Online / offline.
- Last successful synchronisation.
- Number of pending changes.
- Synchronisation errors and conflicts needing review.
- Manual **Sync now** action.

Background synchronisation is helpful where supported, but the system must also synchronise while the application is open. Do not rely exclusively on browser background tasks.

### Inventory, payments and document numbers

Use an auditable movement ledger for stock receipts, sales, transfers, returns and adjustments, rather than relying only on overwriting a quantity field.

Two disconnected devices cannot know about each other's latest stock sales. Choose a clear policy: allocated stock per device/location, provisional offline availability, or reconciliation when devices reconnect. Do not promise globally accurate live availability while devices are disconnected.

Avoid duplicate document numbers with allocated sequences or company/device prefixes. Preserve a permanent internal identifier independently of the printed invoice number.

Apply payments, stock movements and their related server updates transactionally where the business operation requires it. Retry protection is essential.

If several devices must share live data without internet, introduce a local server/network deployment. Independent offline browser copies do not provide that capability by themselves.

## 5. Annual subscriptions and licensing

The commercial model is an annual fee paid to GORPAT for use of the software. The amount, plan limits and payment provider remain undecided.

Store subscription entitlement on the server. Following activation or renewal, issue a signed, time-limited offline entitlement associated with the company and authorised device. Protect the signing key on the server; devices should only receive verification material.

Suggested policy, subject to business approval:

- Active subscription: permitted online and offline work.
- Temporary disconnection: continued offline use within the agreed licence period.
- Expiry: a clearly communicated grace period.
- After grace: retain read/export access to the company's records while restricting new edits until renewal.
- Renewal online: refresh the licence and restore paid access.

An offline licence is not tamper-proof. Device clocks and locally stored software can be manipulated. Define periodic online verification, maximum offline duration and trusted-time handling realistically. Immediate remote cancellation is impossible while a device remains disconnected.

## 6. Backups and recovery

Cloud backups cover synchronised data. Unsynchronised work still exists only on the device where it was entered.

Request persistent browser storage where available, monitor storage availability and provide clear backup/export options. Browser data can still be cleared by the user or lost with the device, so it must not be treated as the sole backup.

A recovery backup must preserve the data and identifiers needed to restore the application. A normal Excel report is not a complete database or synchronisation backup.

For prolonged offline operation or more demanding storage requirements, consider a desktop edition with a local SQLite database, using the same company separation, licensing and synchronisation principles.

## 7. Proposed implementation sequence

1. **Company isolation:** company records, memberships, permissions, server rules and tests. Plan a safe migration of GORPAT's existing data.
2. **Branding:** company settings and logo storage, reusable themes, branded documents and exports.
3. **Subscriptions:** annual entitlement, activation, renewal and a separate platform administration area.
4. **Single-device offline operation:** application caching, local database, offline access and a durable operation queue.
5. **Synchronisation:** idempotent operations, record versions, deletion handling and conflict review.
6. **Multiple-device stock handling:** document numbering, concurrent activity and inventory reconciliation.
7. **Pilot and recovery tests:** test with GORPAT before onboarding other companies.

These are stages for later implementation, not a promise that a branding change alone delivers a subscription platform.

## 8. Acceptance checks before selling the product

- Company A cannot read, edit, export or synchronise Company B's records.
- Company branding appears consistently online and offline.
- Existing GORPAT data survives the company-isolation migration.
- The application opens and works after a device restart without internet.
- Pending transactions survive interrupted connections and application closure.
- Repeated synchronisation does not duplicate financial or stock records.
- Conflicting edits are visible and handled deliberately.
- Offline invoice numbers do not collide across devices.
- Stock totals reconcile with accepted movements.
- Offline Excel exports match the locally available, authorised records.
- Subscription expiry and renewal follow the chosen policy.
- Backup restoration and device replacement have been tested.
- An application update does not destroy pending offline work.

## 9. Decisions to make before development

- Annual subscription price and any user, warehouse or device limits.
- Supported countries, currencies, devices and browsers.
- Maximum offline duration and renewal grace period.
- Whether the first release supports one offline device or several.
- Stock allocation and overselling policy during disconnection.
- Customer branding requirements, including optional custom domains.
- Payment provider and manual versus automatic subscription activation.
- Backup frequency, retention and recovery responsibilities.
- Whether a desktop/local-server edition is needed.

## Technical references

- [Supabase: multi-tenant isolation](https://supabase.com/kb/faqs/database/multi-tenant-isolation)
- [Supabase: row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [MDN: Progressive Web Apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
- [Microsoft: storing data on a device for offline PWAs](https://learn.microsoft.com/en-us/microsoft-edge/progressive-web-apps/how-to/offline)
- [MDN: caching and storage limitations](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching)

No subscription or offline architecture has been implemented as part of preparing this document. Future database changes should be supplied as separate, reviewable SQL migrations, with backup and rollback guidance.
