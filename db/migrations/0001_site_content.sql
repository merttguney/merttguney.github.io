-- Neon project "portfolio" (young-hall-52283017), branch main, database neondb.
-- Applied 2026-12-17 over the Neon MCP. Neon Auth (Managed Better Auth) and the Data API are
-- provisioned on the branch; Data API: anon role "anonymous", schemas [public], max rows 100,
-- OpenAPI disabled, CORS https://merttguney-admin.netlify.app (+ localhost:5174 for dev).
-- Auth: email+password off, Google off, organizations off, magic link on with sign-up disabled.

-- Who may edit. Lives in a schema the Data API does not expose.
create schema app;
create table app.admins (user_id text primary key, note text);
insert into app.admins (user_id, note) values ('0cf08682-83d9-4375-91df-630ae5f19327', 'owner');

create function app.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from app.admins a where a.user_id = auth.user_id()::text)
$$;
revoke all on function app.is_admin() from public;

-- The whole site as one validated document (see apps/web/src/content/schema.ts).
create table public.site_content (
  id text primary key default 'main' check (id = 'main'),
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 200000),
  updated_at timestamptz not null default now(),
  updated_by text
);

-- Every save keeps the previous version.
create table public.site_content_revisions (
  id bigint generated always as identity primary key,
  data jsonb not null,
  saved_at timestamptz not null,
  saved_by text
);

create function app.track_content() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    insert into public.site_content_revisions (data, saved_at, saved_by)
    values (old.data, old.updated_at, old.updated_by);
  end if;
  new.updated_at := now();
  new.updated_by := coalesce(auth.user_id()::text, current_user);
  return new;
end $$;
create trigger site_content_track before insert or update on public.site_content
  for each row execute function app.track_content();

-- RLS: anyone may read the published content; only an admin may update it.
alter table public.site_content enable row level security;
alter table public.site_content_revisions enable row level security;
create policy content_read on public.site_content for select to anonymous, authenticated using (true);
create policy content_admin_update on public.site_content for update to authenticated
  using (app.is_admin()) with check (app.is_admin());
create policy revisions_admin_read on public.site_content_revisions for select to authenticated
  using (app.is_admin());

grant usage on schema app to authenticated;
grant execute on function app.is_admin() to authenticated;
grant select on public.site_content to anonymous, authenticated;
grant update (data) on public.site_content to authenticated;
grant select on public.site_content_revisions to authenticated;

-- Lets the admin UI ask "may I edit?" without exposing app.admins.
create function public.am_i_admin() returns boolean
language sql stable security definer set search_path = '' as $$ select app.is_admin() $$;
revoke all on function public.am_i_admin() from public;
grant execute on function public.am_i_admin() to authenticated;

comment on table public.site_content is
  'Single-row site content (id=main), validated by apps/web/src/content/schema.ts. Public read, admin-only update (RLS).';

-- Seeded once with the content of apps/web/src/content/content.json.
