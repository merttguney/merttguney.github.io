-- Run in Supabase SQL Editor before deploying with SUPABASE_* env vars.

create table if not exists public.portfolio_documents (
  id text primary key,
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_documents enable row level security;

-- Public read (portfolio is public content). Writes use service role in the API.
create policy "Public read portfolio documents"
  on public.portfolio_documents
  for select
  to anon, authenticated
  using (true);
