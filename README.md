# Portfolio Website

Node.js + TypeScript servisleri ve React admin paneli olan kisisel portfolyo uygulamasi.

## Mimari

- `apps/web`: React, Vite ve Mantine UI ile public portfolyo ve admin panel.
- `services/api-gateway`: Frontend'in konustugu Node.js gateway.
- `services/content-service`: Portfolyo icerigini okuyan ve admin token ile guncelleyen servis.
- `data/portfolio.json`: Varsayilan icerik kaynagi.
- `assets/Mert-Guney-CV.pdf`: CV goruntuleme ve indirme dosyasi.

## Kurulum

```bash
npm install
npm run dev
```

Uygulama adresleri:

- Public site: `http://localhost:5173`
- Admin panel: `http://localhost:5173/admin`
- API gateway: `http://localhost:4000`
- Content service: `http://localhost:4100`

Admin panelde kaydetme icin varsayilan token:

```text
dev-admin-token
```

Canli ortamda `ADMIN_TOKEN` ortam degiskeni ile degistir.

## Docker ile Calistirma

```bash
cp .env.example .env
docker compose up --build
```

Docker Compose uc servisi ayaga kaldirir:

- `web`: React + Mantine admin/public arayuz.
- `api-gateway`: Frontend icin tek API giris noktasi.
- `content-service`: Icerik okuma/yazma servisi.

Eger host makinede port cakismasi varsa `.env` icindeki su degerleri degistir:

```text
WEB_HOST_PORT=5173
API_GATEWAY_HOST_PORT=4000
CONTENT_SERVICE_HOST_PORT=4100
```

## Supabase

Supabase kullanmak icin `supabase/schema.sql` dosyasini Supabase SQL editorunde calistir.
Baslangic verisi icin `supabase/seed.sql` dosyasini da calistirabilirsin.

Sonra `.env` icine sunlari gir:

```text
SUPABASE_URL=https://...
SUPABASE_SERVICE_ROLE_KEY=...
ADMIN_TOKEN=uzun-guvenli-token
```

`SUPABASE_URL` ve `SUPABASE_SERVICE_ROLE_KEY` bos kalirsa servis `data/portfolio.json`
dosyasini kullanir. Bu sayede Supabase kurmadan da lokal gelistirme yapabilirsin.
