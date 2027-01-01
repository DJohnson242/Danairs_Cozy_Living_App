# Creative Studio — architecture and MVP
## Approved direction
A first-party, full editor workspace within Danair's Cozy Living, with local drafts and private account-backed cloud storage. It remains separate from the customer catalogue; no design is published automatically.

## Architecture
- Mobile-first HTML/CSS/JavaScript editor with SVG rendering.
- Versioned JSON project document: project metadata, ordered pages, page size/background, and editable text/shape/image elements.
- Editing: add/select/drag elements; edit text, size, colour, typeface and position; reorder/delete layers; add, duplicate, delete and switch pages.
- Local persistence: versioned JSON in browser localStorage, independent of login.
- Private cloud persistence: existing Supabase Auth session and owner-scoped RLS table. Cloud use begins only after migration is applied.
- Export: current page as SVG/PNG; browser print workflow for the current page.
- Product handoff remains a separate owner-approved future phase.

## Security
Frontend uses only the existing Supabase publishable key/session. No service-role key or private credential is introduced. RLS checks auth.uid() against owner_id for all operations. Local storage is not a backup and can be cleared by the browser. Images are embedded as data URLs, limited to 1.2 MB each; move assets to a private Storage bucket with owner-scoped policies before scaling. Do not store customer files, payment details or paid downloads in public assets.

## Implemented MVP
Four starter layouts; text, shapes and image elements; multi-page management; layer selection/reordering/deletion; drag positioning; element properties; page sizes/background; local save/restore; private cloud save/open; SVG/PNG export; print-to-PDF; responsive mobile layout.

## Remaining hardening
1. Apply migration and test cloud RLS with two separate accounts.
2. Move image binaries to private Storage with signed URLs.
3. Add autosave conflict handling, cloud delete/rename UI, undo/redo, zoom, guides, crop/resize handles and richer templates.
4. Test A4, Letter and square print output on Android and desktop.
5. Add automated tests and security review before merge/deployment.

## Release boundary
This work remains on feature/creative-studio-foundation. It is not merged or deployed and does not change the storefront or catalogue.