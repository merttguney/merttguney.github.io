# Portfolio Website

Editorial minimal portfolio for **Mert Güney** — pure HTML, CSS, and vanilla JavaScript. Optional Node.js API for CV assets and future content APIs.

## Stack

- `apps/web`: Static single-page site (Playfair Display + JetBrains Mono)
- `services/api`: Express API for `/assets` and optional portfolio JSON
- `assets/Mert-Guney-CV.pdf`: CV download

## Development

```bash
npm install
npm run dev
```

- Site: `http://localhost:5173`
- Admin: `http://localhost:5173/admin`
- API: `http://localhost:4000` (proxies `/api` and `/assets` in dev)

Admin varsayılan token: `dev-admin-token`

## Production build

```bash
npm run build:web    # outputs to apps/web/dist
npm run build:services
```

## Docker

```bash
cp .env.example .env
docker compose up --build
```

- Web (nginx): `http://localhost:8080`
- API: `http://localhost:4000`

## Customize

Edit content directly in `apps/web/index.html`. Styles in `apps/web/css/styles.css`, interactions in `apps/web/js/main.js`.
