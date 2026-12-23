-- Run once in the Supabase dashboard: SQL Editor, New query, paste, Run.
-- One row per user holding their whole library (list, history, watched episodes) as JSON.

create table if not exists public.libraries (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.libraries enable row level security;

create policy "Users read their own library"
  on public.libraries for select
  using (auth.uid() = user_id);

create policy "Users create their own library"
  on public.libraries for insert
  with check (auth.uid() = user_id);

create policy "Users update their own library"
  on public.libraries for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users delete their own library"
  on public.libraries for delete
  using (auth.uid() = user_id);
