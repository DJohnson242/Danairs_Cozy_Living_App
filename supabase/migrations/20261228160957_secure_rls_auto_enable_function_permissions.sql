-- Restrict execution of the RLS auto-enable event-trigger function.
-- The event trigger remains installed; only public-facing EXECUTE privileges are revoked.

REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;
