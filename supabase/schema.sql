create table if not exists public.portfolio_documents (
  id text primary key,
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_documents enable row level security;

create policy "Public portfolio content is readable"
  on public.portfolio_documents
  for select
  using (true);

-- Writes should be done by the content-service with SUPABASE_SERVICE_ROLE_KEY.
