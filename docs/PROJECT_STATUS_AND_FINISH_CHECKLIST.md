# Project Status and Finish Checklist

Last reviewed: 2026-12-28

## Frontend and approved screens

- [x] `index.html` contains the Home screen and Store screen.
- [x] Home screen content sections and links are implemented.
- [x] Store screen sections are implemented for Coastal Essentials, Digital Products, and A Touch of the Bahamas.
- [x] Bottom navigation connects Home, Shop, Digital, and Contact.
- [x] Responsive styling and accessible labels are included.
- [x] `app.js` includes safe service-worker registration and existing collection-filter logic.
- [x] PWA manifest uses the uploaded brand PNG as the install icon source.
- [x] Service worker app-shell cache version updated for the new Home screen.
- [x] Brand image and coastal scene assets are present in the repository.
- [ ] Replace the Home hero's temporary existing coastal-scene crop with the exact approved porch/deck hero photo from the Home master reference.
- [ ] Verify all image crops and exact proportions against the approved Home and Store reference images on a real phone.
- [ ] Verify icon rendering and install behavior on supported Android and iOS browsers.
- [ ] Enable GitHub Pages or another HTTPS host and confirm the deployed site URL.
- [ ] Test offline shell behavior, cache updates, navigation, accessibility, and responsive layouts on the deployed site.

## Project documentation

- [x] README aligned with independent-store direction.
- [x] Product requirements documented.
- [x] Security baseline documented.
- [x] Independent store architecture documented; no external storefront-platform integration is part of the project.
- [x] Planned customer accounts, newsletter signup, and e-gift cards recorded.
- [x] Backend and payment work clearly marked as not implemented.

## Independent commerce system — future build

- [ ] Confirm hosting, backend runtime, and database.
- [ ] Confirm private digital-file storage.
- [ ] Verify payment provider eligibility, fees, settlement, and integration for the Bahamas and intended customer markets.
- [ ] Build catalogue and admin product management.
- [ ] Build customer accounts and account recovery.
- [ ] Build cart and secure checkout.
- [ ] Verify payment server-side and create orders.
- [ ] Build e-gift card purchase, balances, and redemption.
- [ ] Build protected digital downloads and audiobook access.
- [ ] Build email subscription consent and unsubscribe.
- [ ] Build supplier and fulfillment workflow.
- [ ] Add order notifications and customer support processes.
- [ ] Complete privacy, security, and operational reviews.

## Definition of completion

The Home and Store frontend screens are coded, but the frontend/PWA release is not yet verified until the approved hero asset is in place, GitHub Pages or another HTTPS host is enabled, and installation, offline behavior, phone layout, navigation, and accessibility have been tested on the actual deployed site.

The full store is not complete until the backend, payment provider, customer accounts, order management, gift cards, digital delivery, newsletter, and fulfillment workflows are implemented and tested end to end.

Do not claim a feature is operational until its full customer journey has been tested. Preserve the owner's approved design and decisions in all future work.
