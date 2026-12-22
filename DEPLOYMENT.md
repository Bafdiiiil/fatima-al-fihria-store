# Deployment Guide — FATIMA AL FIHRIA STORE

This application is prepared for clean, maintainable deployment **when you explicitly decide to publish it**. No domain, paid service, or external account has been purchased or connected.

## 1. Environment Variables

Copy `.env.example` to `.env` on your server and set strong values:

```bash
PORT=3001
NODE_ENV=production
DATABASE_PATH=/var/data/store.sqlite
UPLOADS_DIR=/var/data/uploads
PUBLIC_SITE_URL=https://your-real-domain.ma
ADMIN_EMAIL=your-real-admin-email@example.com
ADMIN_PASSWORD=your-strong-unique-password-min-12-chars
COOKIE_SECURE=true
```

> **Security:** Keep `COOKIE_SECURE=true` behind HTTPS in production. Never commit `.env` to Git.
>
> **Behind Nginx / Caddy / a PaaS proxy:** also set `TRUST_PROXY=1` so the per-IP rate limits (login and inquiry form) use each visitor's real IP. Do **not** set it when Node is exposed directly to the internet.

## 2. Option A — VPS / Cloud Node.js Host (Recommended)

Requires Node.js **>= 22.5** (for built-in `node:sqlite`).

```bash
npm ci
npm run build
NODE_ENV=production node --env-file=.env server/index.js
```

Use **PM2** or **systemd** to keep the process running, and place **Nginx** or **Caddy** in front for automatic HTTPS certificates.

### Persistent Folders to Back Up Regularly
- `data/store.sqlite` (all CMS content, categories, services, products, banners, admin accounts, and customer inquiries)
- `uploads/` (real product and service photos uploaded by the administrator)
- `brand-assets/logo-original.png` (official unmodified logo)

## 3. Option B — Docker Deployment

```bash
docker build -t fatima-al-fihria-store .
docker run -d \
  --name fatima-store \
  -p 3001:3001 \
  -v $(pwd)/data:/app/data \
  -v $(pwd)/uploads:/app/uploads \
  --env-file .env \
  fatima-al-fihria-store
```

## 4. Option C — PaaS (Railway / Render / Fly.io)

1. Attach a persistent volume mounted to `/app/data` and `/app/uploads`.
2. Set the environment variables listed in Section 1.
3. Build command: `npm ci && npm run build`
4. Start command: `npm start`
5. Health check path: `/api/health`

## 5. Post-Launch Checklist (When Ready)

1. Log in to `/admin` and change the initial password in **Security**.
2. Confirm exact Instagram handle (`@fatima_alfihria_store` vs `@fatima_al_fihriya_store` noted in one flyer).
3. Upload real store/product photos in **Media Library** and add actual catalog items in **Products & Categories** (no public price fields).
4. Submit a test inquiry from `/contact` and confirm it appears in **Admin -> Inquiries & Requests**.
5. Submit `/sitemap.xml` to Google Search Console once your domain is live.
