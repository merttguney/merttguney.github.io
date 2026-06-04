# Portfolio Website — Full Project Context

> Paste this file (or attach the repo) when onboarding Claude or another AI to this codebase.

---

## 1. Purpose

Personal portfolio website for **Mert Güney** — Computer Engineering student at Istanbul Atlas University, AI/ML Engineer, fullstack developer (Istanbul, Turkey).

**Goals:**
- Public: editorial-minimal single-page portfolio (handcrafted feel, not SaaS template)
- Admin: CMS-style editor to update structured portfolio JSON via API
- Optional production persistence via Supabase; default local file storage

---

## 2. Architecture (high level)

```
┌─────────────────────────────────────────────────────────────────┐
│  Browser                                                        │
├────────────────────────────┬────────────────────────────────────┤
│  GET /                     │  GET /admin                        │
│  Static HTML/CSS/JS        │  React 19 + Mantine 8 (Vite MPA)   │
│  apps/web/index.html       │  apps/web/admin.html               │
│  Content: hardcoded in HTML │  Loads/saves via /api/portfolio    │
└─────────────┬──────────────┴──────────────────┬───────────────────┘
              │ /assets/*                      │ /api/*
              └──────────────┬─────────────────┘
                             ▼
              ┌──────────────────────────────┐
              │  services/api (Express 5)    │
              │  Port 4000                   │
              │  - GET/PUT /api/portfolio    │
              │  - Static /assets            │
              │  - GET /health               │
              └──────────────┬───────────────┘
                             │
              ┌──────────────┴───────────────┐
              ▼                              ▼
     data/portfolio.json          Supabase (optional)
     assets/                      portfolio_documents table
```

### Critical split (do not confuse)

| Layer | Technology | Content source |
|-------|------------|----------------|
| **Public site** | Vanilla HTML + CSS + JS | `apps/web/index.html` — **manual / static** |
| **Admin panel** | React + Mantine | `data/portfolio.json` via API |
| **API** | Node + Express + Zod | Reads/writes JSON or Supabase |

**Admin saves do NOT auto-update the public HTML page.** Changing public copy requires editing `index.html` (or a future sync feature).

---

## 3. Repository structure

```
PortfolioWebsite/
├── apps/web/                    # Frontend (Vite MPA)
│   ├── index.html               # Public portfolio (static)
│   ├── admin.html               # Admin entry (React)
│   ├── css/styles.css           # Public styles
│   ├── js/main.js               # Public interactions (cursor, scroll reveal)
│   ├── src/admin/               # React admin only
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   ├── AdminPanel.tsx
│   │   ├── api.ts
│   │   ├── types.ts             # Re-exports @shared/schema types
│   │   └── admin.css
│   ├── vite.config.ts           # MPA build, /admin route plugin, API proxy
│   ├── nginx.conf               # Production: proxy /api, /assets to api service
│   └── Dockerfile               # Multi-stage: vite build → nginx
│
├── services/api/
│   └── src/index.ts             # Single Express app (merged former gateway + content-service)
│
├── packages/shared/src/
│   └── schema.ts                # Zod portfolioSchema + TypeScript types
│
├── data/
│   └── portfolio.json           # Default CMS data (admin + API)
│
├── assets/
│   ├── Mert-Guney-CV.pdf        # CV served at /assets/Mert-Guney-CV.pdf
│   └── portfolio-hero.png       # Legacy image (no longer used on public site)
│
├── supabase/
│   ├── schema.sql
│   └── seed.sql                 # Should stay in sync with portfolio.json
│
├── package.json                 # Monorepo scripts
├── tsconfig.json                # Admin + shared (noEmit)
├── tsconfig.services.json       # API compile → dist/
├── docker-compose.yml           # web (nginx) + api
├── .env.example
└── README.md
```

**Removed (historical):** `services/api-gateway`, `services/content-service` — merged into `services/api`.

---

## 4. Tech stack

