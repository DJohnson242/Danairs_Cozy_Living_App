# Optional Shopify Integration Reference

## Status

Shopify is **not the required long-term foundation** for Danair's Cozy Living. The agreed direction is an independent website and app sharing one central store backend.

Shopify may be considered as a temporary or optional service only if the owner later chooses it after reviewing costs, business needs, and migration implications.

## If Shopify is used temporarily

- Keep the live Shopify theme separate from this repository.
- Do not modify or publish Shopify theme changes from this project without explicit approval.
- Never put Shopify Admin API credentials in frontend code or Git history.
- Keep privileged API access on a trusted backend.
- Use a supported secure checkout flow.
- Document how product, order, customer, and digital-product data would be exported or migrated.

## Not a current implementation requirement

This repository does not need to depend on Shopify to proceed with the independent-store architecture. No Shopify API calls, credentials, checkout, customer login, order synchronization, or download authorization are currently implemented.

## Reconsideration requires approval

Any decision to connect Shopify must be made explicitly by the owner. This reference does not authorize a connection, payment setup, subscription, theme edit, or publication.
