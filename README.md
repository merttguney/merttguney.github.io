# Mert Güney — Portfolio

[![CI & Deploy](https://github.com/merttguney/merttguney.github.io/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/merttguney/merttguney.github.io/actions/workflows/deploy-pages.yml)

**Live: [merttguney.github.io](https://merttguney.github.io)** · AI Engineer Intern · AI agents, MCP, RAG ·
[LinkedIn](https://www.linkedin.com/in/merttguney/) · [GitHub](https://github.com/merttguney)

A fast, bilingual (TR/EN) static portfolio. Content is typed and schema-validated, and every change
passes a quality gate before it is deployed.

## Architecture

```
apps/web/src/content/content.ts ──► schema.ts (zod) ──► npm run validate ─┐
apps/web/src/{render,main}.ts   ──► tsc --noEmit                          ├─► CI gate ─► GitHub Pages
apps/web/index.html + css       ──► vite build ──► links ──► Lighthouse ──┘
```

- **No server, no database, no secrets.** The site is plain HTML/CSS plus ~9 kB of gzipped TypeScript.
- **Content as code.** All text lives in [`content.ts`](apps/web/src/content/content.ts). Every
  translatable field is `{ tr, en }`; the [zod schema](apps/web/src/content/schema.ts) makes a missing
  translation, a bad URL or a missing asset a failing check, not a broken page.
- **Quality gate** ([workflow](.github/workflows/deploy-pages.yml)), on every push and PR:
  typecheck → content validation → build → link check ([lychee](lychee.toml)) →
  Lighthouse budget ([config](lighthouserc.json): accessibility, SEO ≥ 95, best practices ≥ 90).
  Only a green run on `main` is deployed.
- Motion: scroll reveals, cursor spotlight and View Transitions for theme/language, all disabled
  under `prefers-reduced-motion`.

Why it is static: see [docs/adr/0001-static-site.md](docs/adr/0001-static-site.md).

## Develop

```bash
npm ci
npm run dev        # http://localhost:5173
npm run check      # typecheck + validate + build (what CI runs before links/Lighthouse)
```

To change content, edit `apps/web/src/content/content.ts`, run `npm run check`, push to `main`.

## Layout

```
apps/web/
  index.html            page shell (sections are filled from content)
  css/styles.css        design tokens, light/dark themes, motion
  public/               photo, CV, favicon (copied as-is)
  src/content/          content.ts + schema.ts
  src/render.ts         content → DOM
  src/main.ts           language, theme, reveals, nav
scripts/validate-content.ts
docs/adr/               architecture decisions
```