| Area | Stack |
|------|--------|
| Public UI | HTML5, CSS3, vanilla JS (no framework) |
| Admin UI | React 19, Mantine 8, Tabler Icons, TypeScript |
| API | Express 5, TypeScript, Zod 3, optional Supabase JS |
| Build | Vite 6 (MPA: `index.html` + `admin.html`) |
| Dev | concurrently (web + api), tsx watch for API |
| Deploy | Docker: nginx (web) + Node (api) |

---

## 5. Public site (`apps/web/index.html`)

**Aesthetic:** Editorial minimalism — near-black `#0e0d0b`, warm cream text `#f2ebe3`, accent raw orange `#c45c26`. Fonts: **Playfair Display** (headings) + **JetBrains Mono** (body). Grain overlay, custom cursor (desktop), scroll reveals.

**Sections (single page, anchor nav):**
1. Hero — manifesto: "I build things that think."
2. About — first-person bio, `[PLACEHOLDER: profile photo]` on avatar circle
3. Experience — timeline (Microsoft AI Innovators, Deepp AI, HSD Atlas, Atlas University)
4. Projects — 5 cards (Deepp_Transformers, CNN Melanoma, Phishing URL, Green City Knapsack, ANN XOR)
5. Skills — grid
6. Contact — email, LinkedIn, GitHub, CV download

**Real contact data (in HTML):**
- Email: `k.mertguney@gmail.com`
- LinkedIn: `https://www.linkedin.com/in/merttguney/`
- GitHub: `https://github.com/merttguney`
- CV: `/assets/Mert-Guney-CV.pdf`

**Interactions (`js/main.js`):** staggered load animation, IntersectionObserver scroll reveals, custom cursor, header scroll state, footer year.

---

## 6. Admin panel (`/admin`)

- **URL (dev):** `http://localhost:5173/admin` → Vite middleware rewrites to `admin.html`
- **Auth:** Shared secret header `x-admin-token` on PUT only (no session/JWT)
- **Default token:** `dev-admin-token` (env: `ADMIN_TOKEN`, `VITE_ADMIN_TOKEN`)
- **Tabs:** Profile, Projects, Experience, Skills, Metrics
- **Save:** `PUT /api/portfolio` → validates with Zod → writes `data/portfolio.json` or Supabase

---

## 7. API (`services/api`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | — | `{ service: "api", status: "ok" }` |
| GET | `/api/portfolio` | — | Full portfolio JSON |
| PUT | `/api/portfolio` | `x-admin-token` | Update portfolio |
| GET | `/assets/*` | — | Static files from `assets/` |

**Storage priority:**
1. If `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` set → `portfolio_documents` table (`id = main`)
2. Else → `data/portfolio.json`

**Repo root resolution:** Walks up from `dist/services/api/src` or `services/api/src` until `package.json` + `data/portfolio.json` found.

---

## 8. Shared schema (`packages/shared/src/schema.ts`)

```typescript
Portfolio {
  profile: { name, role, tagline, summary, about, email, linkedin, github, cvUrl }
  metrics: [{ label, value }]
  projects: [{ title, type, year, description, tags[] }]
  experience: [{ period, title, description }]
  skills: [{ group, items[] }]
}
```

- `email` must be valid email; `linkedin`/`github` must be URLs (Zod)
- Admin uses `@shared` alias; API imports relative path to compiled `schema.js`

---

## 9. Environment variables

| Variable | Default | Used by |
|----------|---------|---------|
| `API_PORT` | 4000 | API |
| `ADMIN_TOKEN` | dev-admin-token | API (PUT) |
| `VITE_ADMIN_TOKEN` | dev-admin-token | Admin UI default token field |
| `VITE_API_PROXY_TARGET` | http://localhost:4000 | Vite dev proxy |
| `SUPABASE_URL` | — | API (optional) |
| `SUPABASE_SERVICE_ROLE_KEY` | — | API (optional) |
| `PORTFOLIO_DOCUMENT_ID` | main | Supabase row id |
| `APP_ROOT` | auto-detect | API paths in Docker |
| `WEB_HOST_PORT` | 8080 | Docker compose |
| `API_HOST_PORT` | 4000 | Docker compose |

