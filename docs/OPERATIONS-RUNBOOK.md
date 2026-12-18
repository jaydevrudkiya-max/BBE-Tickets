# BBE Tickets — Operations Runbook

Status: Draft · Authorized BBE operators

## Daily operations
- Review bookings, captured payments, pending/failed payments and inventory.
- Review webhook failures and reconciliation exceptions.
- Review failed customer/team notifications and retry only through safe idempotent flows.
- Check low-stock alerts and event sales windows.
- Review suspicious login, OTP and order activity.
- Export reports only for approved purposes; exports must be audited.

## Payment exception handling
Never mark a booking paid from a screenshot, customer claim or browser success page. Locate booking and Razorpay IDs; verify payment status in Razorpay/platform reconciliation. If captured but booking remains pending, inspect webhook event and reconciliation. If amount/order/customer does not match, hold for Super Admin review. Do not create a second booking until the first order is reconciled.

## Refund and cancellation
Check published event policy and booking/payment state. Require authorized role and reason. Submit refund through server-side Razorpay integration; persist provider refund ID/state. Notify customer only after provider state is known. Preserve original transaction records and audit actor, reason, amount and timestamps.

## Event publication checklist
- Event title, dates, timezone, venue and address verified.
- Description, approved artwork and contact details present.
- Product catalogue, prices, quantities, limits and sales windows approved.
- Terms, cancellation/refund and entry rules published.
- Checkout and inventory concurrency tests pass.
- OTP and email delivery verified.
- Razorpay test payment, webhook and reconciliation pass.
- Admin role/event scopes verified.
- Customer support escalation assigned.
- Super Admin explicitly approves publication.

## Incident response
### Payment outage
Pause new checkout by closing sales or disabling order creation. Preserve pending bookings. Reconcile existing Razorpay orders after recovery.

### Inventory inconsistency
Pause affected product sales. Preserve logs. Reconcile reservations, bookings and captured payments. Correct inventory only through audited admin action, then test before resuming.

### Credential exposure
Revoke/rotate the affected key in provider dashboard, update deployment secret store, redeploy and inspect access history. Never paste credentials into chat or source control.

### Suspected unauthorized access
Suspend account, revoke sessions, preserve audit evidence, rotate credentials if needed and review role assignments.

### Email/SMS outage
Payment processing should remain independent. Queue and retry notifications. If OTP verification cannot be completed safely, pause OTP-dependent login/checkout.

## Backups and recovery
Enable managed database backups appropriate to the selected Supabase plan. Verify recoverable backup before schema changes. Run periodic restore drills into a non-production project. Define recovery point/time objectives after business requirements are agreed. Keep exports encrypted and access-controlled.

## Launch-day checklist
- Confirm production domain and TLS.
- Confirm production Supabase project and Auth redirect URLs.
- Confirm live Razorpay keys and webhook secret exist only in production.
- Confirm webhook URL is reachable and events process correctly.
- Confirm OTP and email provider status.
- Confirm event publication and catalogue availability.
- Make a controlled low-value live test purchase only if approved by finance/operations; reconcile/refund according to policy.
- Monitor API errors, webhook lag, failed payments, inventory and email delivery.
- Keep incident owner and customer support contact available.
