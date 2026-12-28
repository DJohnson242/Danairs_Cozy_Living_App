# Supabase Migrations

This directory stores the version-controlled SQL migration files for the Danair's Cozy Living App database.

## Rules

- Use timestamped migration filenames, for example `YYYYMMDDHHMMSS_description.sql`.
- Keep each migration focused and safe to apply in order.
- Commit every migration to GitHub so the database schema can be reproduced.
- Do not add Supabase secret keys, passwords, or other credentials.
- Do not edit or rewrite an already-applied migration. Create a new migration for later changes.

## Applied database history

The Supabase project reports these four applied migrations, and the matching original SQL files are stored in this directory:

1. `20261228155620_core_database_foundation` — original SQL recovered from the verified Supabase migration history.
2. `20261228155801_customer_account_profile_automation` — original SQL recovered from the verified Supabase migration history.
3. `20261228160957_secure_rls_auto_enable_function_permissions` — SQL file stored in this directory.
4. `20261228161453_restrict_profile_updates_and_manage_updated_at` — SQL file stored in this directory.

All four migration files are present in version control. The first two files were restored using their exact original SQL statements from Supabase's migration history. These migrations are already applied to the database; do not run them again.
