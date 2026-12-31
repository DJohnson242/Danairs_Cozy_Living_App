-- Secure, idempotent PayPal capture finalization for e-gift cards.
-- The Edge Function verifies the PayPal signature before calling this RPC.
alter table public.gift_card_checkout_details
  add column if not exists gift_card_id uuid unique references public.gift_cards(id),
  add column if not exists redemption_token_hash text unique,
  add column if not exists redemption_token_expires_at timestamptz,
  add column if not exists delivery_payload_encrypted text;

create or replace function public.finalize_egift_paypal_capture(
  p_event_id text,
  p_event_type text,
  p_paypal_order_id text,
  p_paypal_capture_id text,
  p_amount numeric,
  p_currency text,
  p_code_hash text,
  p_redemption_token_hash text,
  p_token_expires_at timestamptz,
  p_delivery_payload_encrypted text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_detail public.gift_card_checkout_details%rowtype;
  v_order public.orders%rowtype;
  v_gift_card_id uuid;
  v_duplicate boolean := false;
begin
  if p_event_id is null or p_paypal_capture_id is null
     or p_amount <= 0 or p_currency <> 'USD' then
    raise exception 'Invalid capture details';
  end if;

  select * into v_detail
  from public.gift_card_checkout_details
  where paypal_order_id = p_paypal_order_id
  for update;

  if not found then raise exception 'Checkout record not found'; end if;

  select * into v_order from public.orders where id = v_detail.order_id for update;
  if not found then raise exception 'Order not found'; end if;

  if v_order.currency <> p_currency or v_order.grand_total <> p_amount then
    raise exception 'Capture amount or currency does not match order';
  end if;

  if exists (select 1 from public.paypal_webhook_events where provider_event_id = p_event_id)
     or v_detail.gift_card_id is not null then
    v_duplicate := true;
    if v_detail.gift_card_id is null then raise exception 'Capture already recorded'; end if;
    return jsonb_build_object(
      'duplicate', true,
      'gift_card_id', v_detail.gift_card_id,
      'recipient_email', v_detail.recipient_email,
      'recipient_name', v_detail.recipient_name,
      'gift_message', v_detail.gift_message,
      'delivery_payload_encrypted', v_detail.delivery_payload_encrypted,
      'amount', v_order.grand_total
    );
  end if;

  insert into public.gift_cards
    (code_hash, initial_balance, current_balance, currency, status)
  values
    (p_code_hash, p_amount, p_amount, p_currency, 'active')
  returning id into v_gift_card_id;

  insert into public.gift_card_transactions
    (gift_card_id, order_id, transaction_type, amount, currency, note)
  values
    (v_gift_card_id, v_order.id, 'issuance', p_amount, p_currency, 'Verified PayPal e-gift card issuance');

  update public.gift_card_checkout_details
  set gift_card_id = v_gift_card_id,
      paypal_capture_id = p_paypal_capture_id,
      redemption_token_hash = p_redemption_token_hash,
      redemption_token_expires_at = p_token_expires_at,
      delivery_payload_encrypted = p_delivery_payload_encrypted,
      updated_at = now()
  where id = v_detail.id;

  update public.orders
  set status = 'completed', payment_status = 'paid',
      provider_reference = p_paypal_capture_id, updated_at = now()
  where id = v_order.id;

  insert into public.paypal_webhook_events (provider_event_id, event_type)
  values (p_event_id, p_event_type);

  return jsonb_build_object(
    'duplicate', false,
    'gift_card_id', v_gift_card_id,
    'recipient_email', v_detail.recipient_email,
    'recipient_name', v_detail.recipient_name,
    'gift_message', v_detail.gift_message,
    'delivery_payload_encrypted', p_delivery_payload_encrypted,
    'amount', p_amount
  );
end;
$$;

revoke all on function public.finalize_egift_paypal_capture(text,text,text,text,numeric,text,text,text,timestamptz,text) from public, anon, authenticated;
grant execute on function public.finalize_egift_paypal_capture(text,text,text,text,numeric,text,text,text,timestamptz,text) to service_role;


alter table public.gift_card_checkout_details
  add column if not exists redemption_claimed_at timestamptz;

create or replace function public.claim_egift_redemption(p_token_hash text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_payload text;
begin
  update public.gift_card_checkout_details
  set redemption_claimed_at = now(), updated_at = now()
  where redemption_token_hash = p_token_hash
    and redemption_token_expires_at > now()
    and redemption_claimed_at is null
    and gift_card_id is not null
  returning delivery_payload_encrypted into v_payload;

  if v_payload is null then
    raise exception 'This gift-card link is invalid, expired, or has already been used.';
  end if;
  return v_payload;
end;
$$;

revoke all on function public.claim_egift_redemption(text) from public, anon, authenticated;
grant execute on function public.claim_egift_redemption(text) to service_role;
