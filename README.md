# Danair's Cozy Living App

A mobile-first coastal shopping experience for **Danair's Cozy Living**, planned as an independent website and installable Progressive Web App (PWA).

## Project direction

The website and app are intended to share one central store system. Shopify may be used temporarily or as an optional service, but it is not the required long-term foundation.

The visual direction is calm, simple, relaxed, and coastal. The approved Home and Store reference images are the source of truth for layout and proportions. Use the exact brand name **Danair's Cozy Living** and do not add “242” to customer-facing brand names or copy.

Brand palette:
- Deep teal: `#0B4F50`
- Pale blue: `#E3F4FC`
- Misty yellow: `#FFF8D9`
- Dark ocean blue: `#174A70`

## Current build

The repository now contains coded Home and Store screens, a responsive coastal layout, bottom navigation, the uploaded brand image, a PWA manifest, and a service worker.

The Home screen includes:
- Coastal welcome hero and collection call-to-action.
- Two side-by-side collection cards.
- A Touch of the Bahamas section.
- The “Life goes better with sandy toes” brand message.

The Store screen includes:
- Coastal Essentials.
- Digital Products.
- A Touch of the Bahamas.

The current Home hero uses an existing coastal-scene image crop as a temporary visual. It still needs the exact approved porch/deck hero image from the Home master reference before visual sign-off.

## Planned customer experience

- Browse coastal home décor, beach accessories, and the approved Bahamian Flavoured collection.
- Discover digital calendars and planners, wedding and party invitations, printable books, audiobooks, and other approved digital products.
- Create and access a customer account.
- Subscribe to email updates.
- Purchase and redeem e-gift cards.
- Complete purchases through a secure checkout integrated with the store.
- Access order information and purchased digital products through protected customer access.

These are project requirements, not claims that the features are already implemented.

## Current limitations

This is a frontend/PWA preview. Live product management, customer accounts, newsletter processing, gift-card balances, checkout, payment processing, order management, supplier fulfillment, and protected digital delivery are not connected yet.

The PWA also still requires an HTTPS deployment and real-device installation, offline, and layout testing.

## Intended independent store architecture

The planned system has one central backend shared by the website and app. It will eventually manage product catalogue and pricing, customer accounts, cart, checkout, payments, orders, e-gift cards, protected digital products, supplier fulfillment, and email subscription preferences.

The implementation must use trusted backend services for privileged operations. Payment details must be handled by an eligible, approved payment provider; this app must not collect or store card numbers.

See:
- [Independent Store Architecture](docs/INDEPENDENT_STORE_ARCHITECTURE.md)
- [Product Requirements](docs/PRODUCT_REQUIREMENTS.md)
- [Security Baseline](docs/SECURITY_BASELINE.md)
- [Project Status and Finish Checklist](docs/PROJECT_STATUS_AND_FINISH_CHECKLIST.md)
- [Optional Shopify Reference](docs/SHOPIFY_INTEGRATION_PLAN.md)

## Publish with GitHub Pages

1. Open the repository on GitHub.
2. Open **Settings** → **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch **main** and folder **/(root)**, then save.
5. Wait for GitHub Pages to provide the HTTPS site address.
6. Open that address on a phone and test the app before sharing it.

If GitHub Pages is unavailable for the repository, choose another HTTPS host that can serve the repository's static files.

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
