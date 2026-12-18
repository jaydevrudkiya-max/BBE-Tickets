# BBE Tickets — deployment checklist

The repository now contains the first backend and database foundation. Live booking is NOT enabled until every item below is completed and tested.

## 1. Supabase
1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL Editor.
3. Copy the project URL, anon key and service-role key.
4. Configure Auth phone sign-in and an SMS provider. The customer flow must verify phone ownership and set `profiles.phone_verified=true` only after a successful provider verification. Never accept this flag from browser input.
5. Configure email/password sign-in for administrators and require a second phone verification factor for privileged accounts.
6. Provision the first super-admin manually after verifying their identity. Do not make public self-signup an admin path.

## 2. Vercel environment variables
Set these as server-side environment variables (never prefix secrets with NEXT_PUBLIC or expose them in HTML):
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET`

## 3. Razorpay
1. Activate the business account and enable the payment methods you intend to accept.
2. Add the API key ID and secret to Vercel.
3. Register webhook URL: `https://YOUR_DOMAIN/api/razorpay-webhook`.
4. Subscribe to `payment.captured` and `payment.failed`.
5. Configure webhook secret in Vercel.
6. Test with Razorpay test mode before switching to live keys.

## 4. MSG91 / OTP
MSG91 credentials and template configuration are not included in the repository. Confirm the MSG91 OTP product/API and approved DLT SMS template for the registered sender before implementation. Do not ship an OTP form that merely trusts a client-side success flag.

## 5. Event catalogue
The Aflaatoon Bazaar event is seeded as draft. After pricing and inventory are approved, add booking_items with prices stored in paise, then publish the event. Do not publish an event until checkout and webhook tests pass.

## 6. Security / production blockers
- Complete admin authentication and server-side role enforcement before enabling the dashboard.
- Add team-scoped admin query endpoints; do not expose service-role credentials.
- Add transactional email provider and templates.
- Add inventory reservation with atomic database transactions to prevent overselling.
- Add idempotency and reconciliation for Razorpay webhook retries.
- Add cancellation/refund workflows and audit logging.
- Add rate limits, abuse protection, privacy policy and retention rules.
- Test failed, abandoned, duplicate, delayed and captured payment scenarios.

## Current API endpoints
- `POST /api/create-order`: authenticated customer; requires a verified phone profile and published event/catalogue.
- `POST /api/verify-payment`: authenticated customer; validates Razorpay signature and fetches payment state.
- `POST /api/razorpay-webhook`: verifies webhook signature and records captured/failed payment events.

## Important
This is an initial integration foundation, not a production-ready checkout. Keep the event in draft and do not accept public payments until the blockers above are resolved and end-to-end tests pass.


## Expanded project plans
See the complete working drafts:
- `docs/MASTER-PLATFORM-PLAN.md` — product specification, screen drafts, technical architecture, data model, APIs and security.
- `docs/DEPLOYMENT-OPTIONS.md` — Vercel, Netlify, Cloudflare and VPS deployment paths, environments and secret matrix.
- `docs/IMPLEMENTATION-ROADMAP.md` — phased build plan and release gates.
- `docs/OPERATIONS-RUNBOOK.md` — payment exceptions, refunds, incident response and launch operations.
