# BBE Tickets — Master Platform Plan

Status: Working draft · Version 1.0 · English-only interface

## Product vision
BBE Tickets is Blue Bandana Entertainment's multi-event commerce and operations platform. Customers discover events and purchase tickets or submit paid reservations for event products such as stalls and sponsorship packages. BBE staff manage events, catalogues, bookings, payments, customers, notifications and reports from one controlled workspace.

## Product principles
- Multi-event from day one; every event has its own catalogue, inventory, team scope and reporting.
- Mobile-first customer experience and responsive operations dashboard.
- Online payments only through Razorpay.
- Server-authoritative pricing, inventory, booking state and payment confirmation.
- Separate ticket purchases, stall reservations and sponsorship packages/enquiries.
- English-only interface copy.
- Premium near-black, warm cream and burnt-orange design. Preserve original logos untouched; never put logos inside decorative backgrounds, borders, shadows or containers.

## User roles
### Customer
Browse published events; select available products; verify phone; pay through Razorpay; view confirmation and booking history.

### Booking Executive
View and search bookings for assigned events; view customer and payment state; resend permitted communications; export only if authorized. Cannot edit pricing, inventory, roles or payment state.

### Event Manager
Manage assigned event content/catalogue and operational booking workflows; view event-level performance and exports. Cannot manage global team access.

### Super Admin
Global access to events, customers, bookings, payments, team, permissions, audit logs and reports. Can publish/close events, manage catalogue, provision team and initiate approved refund/cancellation workflows.

Admin authentication: email/password plus phone second factor for privileged accounts. Authorization must be enforced on every server endpoint, not merely by hiding interface controls.

## Customer-facing information architecture
1. Home: BBE identity, featured/upcoming events, categories, help and footer.
2. Events listing: published events only; date/city/category filters when data exists.
3. Event detail: artwork/logo, title, dates, location, description, important information, policies and enabled purchase options.
4. Product selection: separate ticket, stall and sponsorship sections; descriptions, price, quantity, availability and terms.
5. Customer details: name, verified phone, email if required, attendee/application fields and consent.
6. Checkout review: itemized quantities, fees/taxes if configured, final payable amount and terms.
7. Payment: Razorpay checkout and server-verified pending state.
8. Confirmation: booking reference, event, items, paid amount and next steps.
9. My bookings: customer booking history and details.
10. Help/policies: contact, FAQs, privacy, terms and event-specific cancellation/refund policy.

## Event detail page draft
- Event identity: original artwork/logo, title, city and dates.
- Overview: description and organizer.
- Purchase options: Tickets, Stalls and Sponsorships only when configured and open.
- Important information: venue, schedule, entry conditions, age restrictions, accessibility and contact. Do not invent missing facts.
- Terms: event-specific cancellation, refund, transfer and entry rules.
- CTA changes based on server availability: Choose options / Bookings closed.

## Booking lifecycle
1. Customer signs in and completes trusted phone verification.
2. Browser submits event slug, product IDs and quantities; never authoritative prices.
3. Server reloads event, price and inventory from database.
4. Server atomically reserves inventory for a limited period.
5. Server creates pending booking and Razorpay order.
6. Customer pays through Razorpay Checkout.
7. Browser submits payment identifiers/signature to verification endpoint.
8. Server verifies signature and independently fetches Razorpay payment state.
9. Webhook independently confirms captured/failed state; processing is idempotent.
10. Only verified captured payment confirms booking and triggers receipt/ticket and notifications.
11. Failed/expired orders release reserved inventory.

Booking states: draft, payment_pending, confirmed, payment_failed, expired, cancelled, refunded. Payment state is separate: created, authorized, captured, failed, refunded.

## Admin information architecture
- Overview: bookings, confirmed, pending, captured collections, refunds, event performance and alerts.
- Events: create/edit, draft/publish/close/archive, details and team assignment.
- Catalogue: ticket/stall/sponsorship products, prices in paise, inventory, limits, sale windows and active state.
- Bookings: search/filter, booking detail, line items, customer, payment timeline, audit and permitted actions.
- Payments: Razorpay references, status, reconciliation and refunds.
- Customers: contact and booking history under access controls.
- Team: provision users, roles, event scope and suspension.
- Notifications: delivery state, retry and templates.
- Reports: event sales, inventory, reconciliation and booking exports.
- Audit log: actor, action, target, timestamp and change details.
- Settings: platform configuration and policy links; never display secrets.

## Key screen drafts
### Dashboard
Metric cards for total bookings, confirmed, pending payments and captured collections. Event/date filters, sales trend, status breakdown, recent bookings and operational alerts.

### Booking detail
Booking reference, event, customer, products, amount, booking/payment states, Razorpay IDs, timestamps, notification history and audit trail. Role-gated actions for resend, cancellation and refund.

### Catalogue editor
Name, code, product type, description, price in INR, inventory or unlimited stock, sale dates, min/max quantities, active state, terms and preview. Price/stock changes are audited.

### Team management
Provision/invite account, role, assigned events, active/suspended state and MFA status. Only Super Admin manages global roles.

