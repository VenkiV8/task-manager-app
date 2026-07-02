-- Run this in the Supabase SQL Editor (Dashboard → SQL → New query)

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  text text not null check (char_length(trim(text)) > 0),
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create index tasks_created_at_idx on public.tasks (created_at desc);

alter table public.tasks enable row level security;

-- Open policies for a single-user / demo app (no auth).
-- Replace these with user-scoped policies once you add Supabase Auth.
create policy "Allow public read"
  on public.tasks for select
  using (true);

create policy "Allow public insert"
  on public.tasks for insert
  with check (true);

create policy "Allow public update"
  on public.tasks for update
  using (true)
  with check (true);

create policy "Allow public delete"
  on public.tasks for delete
  using (true);
