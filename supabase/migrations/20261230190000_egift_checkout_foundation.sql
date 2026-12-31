-- E-Gift Card checkout metadata and PayPal webhook idempotency.
-- Private operational tables: no browser role access; Edge Functions use the service key.
create table if not exists public.gift_card_checkout_details (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  sender_email text not null,
  recipient_email text not null,
  recipient_name text,
  gift_message text,
  delivery_choice text not null check (delivery_choice in ('self','someone-else')),
  paypal_order_id text unique,
  paypal_capture_id text unique,
  delivery_status text not null default 'pending'
    check (delivery_status in ('pending','sent','failed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.paypal_webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider_event_id text not null unique,
  event_type text not null,
  processed_at timestamptz not null default now()
);

alter table public.gift_card_checkout_details enable row level security;
alter table public.paypal_webhook_events enable row level security;
revoke all on public.gift_card_checkout_details from anon, authenticated;
revoke all on public.paypal_webhook_events from anon, authenticated;
grant all on public.gift_card_checkout_details to service_role;
grant all on public.paypal_webhook_events to service_role;
