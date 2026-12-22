-- Drafts stay private, step 1 of 2: additive, safe to apply while the old sync is still live.
-- The public read used to be the whole site_content row, unpublished posts included. This function
-- returns the same document without them; the sync (scripts/neon.ts) reads it with an anonymous token.
-- Applied 2026-12-22. The Data API sees a new function only after its schema cache is refreshed: update its
-- settings, and pass all of them (0001 lists them), because any left out is reset (CORS and max rows were).
create function public.published_content() returns table (data jsonb, updated_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select
    case when jsonb_typeof(c.data -> 'posts') = 'array' then
      jsonb_set(c.data, '{posts}', coalesce(
        (select jsonb_agg(p.post order by p.n)
           from jsonb_array_elements(c.data -> 'posts') with ordinality as p(post, n)
          where p.post -> 'published' = 'true'::jsonb),
        '[]'::jsonb))
    else c.data end,
    c.updated_at
  from public.site_content c
  where c.id = 'main'
$$;
revoke all on function public.published_content() from public;
grant execute on function public.published_content() to anonymous, authenticated;
