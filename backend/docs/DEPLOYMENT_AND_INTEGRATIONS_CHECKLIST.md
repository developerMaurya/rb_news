# 🛠️ Deployment & Integrations Setup Checklist

This document provides a production readiness checklist for deploying the REST API and configuring external provider credentials.

---

## ☁️ 1. Cloudflare Setup Checklist
- [ ] Cloudflare Account ID configured in `PlatformSettings` (key: `'cloudflare'`).
- [ ] Cloudflare Images API Token configured and verified via `POST /api/v1/platform-settings/integrations/cloudflare/test`.
- [ ] Cloudflare Stream API Token configured for video processing.
- [ ] Webhook URL registered in Cloudflare dashboard (`POST https://api.jansamvad.com/api/v1/webhooks/cloudflare`).

---

## 🔥 2. Firebase FCM Setup Checklist
- [ ] Firebase Project ID configured in `PlatformSettings` (key: `'firebase'`).
- [ ] Client Email & Private Key configured and encrypted.
- [ ] Firebase Admin SDK connection verified via `POST /api/v1/platform-settings/integrations/firebase/test`.

---

## 🍃 3. MongoDB & Production Deployment Checklist
- [ ] MongoDB Atlas connection string configured in `.env` (`MONGODB_URI`).
- [ ] Production database indexes verified.
- [ ] Process Manager configured (e.g. PM2 with `pm2 start dist/server.js -i max --name "jansamvad-api"`).
- [ ] Nginx/Reverse Proxy configured with HTTPS SSL certificates and CORS origin whitelist (`CORS_ORIGINS`).
