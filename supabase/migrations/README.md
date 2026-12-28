# Supabase Migrations

This directory stores the version-controlled SQL migration files for the Danair's Cozy Living App database.

## Rules

- Use timestamped migration filenames, for example `YYYYMMDDHHMMSS_description.sql`.
- Keep each migration focused and safe to apply in order.
- Commit every migration to GitHub so the database schema can be reproduced.
- Do not add Supabase secret keys, passwords, or other credentials.
- Do not edit or rewrite an already-applied migration. Create a new migration for later changes.

## Applied database history

The Supabase project reports these six applied migrations. The SQL files in this directory match the statements recorded in the project's migration history.

1. `20261228155620_core_database_foundation.sql` — creates the core customer, catalog, order, newsletter, and gift-card tables; indexes; initial grants; and row-level security policies.
2. `20261228155801_customer_account_profile_automation.sql` — creates customer profiles automatically from Supabase Auth sign-ups and removes client-side profile insertion.
3. `20261228160957_secure_rls_auto_enable_function_permissions.sql` — restricts execution of the RLS auto-enable event-trigger function.
4. `20261228161453_restrict_profile_updates_and_manage_updated_at.sql` — limits customer profile updates to approved fields and maintains the update timestamp automatically.
5. `20261228200833_restrict_customer_order_payment_metadata.sql` — limits customer order reads to approved order fields and keeps payment-provider references restricted.
6. `20261228200906_limit_public_newsletter_insert_fields.sql` — limits public newsletter sign-up inserts to the email field.

## Important

- These six migrations are already applied to the connected Supabase database. Do not run them again against that database.
- Keep the migration filenames and SQL statements unchanged after application.
- Apply future schema changes as new timestamped migration files and record them in Supabase and GitHub.
- Gift-card tables remain inaccessible to public and authenticated client roles; gift-card operations must be implemented through trusted server-side processing.
- Payment-provider credentials and references must remain server-side. Never commit secret API keys, service-role keys, passwords, or customer payment secrets.