## Notifications
Customer messages: OTP, payment confirmation, payment failure/expiry, cancellation and refund updates.
Team messages: new confirmed booking, payment exception, low inventory and event status change.
Channels: dashboard and transactional email. SMS initially supports OTP; additional SMS requires separate approval. Store queued/sent/failed status, provider reference, retries and timestamps.

## Reports
- Event sales: quantity sold, gross captured, refunds and net collections.
- Booking register: booking code, event, customer, items, statuses, amount and timestamps.
- Inventory: total, reserved, sold and available.
- Payment reconciliation: Razorpay order/payment IDs, expected/captured amount and discrepancies.
- Exports must respect event scope and be audit logged. CSV first; XLSX later.

## Aflaatoon Bazaar initial record
- Name: Aflaatoon Bazaar
- Slug: aflaatoon-bazaar
- Dates: 12–14 February 2027
- City: Rajkot, Gujarat, India
- Status: Draft
- Planned product groups: entry/tickets, vendor stalls and sponsorship packages.
- Pending: venue/address, timings, final description, catalogue, prices, quantities/capacity, booking terms, cancellation/refund policy, entry restrictions, customer form fields, support contact and approved creative assets.
- No product price or inventory is assumed.

## Acceptance criteria
- Cannot book unpublished/closed event or inactive product.
- Server calculates all prices and validates stock/quantity.
- Concurrent checkout cannot oversell.
- Browser redirect alone never confirms booking.
- Duplicate webhooks do not duplicate confirmation, stock decrement or emails.
- Customers see only their bookings; team sees only assigned events.
- Privileged changes are audited.
- Exports are permission-scoped and contain no secrets.
- Mobile, keyboard and accessible form states are supported.
- Event cannot publish until content, policies, inventory and test checkout are approved.

## Technical architecture
Recommended first-release stack: current static HTML/CSS/JavaScript frontend and Vercel Node serverless APIs; Supabase PostgreSQL and Auth; Razorpay; MSG91 for OTP after API/template validation; transactional email provider selected from Resend, ZeptoMail or Amazon SES.

Browser → Vercel static pages/API → Supabase Auth/PostgreSQL, Razorpay, OTP provider and email provider.

Browser-safe values: Supabase URL, Supabase anon/public key and Razorpay key ID only.
Server-only secrets: Supabase service-role key, Razorpay secret, webhook secret, MSG91 token, email API key and cron secret.

### Target repository layout
- /index.html
- /events/index.html and /events/aflaatoon-bazaar.html
- /account/index.html and /account/bookings.html
- /checkout/index.html and /checkout/success.html
- /admin/index.html, events.html, catalogue.html, bookings.html, team.html and reports.html
- /api/ public, auth, inventory, notifications, reports and team endpoints
- /supabase/schema.sql and /supabase/migrations/
- /docs/ product, architecture, deployment, roadmap and operations documentation

This is a target layout, not a claim every page or endpoint already exists.

### Data model
Existing foundation: events, profiles, team_members, booking_items, bookings, booking_lines, payments, notifications and audit_logs.
Production extensions needed: event content/policies; inventory reservations; reserved/sold counters; webhook event ledger with unique provider event IDs; refunds; notification deliveries; idempotency records; ticket entitlements and check-in records if scanning is in scope; explicit event-team assignments.

### API draft
Public:
- GET /api/events
- GET /api/events/:slug
- POST /api/auth/phone/start
- POST /api/auth/phone/verify
- POST /api/create-order
- POST /api/verify-payment
- GET /api/my-bookings

Provider:
- POST /api/razorpay-webhook

Admin (authenticated, MFA and role/event-scope enforced):
- GET /api/admin/overview
- GET /api/admin/bookings
- GET/POST/PATCH /api/admin/events
- GET/POST/PATCH /api/admin/catalogue
- GET /api/admin/reports/bookings.csv
- GET /api/admin/reports/sales.csv
- POST /api/admin/refunds
- GET/POST/PATCH /api/admin/team
- GET /api/admin/notifications

All inputs validated server-side; use pagination, rate limits, safe JSON errors and request IDs.

### Security and payment rules
- Customer OTP verification must be performed by trusted provider flow; never accept a browser-submitted verified flag.
- Admin MFA assurance must be checked by privileged endpoints.
- Deny by default; check role and event scope on every admin request.
- Service-role key bypasses RLS and must remain server-only.
- Store money as integer paise.
- Verify Razorpay checkout signature and independently fetch payment/order to check ID, amount, currency and captured status.
- Verify webhook HMAC against exact raw request bytes and deduplicate provider event IDs.
- Add atomic database inventory reservation, expiry release and idempotency before live sales.
- Audit role changes, pricing, stock, refunds, cancellations and exports.
- Add rate limits, secure headers, retention rules, privacy notice, terms and backup/restore testing.

### Existing implementation status
The repository already contains an initial Supabase schema, server helper, Razorpay order creation, payment verification, webhook endpoint, admin bookings API, starter admin HTML and deployment checklist. These are foundations, not a complete or production-tested system. Phone OTP, email delivery, customer booking UI, working admin login/data wiring, atomic inventory, robust idempotency, refunds, reports and complete authorization/testing remain outstanding.
