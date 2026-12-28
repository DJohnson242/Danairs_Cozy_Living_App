# Danair's Cozy Living App

A mobile-first coastal shopping experience for **Danair's Cozy Living**, planned as a separate application from the Shopify storefront.

## Project direction

The first release is planned as a Progressive Web App (PWA): a responsive website that customers can use on a phone and optionally install to their home screen.

The app's visual direction is calm, simple, relaxed, and coastal. The initial palette uses:
- Deep teal: `#0B4F50`
- Pale blue: `#E3F4FC`
- Soft white and sand-inspired neutrals

The brand is strictly coastal. Do not add “242” to customer-facing brand names or app copy.

## Planned customer experience

- Browse coastal home décor and accessories.
- Discover digital products such as calendars, planners, and invitations.
- View product details and prices.
- Continue to secure checkout through the connected commerce platform.
- Access order information and digital downloads through authenticated customer flows.
- Contact customer support.

## Current status

This repository contains the initial frontend foundation and project planning documents. Product listings, customer accounts, checkout, order tracking, and Shopify synchronization are **not connected yet**. The sample storefront content is illustrative only.

## Run locally

You can open `index.html` in a browser for a basic preview. For PWA service-worker and install behavior, serve the repository over HTTPS or use a local development server.

## Security principles

- Never commit passwords, API secrets, private keys, access tokens, or customer data.
- Do not place Shopify Admin API credentials in browser code.
- Use a trusted backend for privileged operations.
- Use Shopify-hosted checkout or another approved secure payment flow.
- Collect only the customer information required for a clear purpose.

See [Security Baseline](docs/SECURITY_BASELINE.md), [Product Requirements](docs/PRODUCT_REQUIREMENTS.md), and [Shopify Integration Plan](docs/SHOPIFY_INTEGRATION_PLAN.md).

## Roadmap

1. Establish the mobile-first storefront foundation.
2. Confirm the Shopify connection approach and product source.
3. Build secure customer and order workflows.
4. Test accessibility, privacy, security, and mobile behavior.
5. Prepare deployment and launch checks.

## Ownership and decisions

Brand and product decisions require the owner's approval. Do not publish, connect payment services, or change the live Shopify theme as part of this repository work without explicit approval.
