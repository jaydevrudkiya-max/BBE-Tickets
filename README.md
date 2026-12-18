# BBE Tickets

Multi-event ticketing and event-commerce platform for Blue Bandana Entertainment.

## Project documentation
- [Master product and technical plan](docs/MASTER-PLATFORM-PLAN.md)
- [Deployment options and environments](docs/DEPLOYMENT-OPTIONS.md)
- [Implementation roadmap](docs/IMPLEMENTATION-ROADMAP.md)
- [Operations and launch runbook](docs/OPERATIONS-RUNBOOK.md)
- [Initial deployment checklist](DEPLOYMENT.md)

## Recommended deployment
Vercel + Supabase for the first release, with Razorpay for online payments. See the deployment options document for Netlify, Cloudflare and VPS alternatives.

## Current status
Backend foundations and planning documents are present. The platform is not production-ready and must not accept public payments yet. Customer OTP, customer booking UI, functional admin authentication/data wiring, atomic inventory reservation, robust webhook deduplication/reconciliation, refunds, notification delivery and end-to-end security testing remain outstanding.

Aflaatoon Bazaar is the first planned event (12–14 February 2027, Rajkot, Gujarat) and must remain unpublished until event details, product catalogue, prices, inventory, policies and test checkout are approved.
