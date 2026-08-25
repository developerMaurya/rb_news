# 🔔 Notification Subsystem & Firebase FCM Integration Guide

This document explains Firebase Cloud Messaging token management, user preferences, subscriptions, and push payload structures.

---

## 📱 1. Device Token Registration

### Authenticated User Device Token (`POST /api/v1/notifications/devices`)
```json
{
  "token": "fcm_token_string_from_flutter_or_web",
  "platform": "ANDROID",
  "deviceId": "unique_device_hardware_id",
  "appVersion": "1.0.0",
  "osVersion": "Android 14",
  "deviceModel": "Pixel 8 Pro",
  "locale": "hi-IN",
  "timezone": "Asia/Kolkata"
}
```

### Guest Device Token (`POST /api/v1/notifications/devices/guest`)
Registers unauthenticated device tokens for breaking news and public broadcasts.

---

## ⚙️ 2. User Preferences & Subscriptions

- **Preferences API**: `GET/PUT /api/v1/notifications/preferences`
  - Toggle flags: `breakingNews`, `latestNews`, `jobs`, `schemes`, `liveBlog`, `weather`, `horoscope`, `quietHours`.
- **Subscriptions API**: `GET/PUT /api/v1/notifications/subscriptions`
  - Topic categories: `categories` array of Category ObjectIDs.
  - Locations: `states` and `districts` arrays.

---

## 📨 3. Push Payload & Deep Link Routing Structure

Push notifications sent via Firebase multicast include data fields for frontend deep link routing:

```json
{
  "notification": {
    "title": "🚨 ब्रेकिंग न्यूज़: लखनऊ में बड़ी घोषणा",
    "body": "राज्य सरकार ने आज अहम फैसले की घोषणा की।"
  },
  "data": {
    "type": "BREAKING_NEWS",
    "route": "/news",
    "resourceType": "News",
    "resourceId": "66c1f094ffec14276e474aa8",
    "slug": "breaking-news-lucknow-update"
  }
}
```

Upon user tapping the notification in mobile app or web, navigate to `route` using `resourceId` or `slug`.
