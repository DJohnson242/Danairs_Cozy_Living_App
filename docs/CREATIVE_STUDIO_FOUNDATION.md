# Danair's Cozy Living — Creative Studio Foundation

## Purpose
Build a first-party, mobile-first design workspace inside the Danair's Cozy Living application. The studio is intended to reduce dependence on third-party design applications by giving the brand its own original layouts, editing tools, product drafts, and export workflow.

## Principles
- Original brand-owned layouts and vector artwork; do not depend on third-party stock templates.
- Preserve the approved coastal brand direction and colours.
- Phone-first interface with accessible controls.
- Keep the studio separate from customer-facing catalogue administration.
- Do not publish a design automatically; the owner reviews and approves every product.
- Never include artwork, fonts, or other assets unless the brand owns them or has the required licence.
- Keep private product source files and customer downloads out of public GitHub assets.

## First prototype
The initial Creative Studio page provides four starting layout labels: planner cover, calendar cover, invitation, and printable art. It includes editable heading, subtitle, supporting message, page size, and accent colour; a live SVG preview; optional local image placement for preview and print; saving and restoring a text/layout draft in the current browser's local storage; SVG export; and browser print-to-PDF.

This is a local-first prototype. Drafts are not synced to an account or cloud storage. Uploaded images are not persisted in the draft and are not embedded in the initial SVG export. The browser print-to-PDF workflow depends on the user's browser/device.

## Next development phases
1. Validate this prototype on Android and desktop; correct print sizing for A4, US Letter, and square output.
2. Add a multi-page document model and page manager.
3. Add a controlled library for original shapes, illustrations, colour palettes, and typography.
4. Add a reusable template system and reusable page components.
5. Add export checks, bleed/margins, print-safe settings, and accessible PDF output.
6. Add authenticated private draft storage only after the storage access model and account permissions are tested.
7. Add owner-controlled product records and an explicit review/publish workflow that connects to the existing catalogue.
8. Add customer digital delivery only after payment verification and protected storage are implemented.

## Security and ownership boundaries
The editor runs client-side and must treat all browser code as public. Do not add service-role keys, private tokens, payment data, or customer information to frontend code. Local drafts remain on the device/browser profile and may be lost if browser data is cleared. Never expose unreleased paid product files through a public URL. A product may appear in the live catalogue only after explicit owner approval and the existing secure commerce requirements are met.

## Current status
The first prototype is a standalone page in the feature branch feature/creative-studio-foundation. It does not alter the existing storefront navigation, catalogue, Supabase schema, or production branch. It is not yet merged or deployed.
