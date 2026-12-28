# Security Baseline

Security and customer trust are requirements from the beginning of the project.

## Non-negotiable rules

1. Never commit API keys, passwords, access tokens, private keys, recovery codes, payment credentials, or customer data.
2. Treat all browser code as public and inspectable.
3. Never collect or store payment-card details in this app.
4. Do not expose customer orders, account information, or downloadable files through public, guessable URLs.
5. Do not collect personal information until its purpose, consent, retention period, access rules, and privacy notice are defined.

## Architecture

- Use a trusted backend for privileged operations and authorization.
- Keep the website and app connected to one central catalogue and store backend.
- Validate all input on the server; client-side validation is for usability only.
- Apply least-privilege access to integrations and service accounts.
- Use HTTPS for all production traffic.
- Keep development, test, and production credentials separate.
- Never use real customer data in development fixtures.
- Use a payment provider's approved hosted or tokenized payment flow.

## Customer accounts

Before implementing accounts:
- Define registration, sign-in, sign-out, and account recovery behavior.
- Use secure session handling.
- Require server-side authorization for every customer-specific request.
- Prevent one customer from accessing another customer's information.
- Rate-limit login, recovery, and other abuse-prone endpoints.
- Do not expose passwords, reset tokens, or session secrets in logs.

## Payments and gift cards

- Select a payment provider only after confirming business eligibility, supported countries, fees, settlement, refunds, and integration requirements.
- Keep provider secrets on the backend.
- Verify payment status server-side before confirming an order or releasing a digital product.
- Do not trust a browser success message as proof of payment.
- Store gift-card codes securely; do not expose internal balances or allow client-side balance changes.
- Make gift-card redemption atomic and prevent double-spending.
- Maintain auditable records for issuance, redemption, refunds, and adjustments.

## Digital products and audiobooks

- Require authenticated, server-authorized access to purchased content.
- Use short-lived or otherwise access-controlled download links where appropriate.
- Prevent one customer from accessing another customer's purchases.
- Do not rely on hidden frontend links as access control.

## Email subscriptions and privacy

- Record the customer's subscription choice and relevant consent evidence.
- Provide a working unsubscribe route.
- Collect only the information needed for the stated purpose.
- Define retention and deletion procedures.
- Do not send marketing email without appropriate consent.

## Supplier and fulfillment operations

- Store supplier credentials only in protected backend configuration.
- Share only the customer and order information necessary for fulfillment.
- Define supplier access, order status handling, cancellation, and error recovery.
- Do not promise shipping or delivery timelines that have not been confirmed.

## Before launch

- Review dependencies and remove unused packages.
- Scan the repository for accidentally committed secrets.
- Test authorization boundaries, payment confirmation, gift-card redemption, and download access.
- Configure secure headers, HTTPS, and production environment variables.
- Test backup and recovery procedures.
- Complete privacy, legal, payment-provider, and operational reviews appropriate to the markets served.

This document is a baseline, not a security certification or legal advice. The production design must be reviewed and tested before handling customer information or payments.
