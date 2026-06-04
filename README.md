# Portfolio Website

Kişisel portfolyo sitesi: React arayüz, canlı admin paneli ve tek Node.js API.

## Mimari

- `apps/web`: React, Vite ve Mantine UI ile public portfolyo ve admin panel.
- `services/api`: Portfolyo içeriği, statik `assets/` ve admin token doğrulaması.
- `packages/shared`: Zod şeması ve paylaşılan TypeScript tipleri.
- `data/portfolio.json`: Varsayılan içerik kaynağı (Supabase yokken).
- `assets/Mert-Guney-CV.pdf`: CV görüntüleme ve indirme dosyası.

## Kurulum

```bash
npm install
cp .env.example .env
npm run dev
```

Uygulama adresleri:

- Public site: `http://localhost:5173`
- Admin panel: `http://localhost:5173/admin`
- API: `http://localhost:4000`

Admin panelde kaydetme için varsayılan token:

```text
dev-admin-token
```

Canlı ortamda `ADMIN_TOKEN` ve `VITE_ADMIN_TOKEN` ortam değişkenlerini aynı güvenli değerle ayarla.

## Docker ile çalıştırma

```bash
cp .env.example .env
docker compose up --build
```

Docker Compose iki servis ayaga kaldirir:

- `web`: Production build + nginx (`http://localhost:8080`)
- `api`: Derlenmiş Node.js API (`http://localhost:4000`)

Nginx, `/api` ve `/assets` isteklerini `api` servisine yönlendirir.

Port çakışması varsa `.env` içinde:

```text
WEB_HOST_PORT=8080
API_HOST_PORT=4000
```

## Supabase

Supabase kullanmak için `supabase/schema.sql` dosyasını Supabase SQL editöründe çalıştır.
Başlangıç verisi için `supabase/seed.sql` dosyasını çalıştır; bu dosya `data/portfolio.json` ile senkron tutulur.

Sonra `.env` içine:

```text
SUPABASE_URL=https://...
SUPABASE_SERVICE_ROLE_KEY=...
ADMIN_TOKEN=uzun-guvenli-token
```

`SUPABASE_URL` ve `SUPABASE_SERVICE_ROLE_KEY` boş kalırsa API `data/portfolio.json` dosyasını kullanır.
