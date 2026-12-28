# Danair's Cozy Living App

A mobile-first coastal shopping experience for **Danair's Cozy Living**, planned as an independent website and installable Progressive Web App (PWA).

## Project direction

The website and app are intended to share one central store system. Shopify may be used temporarily or as an optional service, but it is not the required long-term foundation.

The visual direction is calm, simple, relaxed, and coastal. The approved design reference and proportions remain the source of truth. The current repository files are the initial frontend foundation; do not redesign the approved layout or replace completed core files without the owner's approval.

Brand palette references:
- Deep teal: `#0B4F50`
- Pale blue: `#E3F4FC`
- Soft white and sand-inspired neutrals
- Store collection buttons: misty yellow `#FFF8D9` with dark ocean-blue text `#174A70`

Use the exact brand name **Danair's Cozy Living**. Do not add “242” to customer-facing brand names or copy.

## Planned customer experience

- Browse coastal home décor, beach accessories, and the approved Bahamian Flavoured collection.
- Discover digital calendars and planners, wedding and party invitations, printable books, audiobooks, and other approved digital products.
- Create and access a customer account.
- Subscribe to email updates.
- Purchase and redeem e-gift cards.
- Complete purchases through a secure checkout integrated with the store.
- Access order information and purchased digital products through protected customer access.
- Receive clear support and delivery information.

These are project requirements, not claims that the features are already implemented.

## Current repository status

The initial frontend foundation is in place:
- `index.html`
- `styles.css`
- `app.js`
- `manifest.webmanifest`
- `service-worker.js`

The storefront is currently a preview. Live product management, customer accounts, newsletter processing, gift-card balances, checkout, payment processing, order management, supplier fulfillment, and protected digital delivery are not connected yet.

## Intended independent store architecture

The planned system has one central backend shared by the website and app. It will eventually manage:
- Product catalogue and pricing.
- Customer accounts and access.
- Cart, checkout, payments, and orders.
- E-gift card codes, balances, and redemption.
- Secure digital-product and audiobook access.
- Supplier and fulfillment records.
- Email subscription preferences and transactional messages.

The implementation must use trusted backend services for privileged operations. Payment details must be handled by an eligible, approved payment provider; this app must not collect or store card numbers.

See:
- [Independent Store Architecture](docs/INDEPENDENT_STORE_ARCHITECTURE.md)
- [Product Requirements](docs/PRODUCT_REQUIREMENTS.md)
- [Security Baseline](docs/SECURITY_BASELINE.md)
- [Project Status and Finish Checklist](docs/PROJECT_STATUS_AND_FINISH_CHECKLIST.md)
- [Optional Shopify Reference](docs/SHOPIFY_INTEGRATION_PLAN.md)

## Run locally

Open `index.html` for a basic preview. For service-worker, offline, and install behavior, serve the repository over HTTPS or use a local development server.

## Security principles

- Never commit passwords, API secrets, private keys, access tokens, payment credentials, or customer data.
- Treat all browser code as public and inspectable.
- Keep privileged operations and secrets on a trusted backend.
- Use a payment provider's approved secure checkout flow.
- Protect customer accounts, orders, and digital files with server-side authorization.
- Collect only the customer information needed for a clearly stated purpose.

## Roadmap

1. Finish and test the frontend/PWA foundation.
2. Confirm hosting, backend, database, and security design.
3. Confirm a payment provider that supports the business and intended markets.
4. Build customer accounts, catalogue, checkout, orders, and gift cards.
5. Add secure digital delivery, audiobook access, email subscriptions, and supplier workflows.
6. Test the complete customer journey before launch.

## Ownership and decisions

Brand, layout, product-category, and business decisions require the owner's approval. Do not change the approved design, edit completed core files, publish a live store, connect payment services, or activate customer data collection without explicit approval.
