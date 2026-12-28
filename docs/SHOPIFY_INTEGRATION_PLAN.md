# Shopify Integration Plan

## Goal

Connect the Danair's Cozy Living app to the existing Shopify store only after the owner approves the integration design and credentials workflow.

The app and Shopify storefront are separate projects. This repository must not modify the live Shopify theme.

## Intended responsibilities

Shopify should remain the source of truth for:
- Product titles, descriptions, images, and prices.
- Product and variant availability.
- Checkout and payment processing.
- Orders and fulfillment status.
- Customer records, subject to the approved account model.

The app may provide a mobile-first discovery and browsing experience.

## Preferred approach

1. Confirm the store domain and the exact storefront experience required.
2. Use Shopify Storefront API for public catalog and cart capabilities supported by the current API version.
3. Use Shopify-hosted checkout for payment.
4. Keep any Admin API operations on a trusted backend only.
5. Use authenticated, server-side authorization for customer-specific order and download information.
6. Verify webhook signatures before trusting event notifications.
7. Document scopes, data flows, retention, and failure handling before launch.

## Secrets and access

- Never place Admin API tokens in frontend code or Git history.
- Use a secret manager or protected environment variables on the backend.
- Request the minimum scopes necessary.
- Rotate credentials if exposure is suspected.
- Do not paste credentials into chat or commit them to this repository.

## Decisions still required

- Confirm that Shopify is the approved source of product data.
- Decide whether the app is a standalone PWA or a Shopify-connected custom storefront.
- Decide whether customer sign-in will use Shopify customer account capabilities or another supported secure approach.
- Decide how digital products will be fulfilled and access-controlled.
- Confirm shipping regions, delivery expectations, taxes, and support processes.

## Not implemented yet

No Shopify API calls, credentials, checkout, customer login, order sync, or digital download authorization are implemented in the initial repository foundation.
