-- Restrict customer-visible order reads to non-sensitive order metadata.
-- Payment provider references remain server-side only.

REVOKE SELECT ON TABLE public.orders FROM authenticated;

GRANT SELECT (
  id,
  user_id,
  order_number,
  status,
  payment_status,
  currency,
  subtotal,
  shipping_total,
  tax_total,
  grand_total,
  created_at,
  updated_at
) ON TABLE public.orders TO authenticated;
