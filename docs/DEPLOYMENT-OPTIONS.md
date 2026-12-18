# BBE Tickets — Deployment Options and Release Plan

Status: Working decision draft
Recommended first deployment: Vercel + Supabase

## 1. Deployment goals
- Preserve current static HTML/CSS/JavaScript and Node-style API structure.
- Separate preview, staging and production.
- Keep database, payment, OTP, email and cron secrets outside source control and browser bundles.
- Support rollback, logs, backups and controlled promotion to live payments.

## 2. Option A — Vercel + Supabase (recommended)
Best fit for the current repository: static pages plus /api/*.js serverless functions.

Components:
- GitHub repository connected to Vercel.
- Production deploy from main; preview deploys for branches/pull requests.
- Supabase hosted PostgreSQL and Auth.
- Razorpay Checkout and webhooks.
- MSG91 OTP after API and approved template validation.
- Transactional email provider selected after sender/domain review (Resend, ZeptoMail or Amazon SES).

Advantages: minimal rewrite, Git-based deployments, preview environments, managed TLS/CDN, Node serverless functions and straightforward environment variables.
Trade-offs: serverless execution limits; scheduled expiry/reconciliation requires Vercel Cron or an external scheduler; all scheduled jobs must be idempotent. Inventory correctness belongs in Postgres transactions/RPC, not in-memory API code.

Deployment steps:
1. Import jaydevrudkiya-max/BBE-Tickets into Vercel.
2. Set repository root as project root. Confirm static build defaults; no framework build command should be assumed for the current plain HTML site.
3. Add environment variables independently for Preview, Staging and Production.
4. Add the approved custom domain and verify DNS/TLS.
5. Create separate Supabase staging and production projects; apply versioned migrations.
6. Configure Supabase Auth redirect URLs and OTP provider.
7. Configure Razorpay test credentials and webhook for staging.
8. Run full staging rehearsal and promote only after sign-off.

## 3. Option B — Netlify + Supabase
Suitable for static hosting and deploy previews. The current Vercel-style /api/*.js functions need migration/adaptation to Netlify Functions and routing configuration; do not expect them to work unchanged. Validate raw webhook body handling, environment variables, scheduled functions and redirects. Same Supabase/Razorpay/OTP/email integrations.

## 4. Option C — Cloudflare Pages/Workers + Supabase
Good edge delivery option, but current Node serverless handlers need adaptation to Workers runtime. Validate every dependency and raw webhook processing. Confirm supported database connectivity for Workers; do not assume direct TCP PostgreSQL access in every Worker environment. More migration/testing than Vercel.

## 5. Option D — VPS / self-hosted Node + Supabase
Possible using a VPS provider such as Hetzner, DigitalOcean, AWS Lightsail or equivalent. Run Node LTS behind Nginx/Caddy with TLS, firewall, process manager/container, patching and monitoring. Supabase can remain managed for database/Auth. A VPS can run always-on workers for expiry, retries and reconciliation.
Trade-off: BBE owns server hardening, patching, backups, scaling and incident response. Not the simplest first release.

## 6. Environment topology
| Environment | Application hosting | Database/Auth | Payment mode | Purpose |
|---|---|---|---|---|
| Local | Local server / Vercel CLI | Local or dev Supabase project | Razorpay test | Developer checks |
| Preview | Vercel Preview | Dedicated staging Supabase | Razorpay test | Branch review |
| Staging | Vercel staging deployment/domain | Staging Supabase | Razorpay test | Full rehearsal |
| Production | Vercel custom domain | Production Supabase | Razorpay live | Public sales |

Never point previews at production data. Keep test/live Razorpay credentials separate and protect admin preview deployments.

## 7. Environment variables
Server-only:
- SUPABASE_URL
- SUPABASE_ANON_KEY (only where server requires it)
- SUPABASE_SERVICE_ROLE_KEY
- RAZORPAY_KEY_ID
- RAZORPAY_KEY_SECRET
- RAZORPAY_WEBHOOK_SECRET
- MSG91_AUTH_KEY and approved template/sender identifiers after integration
- EMAIL_PROVIDER_API_KEY
- APP_BASE_URL
- CRON_SECRET
- Provider-specific sender/domain settings

Browser-safe only:
- Supabase project URL
- Supabase anon/public key
- Razorpay key ID

Never expose service-role key, Razorpay secret, webhook secret, MSG91 token, email API key or cron secret in HTML, client JavaScript or public repository configuration.

## 8. Domain plan
Suggested hostnames (exact domain pending):
- tickets.<approved-domain> — customer platform
- tickets.<approved-domain>/admin — protected admin workspace
- staging-tickets.<approved-domain> — staging
Configure DNS at registrar, verify HTTPS and update Supabase Auth redirect allowlists and Razorpay webhook URLs.

## 9. Release procedure
1. Merge reviewed changes to release branch.
2. Deploy staging and run automated smoke tests.
3. Verify backup before database migrations; use backward-compatible migrations.
4. Test customer booking, OTP, payment, webhook, role scopes, exports and notifications.
5. Verify Razorpay webhook delivery and reconciliation.
6. Obtain explicit go-live approval; enable live credentials only after sign-off.
7. Promote production deployment.
8. Monitor API errors, webhook lag, payment exceptions, booking conversion, inventory and email delivery.
9. Roll back application deployment if required. Database rollback needs a reviewed migration plan; never blindly revert schema after live transactions.

## 10. Recommendation
Start with Vercel + Supabase because it fits the current repository and minimizes rewrite. Keep Netlify and Cloudflare as alternatives if hosting requirements change. Consider VPS only when always-on background processing or operational control justifies the maintenance overhead.

## 11. Current deployment readiness
Not ready for public sales. Existing repository contains initial schema and payment/API scaffolding, but OTP, customer booking UI, real admin authentication/data wiring, atomic inventory reservation, webhook deduplication/reconciliation, refunds, notifications and end-to-end tests are incomplete. Keep Aflaatoon Bazaar unpublished and use Razorpay test mode until release gates pass.
