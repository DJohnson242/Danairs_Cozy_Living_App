-- Private Creative Studio project documents. Apply in Supabase SQL editor before cloud saves.
create table if not exists public.creative_studio_projects (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 name text not null check (char_length(name) between 1 and 80),
 document jsonb not null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists creative_studio_projects_owner_updated_idx on public.creative_studio_projects(owner_id,updated_at desc);
alter table public.creative_studio_projects enable row level security;
drop policy if exists "Owners read own creative projects" on public.creative_studio_projects;
create policy "Owners read own creative projects" on public.creative_studio_projects for select to authenticated using(auth.uid()=owner_id);
drop policy if exists "Owners insert own creative projects" on public.creative_studio_projects;
create policy "Owners insert own creative projects" on public.creative_studio_projects for insert to authenticated with check(auth.uid()=owner_id);
drop policy if exists "Owners update own creative projects" on public.creative_studio_projects;
create policy "Owners update own creative projects" on public.creative_studio_projects for update to authenticated using(auth.uid()=owner_id) with check(auth.uid()=owner_id);
drop policy if exists "Owners delete own creative projects" on public.creative_studio_projects;
create policy "Owners delete own creative projects" on public.creative_studio_projects for delete to authenticated using(auth.uid()=owner_id);
grant select,insert,update,delete on public.creative_studio_projects to authenticated;