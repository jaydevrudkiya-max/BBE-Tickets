# BBE Tickets — Implementation Roadmap

Status: Draft execution plan

## Phase 0 — Product decisions and content readiness
- Approve the master product and technical specification.
- Confirm payment-account ownership and public customer-support contact.
- Confirm Aflaatoon Bazaar venue, timings, event copy and entry conditions.
- Approve ticket, stall and sponsorship catalogue, prices, stock, sales windows and per-order limits.
- Approve cancellation/refund policy, privacy notice and terms.
Exit gate: commercial rules are approved. Keep event in draft until then.

## Phase 1 — Platform foundations
- Create separate development, staging and production Supabase projects.
- Convert current schema into ordered migrations; add constraints, indexes and missing entities.
- Implement team scope model, role authorization helpers and MFA assurance checks.
- Implement audit logging and idempotency storage.
- Establish Vercel Preview/Staging/Production and secret separation.
Exit gate: migrations apply cleanly, unauthorized access tests pass and no secret is exposed in client assets.

## Phase 2 — Customer experience
- Build responsive home and event listing.
- Build reusable event detail and catalogue components.
- Build customer sign-in and trusted phone OTP flow.
- Build profile and My Bookings.
- Build checkout review and Razorpay Checkout.
- Build confirmation, failed and pending states.
Exit gate: full test-mode customer journey works; no false success state.

## Phase 3 — Booking and payment correctness
- Implement atomic inventory reservation and expiry release.
- Make order creation idempotent and booking references collision-safe.
- Harden Razorpay signature and raw-body webhook verification.
- Add webhook event deduplication and reconciliation.
- Add cancellation/refund workflow with permissions.
- Add ticket/receipt entitlement after verified capture.
Exit gate: concurrency, duplicate webhook, delayed payment, failure, expiry, refund and amount-mismatch tests pass.

## Phase 4 — Admin operations
- Implement Supabase email/password login and phone MFA.
- Connect dashboard to admin APIs.
- Build event/catalogue management and publication gates.
- Build booking search/detail and permitted status workflows.
- Build team provisioning, role assignment and event scope.
- Build notifications centre and delivery retry.
- Build CSV export; add XLSX if required.
Exit gate: Super Admin, Event Manager, Booking Executive and customer access matrix passes.

## Phase 5 — Communications and operations
- Integrate approved MSG91 OTP API and templates.
- Select transactional email provider; verify sending domain and templates.
- Add protected scheduled expiry, retry, reconciliation and reports.
- Add error monitoring, backups and restore drill.
Exit gate: notification failures are observable/retryable and payment reconciliation is operational.

## Phase 6 — Aflaatoon Bazaar launch
- Populate approved event content, location, dates/times, policies and catalogue.
- Set prices and inventory only after organizer approval.
- Complete internal booking/refund rehearsals in Razorpay test mode.
- Run mobile, desktop, browser and accessibility checks.
- Train support team and assign escalation owner.
- Publish only after all release gates pass.
- Switch to Razorpay live credentials only after explicit go-live approval.
Exit gate: signed launch checklist, verified webhook, successful live smoke purchase and reconciliation.

## Priority
P0: security, authentication, database authorization, payment correctness, stock reservation and event catalogue.
P1: customer UI, admin UI, booking search, exports and email notifications.
P2: ticket QR/check-in, advanced analytics, XLSX exports and automated operational reports.

## Definition of done
- Each requirement maps to a screen, API, data model and test.
- No critical/high security issue remains open.
- Payment, inventory and role/event-scope acceptance tests pass.
- Backup restore has been tested.
- Production secrets and webhook are verified.
- Customer policies and event commercial information are approved.
- Event remains unpublished until explicit go-live authorization.
