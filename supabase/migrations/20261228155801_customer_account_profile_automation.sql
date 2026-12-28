
-- Migration 002: Customer account profile automation
-- Supabase Auth remains the source of truth for credentials and sessions.

create schema if not exists private;

create or replace function private.handle_new_customer_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(trim(new.raw_user_meta_data ->> 'name'), '')
    )
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

-- This function is intended to run only as the auth.users trigger owner.
revoke all on function private.handle_new_customer_profile() from public, anon, authenticated;

drop trigger if exists on_auth_user_created_create_profile on auth.users;

create trigger on_auth_user_created_create_profile
  after insert on auth.users
  for each row
  execute function private.handle_new_customer_profile();

-- Profiles are created by the trusted Auth trigger, not directly by clients.
drop policy if exists "Customers can create their own profile" on public.profiles;
revoke insert on table public.profiles from anon, authenticated;
grant select, update on table public.profiles to authenticated;
