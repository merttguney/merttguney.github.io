# Mert Güney — Portfolio

**Live site: [merttguney.github.io](https://merttguney.github.io)**

AI Engineer Intern · AI agents, MCP, RAG · [LinkedIn](https://www.linkedin.com/in/merttguney/) · [GitHub](https://github.com/merttguney)

Source for my personal portfolio (static bilingual TR/EN site built with Vite), plus an optional React admin CMS.

## Architecture

```
Browser → Nginx (web) → Express API → Supabase (production)
                              ↘ data/portfolio.json (local dev fallback)
```

- **/** — Public site, fetches `GET /api/portfolio` (client-side render)
- **/admin** — Content editor
- **API** — Portfolio CRUD + static `/assets`

## Public site content

The public page (`apps/web/index.html`) is a static, bilingual (TR/EN) site. All of its text lives in
[`apps/web/js/content.js`](apps/web/js/content.js); every translatable field is `{ tr, en }`.
Edit that file and push to `main` to update the site. The admin panel / API below still work,
but they no longer drive the public page.

## GitHub Pages (static)

Public site only (content is bundled from `data/portfolio.json`; no API/admin on Pages).

**User site URL:** https://merttguney.github.io/ — requires the GitHub repo to be named **`merttguney.github.io`** (not `PortfolioWebsite`).

1. On GitHub: **Settings → General → Repository name** → rename to `merttguney.github.io` (or create that repo and push this code).
2. Update local remote: `git remote set-url origin git@github.com:merttguney/merttguney.github.io.git`
3. Push `main` — workflow [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) deploys automatically.
4. **Settings → Pages → Build and deployment → Source: GitHub Actions** (first time only).

Local preview (user site): `VITE_BASE=/ npm run build:pages && npx vite preview --config apps/web/vite.config.ts --outDir apps/web/dist`

## Local development

```bash
npm install
cp .env.example .env
npm run dev
```

| URL | Service |
|-----|---------|
| http://localhost:5173 | Public + Admin |
| http://localhost:4000 | API |

Without Supabase env vars, API uses `data/portfolio.json`. Admin save → refresh public page.

## Supabase (production)

1. Create project at [supabase.com](https://supabase.com)
2. SQL Editor → run [`supabase/schema.sql`](supabase/schema.sql)
3. Run [`supabase/seed.sql`](supabase/seed.sql)
4. `.env`:

```env
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
ADMIN_TOKEN=your-secure-token
VITE_ADMIN_TOKEN=your-secure-token
```

5. `docker compose up --build`

Check API: `GET http://localhost:4000/health` → `"storage": "supabase"`

## Docker

```bash
docker compose up --build
```

- Web: http://localhost:8080
- API: http://localhost:4000

Full context for AI assistants: [`PROJECT_CONTEXT.md`](PROJECT_CONTEXT.md)
