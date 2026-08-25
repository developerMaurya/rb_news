# 📱 Frontend & Mobile Integration Guide

> This guide provides step-by-step API patterns for developers building the **News Website** and **Flutter Mobile App**. Both applications consume this exact REST API backend (`/api/v1`).

---

## 🔑 1. Authentication & Token Refresh Flow

### User Login (`POST /api/v1/auth/login`)
```json
// Request Body
{
  "email": "reader@example.com",
  "password": "User@123456"
}

// Response
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "7f8b9c..."
  }
}
```

### Refreshing Tokens (`POST /api/v1/auth/refresh`)
When an API request returns `401 Unauthorized` with `JWT_EXPIRED`, send the refresh token to obtain a fresh access token:
```json
// Request Body
{
  "refreshToken": "7f8b9c..."
}
```

---

## 🗞️ 2. Homepage & Content Discovery

### Get Aggregated Homepage Sections (`GET /api/v1/home`)
Returns breaking news, hero news, latest headlines, trending news, videos, photo galleries, live blogs, jobs, schemes, weather, and horoscope in a single parallel payload.

### Global Multi-Collection Search (`GET /api/v1/search?q=lucknow&type=all`)
Multi-model search across news, videos, galleries, live blogs, jobs, and schemes.

---

## 🖼️ 3. Media Direct Upload Pattern (Cloudflare)
> **IMPORTANT**: The Web or Mobile app MUST NOT send raw image/video binary files directly to normal content APIs.

1. Call `POST /api/v1/media/images/upload-url` (or `/videos/upload-url`) to obtain a secure direct Cloudflare upload URL.
2. Upload file directly from browser/app to Cloudflare `uploadUrl`.
3. Receive `mediaId` and attach it to News or Content creation payloads.

---

## 🔔 4. Push Notification Registration & Deep Links
1. Obtain FCM Device Token on Flutter/Web side.
2. Register token via `POST /api/v1/notifications/devices` (or `/guest` for unauthenticated devices).
3. Notifications include deep link routing data (`route`, `resourceType`, `resourceId`, `slug`) for seamless navigation upon push click.
