# Security Baseline

Security and customer trust are requirements from the beginning of the project.

## Non-negotiable rules

1. Never commit API keys, passwords, access tokens, private keys, recovery codes, or payment credentials.
2. Never put Shopify Admin API credentials or other privileged secrets in HTML, CSS, JavaScript, or a public repository.
3. Do not collect or store payment card details in this app.
4. Do not expose customer order details or downloadable files through public, guessable URLs.
5. Do not collect personal information until the purpose, retention period, access rules, and privacy notice are defined.

## Architecture

- Treat browser code as public and inspectable.
- Use a trusted server for privileged API calls and authorization checks.
- Validate all input on the server; client-side validation is for usability only.
- Apply least-privilege access to integrations and service accounts.
- Use HTTPS for all production traffic.
- Keep development, test, and production credentials separate.
- Never use real customer data in development fixtures.

## Shopify integration

- Use the Storefront API only for the public storefront capabilities it supports.
- Keep Admin API access on the server and grant only the minimum required scopes.
- Store secrets in the deployment platform's secret manager or environment configuration.
- Verify webhook signatures before processing webhook events.
- Make webhook processing idempotent and log failures without logging sensitive payloads.
- Use Shopify-hosted checkout or another approved secure payment flow.

## Customer accounts and downloads

Before implementing accounts:
- Define authentication and account recovery behavior.
- Protect sessions with secure, HttpOnly, and appropriate SameSite cookies when using cookie-based sessions.
- Require server-side authorization for every order and download request.
- Prevent one customer from accessing another customer's information.
- Use expiring, access-controlled download links where appropriate.
- Rate-limit login, recovery, and other abuse-prone endpoints.

## Privacy and operations

- Publish an accurate privacy notice before collecting customer data.
- Collect the minimum information needed for each feature.
- Define retention and deletion procedures.
- Restrict production data access and review access periodically.
- Maintain dependency updates, backups, and an incident-response process.
- Avoid logging passwords, tokens, payment data, or unnecessary personal information.

## Before launch

- Review dependencies and remove unused packages.
- Scan the repository for accidentally committed secrets.
- Test authorization boundaries and download access.
- Configure secure headers, HTTPS, and production environment variables.
- Test backup and recovery procedures.
- Complete privacy, legal, and operational review appropriate to the markets served.

This document is a baseline, not a security certification or legal advice. The production design must be reviewed and tested before handling customer information or payments.
