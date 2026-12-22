-- Drafts stay private, step 2 of 2: apply only after a sync that reads published_content() (0004) has
-- succeeded on main. Closes the anonymous read of the table itself (drafts and updated_by).
revoke select on public.site_content from anonymous;
drop policy content_read on public.site_content;
create policy content_admin_read on public.site_content for select to authenticated using (app.is_admin());

comment on table public.site_content is
  'Single-row site content (id=main), validated by apps/web/src/content/schema.ts. Admin-only read and update (RLS); the public reads published_content().';