Copy `.env.example` → `.env` for local/Docker.

---

## 10. Scripts

```bash
npm install
npm run dev          # web :5173 + api :4000
npm run dev:web      # Vite only
npm run dev:api      # API watch only
npm run build        # web dist + api dist
npm run build:web
npm run build:services
npm run typecheck
npm run start:api    # production API from dist/
docker compose up --build
```

---

## 11. Vite config notes

- `appType: "mpa"` — two HTML entries: `index.html`, `admin.html`
- `adminRoutePlugin` — dev server maps `/admin` → `admin.html`
- Proxy `/api` and `/assets` → API in development
- Build output: `apps/web/dist/`

---

## 12. Docker / production

- **web:** nginx serves static `dist/`; proxies `/api/` and `/assets/` to `api:4000`
- **api:** compiled Node, volumes for `./data` and `./assets`
- Public URL typically `:8080`, API `:4000`

---

## 13. Owner profile (canonical facts)

Use this for copy updates; do not invent employers or projects.

- **Name:** Mert Güney
- **Location:** Istanbul, Turkey
- **Education:** Istanbul Atlas University — Computer Engineering (ongoing)
- **Experience:**
  - Microsoft AI Innovators Summer Internship — AI Engineer Intern (accepted)
  - Deepp AI Technologies — AI & ML Engineer Intern (NumPy-from-scratch models: regression, ANN/XOR, CNN melanoma, mini GPT Turkish)
  - HSD Atlas — Tech Dev & Education Committee Leader
- **Notable:** European AI-Cybersecurity Workshop @ MEF University (2025) — phishing URL ML
- **Languages:** Turkish & English
- **GitHub:** https://github.com/merttguney
- **LinkedIn:** https://www.linkedin.com/in/merttguney/
- **Email:** k.mertguney@gmail.com

---

## 14. Known gaps / TODOs

- [ ] Public `index.html` and `data/portfolio.json` can drift — no auto-sync
- [ ] Profile photo: `[PLACEHOLDER: profile photo]` in About section
- [ ] Project cards have no GitHub/demo links yet
- [ ] Experience dates are descriptive labels, not exact ISO dates
- [ ] `assets/portfolio-hero.png` unused after static redesign
- [ ] Root `Kemal Mert Güney_ENG.pdf` duplicate of `assets/Mert-Guney-CV.pdf`

---

## 15. Conventions for AI assistants

1. **Minimize scope** — public vs admin vs API are separate; don't refactor all three for a copy change.
2. **Public copy** → edit `apps/web/index.html` + `css/styles.css`
3. **CMS data** → edit `data/portfolio.json` or use admin; schema in `packages/shared`
4. **No Inter/Roboto** on public site — use Playfair + JetBrains Mono only
5. **Do not remove admin** without explicit user request
6. **Do not commit** `.env` or secrets
7. **Commits** only when user asks

---

## 16. Quick file map for common tasks

| Task | Files |
|------|--------|
| Change hero text | `apps/web/index.html`, `apps/web/css/styles.css` |
| Change contact links | `apps/web/index.html` |
| Update CV file | `assets/Mert-Guney-CV.pdf` |
| Edit CMS default data | `data/portfolio.json` |
| Admin UI | `apps/web/src/admin/AdminPanel.tsx` |
| API behavior | `services/api/src/index.ts` |
| Validation rules | `packages/shared/src/schema.ts` |
| Dev proxy | `apps/web/vite.config.ts` |
| Production routing | `apps/web/nginx.conf`, `docker-compose.yml` |

---

*Last updated: reflects merged API, static public site + React admin MPA, editorial design.*
