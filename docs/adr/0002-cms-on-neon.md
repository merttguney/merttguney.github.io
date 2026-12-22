# ADR 0002 — Content CMS on Neon, admin on Netlify, publish by scheduled sync

- Status: accepted (2026-12-17)
- Builds on: [ADR 0001](0001-static-site.md) (phase 2 of that plan)

## Context

Phase 2 adds a real CMS: content editable without touching code, with proper auth and RLS,
while the public site stays static and fast. Constraints: free tier only, everything
controllable over MCP, and no extra Supabase project (the free Supabase org already runs two
active projects, one of them a live client app, which is the free limit).

## Decision

- **Database + auth: Neon** (project `portfolio`, eu-central-1). Neon's free compute scales to
  zero and wakes on the next query, so there is no "paused after 7 days" failure mode.
  Neon Auth (Managed Better Auth) and the Data API are on the same branch. Schema and policies:
  [`db/migrations/0001_site_content.sql`](../../db/migrations/0001_site_content.sql).
- **Content model:** one `site_content` row holding the whole site as JSON, validated by the same
  zod schema as before. Every save copies the previous version into `site_content_revisions`.
- **Access:** RLS. Anonymous tokens may only `SELECT site_content`; updates require a session
  whose user id is in `app.admins` (not exposed over the API). Sign-in is a magic link to the
  owner's email; password login, social login, organizations and sign-ups are off.
- **Admin:** `apps/admin`, a small TypeScript app on its own origin
  (`merttguney-admin.netlify.app`) with a form generated from the content's shape, live schema
  validation, optimistic locking and revision restore. It holds no secrets. Strict CSP,
  `noindex`, `frame-ancestors 'none'`.
- **Publishing:** `.github/workflows/sync-content.yml` runs every 15 minutes, pulls content with an
  anonymous token, validates it, and when it changed commits `content.json` and calls the deploy
  workflow. No GitHub token or webhook secret exists anywhere. CI also syncs before every build.
- **Fallback and backup:** the committed `content.json` is both the build fallback when Neon is
  unreachable and a full history of published content in git.

## Consequences

- Neon is the single source of truth. Edits go through the admin or over the Neon MCP
  (`update public.site_content ...`); a hand edit of `content.json` is overwritten by the next sync.
- A save reaches the site within ~15 minutes (or immediately with "Run workflow" on Sync content).
- Invalid content can't be saved in the admin, and if it reached the database another way, sync
  fails and the site keeps the last good version.
- The free Neon plan limits (compute hours, 0.5 GB storage) are far above what one JSON row and a
  few builds a day use.
- Ready for phase 3: pgvector on the same database for an "ask about me" RAG assistant.

## Revision 1 (2026-12-22): private drafts, honest schedule

- **Drafts are private.** The anonymous read returned the whole row, so unpublished posts reached the public
  repo, the site's bundle and the API. Anonymous callers now get `published_content()`, which leaves them out
  ([0004](../../db/migrations/0004_published_content.sql), [0005](../../db/migrations/0005_private_drafts.sql)).
- **The schedule is a fallback.** GitHub runs the 15-minute cron every few hours. The admin's publish button is
  the way to publish; it uses a GitHub token held by the `publish` function, so "no GitHub token" above no
  longer holds. A run started by hand always redeploys, which also repairs a deploy that failed after its commit.
