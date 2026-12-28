# Product Requirements

## 1. Purpose

Create a simple, mobile-first shopping experience for Danair's Cozy Living. The website and installable app should share one central store system and present the brand's approved coastal collections and digital products clearly.

This document records planned requirements. It does not mean the features are already implemented.

## 2. Brand and experience

- Use the exact brand name **Danair's Cozy Living**.
- Keep the experience coastal, calm, welcoming, and uncomplicated.
- Preserve the approved Home master layout and the agreed Store layout, proportions, spacing, and colours.
- Use the established coastal palette, including deep teal `#0B4F50`, pale blue `#E3F4FC`, misty yellow `#FFF8D9`, and dark ocean blue `#174A70`.
- Do not add “242” to customer-facing brand text.
- Do not add, remove, rename, or reorganize approved collections without the owner's approval.
- Design for phone screens first, then adapt to larger screens.

## 3. Approved collection direction

The store is intended to include:
- Coastal home décor.
- Beach accessories.
- Bahamian Flavoured.
- Calendars and planners.
- Wedding and party invitations.
- Printable books and audiobooks.
- Other approved digital downloads.
- E-gift cards.

Only show collections and products when there is real content to display. Do not make empty or duplicate collection cards.

## 4. Customer features

### Customer accounts
- Allow customers to register, sign in, recover access, and securely view their own account information.
- Require server-side authorization for customer-specific information.

### Email subscription
- Provide an email signup for customers who choose to subscribe.
- Record consent and provide a clear unsubscribe route.
- Do not collect or send marketing email without appropriate consent.

### E-gift cards
- Allow customers to choose an available gift-card amount and purchase an e-gift card.
- Generate unique codes and maintain balances securely on the backend.
- Allow valid balances to be redeemed during checkout.
- Prevent guessing, reuse, or unauthorized alteration of codes and balances.

### Product discovery and details
- Browse approved physical and digital collections.
- Search and filter when the catalogue supports it.
- Show accurate titles, descriptions, prices, availability, images, formats, and delivery terms.
- Do not display placeholder prices as real prices.

### Checkout and orders
- Provide a secure checkout integrated with the store experience.
- Use an eligible payment provider's approved processing flow.
- Show order status only from a trusted source.
- Do not store payment-card details in the app.

### Digital products and audiobooks
- Deliver purchased files only to authorized customers.
- Provide the planned audiobook listening/access experience for purchased titles.
- Protect downloads and listening access with server-side authorization.

### Physical products and supplier fulfillment
- Support the approved coastal physical-product catalogue.
- Begin with a clearly managed manual supplier workflow if supplier automation is not yet available.
- Automate supplier ordering only after a reliable supplier integration is selected and tested.
- Do not promise shipping destinations or delivery dates until they are confirmed.

## 5. Shared website and app system

The website and PWA should use one central backend, catalogue, customer system, order system, and business rules. They should not become two separate stores with conflicting product or customer records.

## 6. Initial release versus future implementation

The current repository is the frontend/PWA foundation and preview. It does not yet include live catalogue management, customer authentication, newsletter processing, gift-card accounting, payment processing, order management, supplier integration, or protected digital delivery.

## 7. Accessibility and quality

- Use semantic HTML and descriptive labels.
- Support keyboard navigation and visible focus.
- Maintain readable contrast and scalable text.
- Provide useful empty, loading, success, and error states.
- Test on common mobile screen sizes and browsers.
- Never represent a feature as operational until its full customer journey has been tested.

## 8. Acceptance criteria

- The storefront follows the approved layout and remains usable on a phone without horizontal scrolling.
- Collection labels and groupings match the owner's approved decisions.
- Sample content is clearly identified as a preview until live data is connected.
- Customer information and payment operations are protected by trusted backend services.
- Website and app use the same central store data.
- No secrets or customer data are stored in frontend files or committed to GitHub.
