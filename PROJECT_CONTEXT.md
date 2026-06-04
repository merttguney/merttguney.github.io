# Portfolio Website — Full Project Context

## Target architecture (production)

```
Browser
├── GET /          → Public site (client-side fetch, not SSR)
│                    index.html + render.js → GET /api/portfolio
└── GET /admin     → React admin panel (Mantine)
                     GET/PUT /api/portfolio + x-admin-token

Nginx (web container :80)
├── Static files   → Vite build (index.html, admin.html, css, js)
├── /api/*         → proxy → api:4000
└── /assets/*      → proxy → api:4000

Express API (api container :4000)
├── GET  /api/portfolio  → read content (Supabase or local file)
├── PUT  /api/portfolio  → write content (admin token required)
├── GET  /assets/*       → CV PDF, etc.
└── GET  /health         → { storage: "supabase" | "file" }

Supabase (cloud, when SUPABASE_URL + SERVICE_ROLE_KEY set)
└── portfolio_documents (id text PK, content jsonb, updated_at)
    └── row id = main (PORTFOLIO_DOCUMENT_ID)
```

## Storage modes

| Env | Read/Write |
|-----|------------|
| `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` set | Supabase `portfolio_documents` |
| Both empty | `data/portfolio.json` (local dev fallback) |

Public site and admin always talk to the API — never read JSON directly.

## Single source of truth (per environment)

- **Production:** Supabase row `main` (after seed/migration)
- **Local dev:** `data/portfolio.json` if Supabase env empty
- Keep `data/portfolio.json` in git as seed source; run `supabase/seed.sql` to sync cloud DB

## Repo layout

```
apps/web/
  index.html, css/, js/main.js, js/render.js   # Public (API-driven)
  admin.html, src/admin/                       # React CMS
  nginx.conf                                   # Proxy /api, /assets

services/api/src/index.ts
packages/shared/src/schema.ts
data/portfolio.json
assets/Mert-Guney-CV.pdf
supabase/schema.sql, supabase/seed.sql
```

## Schema (Zod)

`profile` (name, role, location, tagline, summary, about, aboutHeading?, highlight?, contactLead?, email, linkedin, github, cvUrl), `metrics[]`, `projects[]`, `experience[]` (optional organization), `skills[]`

## Scripts

```bash
npm run dev     # web :5173 + api :4000
npm run build
```

## Supabase setup

1. Run `supabase/schema.sql` in SQL Editor
2. Run `supabase/seed.sql` (generated from `data/portfolio.json`)
3. Set `.env`: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_TOKEN`

## Security

- Admin: `x-admin-token` header only — change `ADMIN_TOKEN` in production
- Supabase writes via **service role** in API (not exposed to browser)

## Owner

- Mert Güney — k.mertguney@gmail.com
- https://www.linkedin.com/in/merttguney/
- https://github.com/merttguney
