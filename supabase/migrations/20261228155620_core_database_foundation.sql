
-- Migration 001: Core database foundation for Danair's Cozy Living
-- Customer identity is managed by Supabase Auth. This schema stores app data only.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  description text,
  product_type text not null check (product_type in ('digital', 'physical')),
  status text not null default 'draft' check (status in ('draft', 'active', 'archived')),
  price numeric(12,2) not null check (price >= 0),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  image_urls text[] not null default '{}',
  inventory_quantity integer check (inventory_quantity is null or inventory_quantity >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  order_number text not null unique,
  status text not null default 'pending' check (status in ('pending', 'paid', 'processing', 'completed', 'cancelled', 'refunded')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid', 'failed', 'refunded', 'partially_refunded')),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  subtotal numeric(12,2) not null default 0 check (subtotal >= 0),
  shipping_total numeric(12,2) not null default 0 check (shipping_total >= 0),
  tax_total numeric(12,2) not null default 0 check (tax_total >= 0),
  grand_total numeric(12,2) not null default 0 check (grand_total >= 0),
  payment_provider text,
  provider_reference text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_type text not null check (product_type in ('digital', 'physical')),
  quantity integer not null default 1 check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  line_total numeric(12,2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (length(trim(email)) > 3),
  consented_at timestamptz not null default now(),
  is_subscribed boolean not null default true,
  source text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.gift_cards (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique,
  initial_balance numeric(12,2) not null check (initial_balance > 0),
  current_balance numeric(12,2) not null check (current_balance >= 0),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  status text not null default 'inactive' check (status in ('inactive', 'active', 'redeemed', 'expired', 'cancelled')),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.gift_card_transactions (
  id uuid primary key default gen_random_uuid(),
  gift_card_id uuid not null references public.gift_cards(id) on delete restrict,
  order_id uuid references public.orders(id) on delete set null,
  transaction_type text not null check (transaction_type in ('issuance', 'redemption', 'refund', 'adjustment', 'expiration')),
  amount numeric(12,2) not null check (amount <> 0),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  note text,
  created_at timestamptz not null default now()
);

create index products_category_id_idx on public.products(category_id);
create index products_status_type_idx on public.products(status, product_type);
create index orders_user_id_created_at_idx on public.orders(user_id, created_at desc);
create index order_items_order_id_idx on public.order_items(order_id);
create index gift_card_transactions_gift_card_id_idx on public.gift_card_transactions(gift_card_id);

-- Enable RLS on every table in the exposed public schema.
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.gift_cards enable row level security;
alter table public.gift_card_transactions enable row level security;

-- Remove broad default client privileges, then grant only the required operations.
revoke all on table public.profiles, public.categories, public.products, public.orders,
  public.order_items, public.newsletter_subscribers, public.gift_cards,
  public.gift_card_transactions from anon, authenticated;

grant select, insert, update on table public.profiles to authenticated;
grant select on table public.categories, public.products to anon, authenticated;
grant select on table public.orders, public.order_items to authenticated;
grant insert on table public.newsletter_subscribers to anon, authenticated;

-- Profiles: each signed-in customer can access only their own profile.
create policy "Customers can read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Customers can create their own profile"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "Customers can update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Storefront: visitors can read active categories and products only.
create policy "Anyone can read active categories"
  on public.categories for select to anon, authenticated
  using (is_active = true);

create policy "Anyone can read active products"
  on public.products for select to anon, authenticated
  using (status = 'active');

-- Orders and order items: customers can read only their own purchases.
create policy "Customers can read their own orders"
  on public.orders for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Customers can read items from their own orders"
  on public.order_items for select to authenticated
  using (
    exists (
      select 1 from public.orders
      where public.orders.id = order_items.order_id
        and public.orders.user_id = (select auth.uid())
    )
  );

-- Newsletter: allow sign-up only; reading and management stay server-side.
create policy "Visitors can subscribe to the newsletter"
  on public.newsletter_subscribers for insert to anon, authenticated
  with check (is_subscribed = true);

-- Gift card tables intentionally have no anon/authenticated grants or policies.
-- Manage and redeem gift cards only through trusted server-side functions.
