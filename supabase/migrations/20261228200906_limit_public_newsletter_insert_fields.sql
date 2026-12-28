-- Allow public newsletter sign-up to supply only the email address.
-- Consent and subscription metadata are assigned by trusted database defaults.

REVOKE INSERT ON TABLE public.newsletter_subscribers FROM anon, authenticated;

REVOKE INSERT (
  id,
  email,
  consented_at,
  is_subscribed,
  source,
  created_at,
  updated_at
) ON TABLE public.newsletter_subscribers FROM anon, authenticated;

GRANT INSERT (email)
ON TABLE public.newsletter_subscribers
TO anon, authenticated;
