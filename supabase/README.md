# Supabase Database

This folder contains the database migration history and configuration for the Danair's Cozy Living App.

## Project

- Backend: Supabase
- Database: PostgreSQL
- Authentication: Supabase Auth
- Security: Row Level Security (RLS)

## Migration Management

Database migrations are stored in:

`supabase/migrations/`

Each migration must be versioned and committed to GitHub so the database structure can be tracked and reproduced.

## Security

- Customer data must remain protected.
- Customers may access only their own profiles and orders.
- Public visitors may browse active products and categories.
- Gift card operations must use secure server-side processing.
- Never commit secret API keys or passwords.