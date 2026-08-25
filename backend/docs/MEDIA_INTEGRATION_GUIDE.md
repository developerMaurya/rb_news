# ☁️ Cloudflare Media Integration Guide

This document details the direct upload architecture for Cloudflare Images & Cloudflare Stream.

---

## 🖼️ Image Upload Workflow

```
Website / Mobile App           REST API                Cloudflare Images
       |                          |                            |
       |--- 1. Request URL ------>|                            |
       |    POST /images/upload-url                            |
       |<-- 2. Return UploadURL --|                            |
       |    & mediaId             |                            |
       |                          |                            |
       |--- 3. Upload File Directly -------------------------->|
       |<-- 4. Cloudflare Success -----------------------------|
       |                          |                            |
       |--- 5. Confirm Upload --->|                            |
       |    POST /images/complete |                            |
       |<-- 6. Status: READY -----|                            |
```

1. **Step 1**: Request authorization URL:
   `POST /api/v1/media/images/upload-url`
2. **Step 2**: Receive `{ mediaId, uploadUrl }`.
3. **Step 3**: Perform HTTP multipart POST directly to `uploadUrl` from client browser or Flutter app.
4. **Step 4**: Confirm completion with API:
   `POST /api/v1/media/images/complete` with `{ mediaId }`.
5. **Step 5**: Attach `mediaId` to News article in `featuredImage` field.

---

## 📹 Video Upload Workflow (Cloudflare Stream)

1. **Request Direct Stream Upload URL**:
   `POST /api/v1/media/videos/upload-url`
2. **Upload Video File** directly to returned Cloudflare Stream TUS/upload URL.
3. **Check Processing Status**:
   `GET /api/v1/media/videos/:id/status` until status changes from `PROCESSING` to `READY`.
