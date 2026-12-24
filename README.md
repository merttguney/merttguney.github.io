# Mert Güney — Portfolio

[![CI & Deploy](https://github.com/merttguney/merttguney.github.io/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/merttguney/merttguney.github.io/actions/workflows/deploy-pages.yml)

**Live: [mertguney.dev](https://mertguney.dev)** · AI Engineer Intern · AI agents, MCP, RAG ·
[LinkedIn](https://www.linkedin.com/in/merttguney/) · [GitHub](https://github.com/merttguney)

A fast, bilingual (TR/EN) static portfolio with a small headless CMS. Content lives in Neon
Postgres, is edited in a separate admin app, schema-validated, and every change passes a quality
gate before it is deployed.

## Architecture

```
admin (Netlify) ──magic link──► Neon Auth
      │ save (JWT, RLS: owner only)
      ▼
Neon Postgres: site_content (+ revisions) ◄── anonymous read ── Sync content (button or schedule)
                                                                     │ changed → commit content.json
                                                                     ▼
            typecheck ► validate (zod) ► build ► links ► Lighthouse ► GitHub Pages
```

- **Static output, no secrets.** The public site is plain HTML/CSS plus ~9 kB of gzipped TypeScript;
  content is baked in at build time.
- **Content in Neon.** One `site_content` row ([schema + RLS](db/migrations/0001_site_content.sql)),
  edited in [`apps/admin`](apps/admin/src/main.ts). Anonymous tokens can only read the published content
  ([no drafts](db/migrations/0004_published_content.sql)); only the owner can update; every save keeps a revision. The [zod schema](apps/web/src/content/schema.ts) makes a missing
  translation, a bad URL or a missing asset a failing check, not a broken page.
- **Snapshot.** [`content.json`](apps/web/src/content/content.json) is the last validated copy: the
  build fallback when Neon is unreachable and the content's history in git.
- **Quality gate** ([workflow](.github/workflows/deploy-pages.yml)), on every push and PR:
  typecheck → tests → content validation → build → link check ([lychee](lychee.toml); external links only warn) →
  Lighthouse budget ([config](lighthouserc.json): accessibility, SEO ≥ 95, best practices ≥ 90).
  Only a green run on `main` is deployed.
- **Assistant** ([ADR 0003](docs/adr/0003-ask-assistant.md)): an assistant grounded in the site's content. A Neon
  Function ([`functions/ask`](functions/ask/index.ts)) sends the whole portfolio as context to Gemini's
  free tier, behind an answer cache and daily limits. Answers cite the page section they come from,
  offer CV/email/LinkedIn when relevant, and take follow-up questions. A local eval
  ([`functions/ask/eval.ts`](functions/ask/eval.ts)) checks 27 questions before any deploy.
- Motion: scroll reveals and View Transitions for theme/language, all disabled
  under `prefers-reduced-motion`.

Progress log: [docs/PROGRESS.md](docs/PROGRESS.md) · roadmap: [docs/ROADMAP.md](docs/ROADMAP.md).

Decisions: [0001 static site](docs/adr/0001-static-site.md) · [0002 CMS on Neon](docs/adr/0002-cms-on-neon.md) · [0003 Ask assistant](docs/adr/0003-ask-assistant.md).

## Develop

```bash
npm ci
npm run dev        # http://localhost:5173
npm run sync       # pull content from Neon into content.json
npm test           # unit tests (assistant input handling, content rules, Markdown safety)
npm run check      # typecheck + tests + validate + build site and admin
npm run admin:dev  # admin on http://localhost:5174
npm run fn:build   # bundle functions/ask → functions/dist/ask.zip (deployed over the Neon MCP)
npm run ask:warm   # prepare answers to the site's own questions (after deploying ask)
npm run ask:eval   # 102-question eval against Gemini (key from the macOS Keychain)
```

To change content, use the admin (https://merttguney-admin.netlify.app) or update `site_content` over
the Neon MCP. It goes live with the admin's **Şimdi yayınla** button, or on the next scheduled sync,
which GitHub often runs hours late
(the `publish` Neon Function: checks the caller with `am_i_admin()` and starts the sync workflow;
deploy it with `bash scripts/deploy-publish.sh`).

The admin is deployed by hand after a schema or admin change: `npm run admin:build`, then upload
`apps/admin/dist` to the Netlify project `merttguney-admin`. `bash scripts/backup-db.sh` keeps a private copy
of the database in `~/Backups/portfolio`; run it about once a month.

Project pages and the blog are part of the same content: give a project a `slug` and a `detail`
(Markdown, see [`md.ts`](apps/web/src/md.ts)) and it gets `/projects/<slug>/`; posts with
`published: true` appear under `/blog/`. `scripts/prerender.ts` writes them as static HTML after
`vite build`, plus `sitemap.xml` and `robots.txt`. Drafts stay in the database: this repo and the site's
bundle are public. Page views are counted with GoatCounter (no cookies).

## Layout

```
apps/admin/            CMS: magic-link sign-in, form editor, revisions (Netlify)
apps/web/
  index.html            page shell (sections are filled from content)
  css/styles.css        design tokens, light/dark themes, motion
  public/               photo, CV, favicon (copied as-is)
  src/content/          schema.ts, content.json (snapshot), content.ts
  src/render.ts         content → DOM
  src/main.ts           language, theme, reveals, nav
functions/ask/         assistant (Neon Functions): notes, prompt, limits, cache, eval
functions/publish/     admin "publish now": admin check + GitHub workflow dispatch
scripts/               sync-content.ts, validate-content.ts, prerender.ts, neon.ts, deploy-publish.sh, backup-db.sh
tests/                 unit tests (node:test)
db/migrations/         Neon schema and policies
docs/adr/               architecture decisions
```
