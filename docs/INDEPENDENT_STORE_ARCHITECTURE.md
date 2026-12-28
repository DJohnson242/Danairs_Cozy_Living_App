# Independent Store Architecture

## Goal

Build an independent Danair's Cozy Living store where the website and installable app share one central commerce system. Shopify may be temporary or optional, but the store must not depend on Shopify as its permanent foundation.

## Main components

### 1. Customer website and PWA
- The website is the primary storefront.
- The PWA provides an installable mobile experience.
- Both use the same backend and business rules.
- The approved Home and Store layouts, colours, spacing, and collection decisions remain the design authority.

### 2. Central backend
The backend is responsible for:
- Product catalogue, collections, variants, and prices.
- Customer accounts and authorization.
- Cart and checkout session management.
- Order creation and status.
- Gift-card issuance, balances, and redemption.
- Digital-product and audiobook entitlements.
- Newsletter consent and subscription preferences.
- Supplier and fulfillment records.
- Administrative product and order management.

### 3. Database and file storage
- Store structured catalogue, customer, order, gift-card, and fulfillment records in a managed database.
- Store digital files in private object storage.
- Keep secrets and privileged credentials outside the public repository.
- Back up data and define restoration procedures before launch.

### 4. Payment provider
The store must use a provider that confirms it can onboard the business and support the intended customer markets and settlement needs.

Before selection, verify:
- Business and country eligibility.
- Supported currencies and customer payment methods.
- Fees, settlement timing, reserves, refunds, and chargebacks.
- Hosted checkout or secure tokenization options.
- API and webhook support.
- Required business registration, banking, and compliance documents.

No payment provider has been selected or connected. Do not build a fake payment form or collect card details directly.

### 5. Physical products and suppliers
- Customers order through the independent store.
- Orders are recorded in the central backend.
- Supplier fulfillment may initially be handled manually.
- Supplier automation is added only after a suitable supplier and reliable integration are confirmed.
- Shipping regions, freight-forwarding arrangements, costs, and delivery estimates must be verified before being promised.

### 6. Digital products and audiobooks
- Payment must be verified server-side before access is granted.
- Files and listening access must be protected by customer authorization.
- Digital entitlements must be linked to the customer's order/account.
- Provide clear access and support instructions.

### 7. E-gift cards
- Generate unique gift-card codes on the backend.
- Track balances and transactions securely.
- Allow redemption at checkout.
- Prevent duplicate redemption and double-spending.
- Provide clear purchase, delivery, expiry, and refund terms after applicable rules are confirmed.

### 8. Customer accounts and email subscriptions
- Provide secure registration, login, logout, and account recovery.
- Customers may view only their own account and order data.
- Newsletter signup records consent and supports unsubscribe.
- Marketing messages are sent only with appropriate consent.

## Suggested implementation phases

1. Complete and test the frontend/PWA shell.
2. Choose hosting, backend runtime, database, and private file storage.
3. Confirm payment provider eligibility and requirements.
4. Implement catalogue and admin product management.
5. Implement customer accounts and secure sessions.
6. Implement cart, checkout, payment verification, orders, and gift cards.
7. Implement protected digital delivery and audiobook access.
8. Implement email subscription and transactional email.
9. Implement supplier and fulfillment workflow.
10. Test security, accessibility, mobile behavior, backup, and the full purchase journey.

## Important boundaries

- The current repository does not yet implement the backend or live commerce features.
- The app and website should not become separate stores with separate inventories or customer records.
- No credentials, payment details, customer records, or private digital files belong in public frontend code or GitHub.
- Do not claim launch readiness until the full customer journey and operational requirements have been tested.
