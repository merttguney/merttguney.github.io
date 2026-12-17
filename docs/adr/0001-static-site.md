# ADR 0001 — Static site with typed content, CMS later

- Status: accepted (2026-12-17)
- Supersedes: the Express API + React admin + Supabase stack described in the old `PROJECT_CONTEXT.md`

## Context

The live site was already a static page with its content hard-coded in one file, but the repository
still carried an earlier architecture: an Express API, a React/Mantine admin panel, a Supabase table,
Docker and nginx config. None of it was connected to the public site. The admin page was nevertheless
built and published, with a default token embedded in its bundle, and the code that actually ran the
site was never type-checked.

Two options were evaluated:

- **A. Static + typed content + CI gate.** About 10–14 h, near-zero upkeep, no attack surface.
- **B. Real CMS:** Supabase Auth, RLS, admin on its own origin, build-time fetch, redeploy on save.
  About 26–40 h and 1–2 h a month of upkeep.

## Decision

Do A now as the foundation for B (phase 1), and add B on top later (phase 2).

- Delete the unused API, admin, Supabase, Docker and shared-package code (history keeps it).
- Content becomes `content.ts`, checked by TypeScript and by a zod schema that requires both languages.
- CI runs typecheck, content validation, build, link check and a Lighthouse budget, and deploys only
  a green `main`.

## Consequences

- The public admin page and its embedded token are gone, and the deployed site has no secrets.
- Editing content still means editing code (through Claude Code or the GitHub editor).
- Phase 2 reuses the schema as the contract: a `loadContent()` step fetches published content from
  Supabase at build time and runs the same `contentSchema.parse()`. Requirements agreed for phase 2:
  single-user Supabase Auth with sign-ups off and MFA, RLS (public read, owner-only write), the build
  reads with the public key only (no service-role key anywhere), admin on a separate origin, redeploy
  via a JWT-checking Edge Function or a scheduled workflow, a committed content snapshot as fallback
  when the free project is paused, and output escaping kept in `render.ts`. Supabase becomes the
  single source of truth for content.
