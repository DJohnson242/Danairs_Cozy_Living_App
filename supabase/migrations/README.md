# Supabase Migrations

This directory stores the version-controlled SQL migration files for the Danair's Cozy Living App database.

## Rules

- Use timestamped migration filenames, for example `YYYYMMDDHHMMSS_description.sql`.
- Keep each migration focused and safe to apply in order.
- Commit every migration to GitHub so the database schema can be reproduced.
- Do not add Supabase secret keys, passwords, or other credentials.
- Do not edit or rewrite an already-applied migration. Create a new migration for later changes.

## Applied database history

The Supabase project currently reports these applied migrations:

1. `20261228155620_core_database_foundation` — original SQL file not yet recovered.
2. `20261228155801_customer_account_profile_automation` — original SQL file not yet recovered.
3. `20261228160957_secure_rls_auto_enable_function_permissions` — SQL file is stored in this directory.
4. `20261228161453_restrict_profile_updates_and_manage_updated_at` — SQL file is stored in this directory.

The first two migrations must be recovered from their verified original SQL before their files are added. Do not recreate them from memory or treat this README as a substitute for the SQL files.
