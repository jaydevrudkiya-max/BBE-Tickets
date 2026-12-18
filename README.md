# BBE Tickets

Ticketing platform for events organised by Blue Bandana Entertainment (BBE).

## Product vision

Give audiences a smooth way to discover events, buy tickets, and access digital passes. Give the BBE team a reliable back office for publishing events, managing ticket inventory and orders, and validating entry at the venue.

## Core workflows

### Attendees
- Discover upcoming and past events
- View event details, venue information, schedules, and ticket availability
- Select ticket categories and quantities
- Complete checkout and receive an order confirmation
- Access digital tickets and QR codes

### Organisers
- Create and publish events
- Configure ticket categories, prices, sales windows, and inventory limits
- Monitor orders, revenue, and attendee lists
- Issue refunds and manage cancellations
- Scan tickets and validate entry

### Platform administration
- Manage organisers, events, users, and permissions
- Review payments, refunds, and audit history
- Configure platform-wide settings and reporting

## Important product rules

- A ticket must never be issued until payment has been verified server-side.
- Ticket inventory must be reserved and decremented atomically to prevent overselling.
- Each ticket must have a unique, non-guessable identifier and signed or otherwise tamper-resistant QR payload.
- Entry validation must prevent duplicate check-ins and support a clear manual fallback.
- Never store raw card details; use a PCI-compliant payment provider.
- Record auditable order, refund, ticket-transfer, and check-in events.
- Make fees, taxes, refund terms, event policies, and checkout totals clear before payment.

## Suggested delivery phases

1. Product specification and UX flows
2. Public event listing and event detail pages
3. Ticket tiers, inventory, cart, and checkout
4. Payment verification, order management, and digital ticket delivery
5. Organiser dashboard and attendee management
6. QR scanning, check-in operations, refunds, and reporting
7. Security hardening, accessibility, testing, and launch

## Repository status

Initial project setup. The frontend framework, backend architecture, database, payment provider, hosting, and deployment workflow are yet to be selected.

## Development

Implementation and setup instructions will be added as the technology stack is selected.
