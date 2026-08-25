# Jan Samvad API Integration Catalog

This document details all verified backend API endpoints integrated in the Jan Samvad React + TypeScript frontend application.

- **Backend Base URL**: `http://localhost:7362/api/v1`
- **Authentication**: JWT Bearer token via `Authorization: Bearer <token>` header.

---

## 1. Authentication & User Account (`auth.api.ts`, `user.api.ts`)

| Endpoint | Method | Purpose | Auth Required | Frontend Service |
| :--- | :--- | :--- | :--- | :--- |
| `/auth/login` | `POST` | User & Staff login | No | `authApi.login` |
| `/auth/register` | `POST` | User registration | No | `authApi.register` |
| `/auth/me` | `POST` | Restore session user profile | Yes | `authApi.getMe` |
| `/auth/refresh` | `POST` | Refresh access token | No (Refresh Token) | `authApi.refreshToken` |
| `/auth/forgot-password` | `POST` | Request password reset token | No | `authApi.forgotPassword` |
| `/auth/reset-password` | `POST` | Reset password using token | No | `authApi.resetPassword` |
| `/auth/change-password` | `POST` | Update password | Yes | `authApi.changePassword` |
| `/users/me` | `POST` | Update current user profile | Yes | `userApi.updateProfile` |

---

## 2. News & Editorial Workflow (`news.api.ts`, `admin.api.ts`)

| Endpoint | Method | Purpose | Auth Required | Frontend Service |
| :--- | :--- | :--- | :--- | :--- |
| `/news` | `POST` | Public news list with pagination & filters | No | `newsApi.getNewsList` |
| `/news/by-slug` | `POST` | News article detail by slug | No | `newsApi.getNewsBySlug` |
| `/news/views` | `POST` | Increment article view counter | No | `newsApi.incrementViews` |
| `/news/create` | `POST` | Create news draft | Yes (`news.create`) | `adminApi.createNews` |
| `/news/update` | `POST` | Update news article | Yes (`news.update`) | `adminApi.updateNews` |
| `/news/submit` | `POST` | Submit draft for editorial review | Yes (`news.submit`) | `adminApi.submitNews` |
| `/news/approve` | `POST` | Approve submitted news | Yes (`news.approve`) | `adminApi.approveNews` |
| `/news/reject` | `POST` | Reject submitted news | Yes (`news.reject`) | `adminApi.rejectNews` |
| `/news/publish` | `POST` | Publish approved news | Yes (`news.publish`) | `adminApi.publishNews` |
| `/news/unpublish` | `POST` | Unpublish news article | Yes (`news.publish`) | `adminApi.unpublishNews` |
| `/news/delete` | `POST` | Delete news article | Yes (`news.delete`) | `adminApi.deleteNews` |

---

## 3. Special & Regional Content (`special-content`, `location.api.ts`, `video.api.ts`, `gallery.api.ts`, `epaper.api.ts`, `jobs.api.ts`, `schemes.api.ts`)

| Endpoint | Method | Purpose | Auth Required | Frontend Service |
| :--- | :--- | :--- | :--- | :--- |
| `/breaking-news` | `POST` | Active breaking news list | No | `breakingNewsApi.getBreakingNews` |
| `/breaking-news/create` | `POST` | Create breaking alert | Yes (`news.create`) | `adminApi.createBreakingNews` |
| `/live-blogs` | `POST` | Live blogs list | No | `liveBlogApi.getLiveBlogs` |
| `/live-blogs/by-slug` | `POST` | Live blog details & timeline | No | `liveBlogApi.getLiveBlogBySlug` |
| `/live-blogs/create` | `POST` | Create live blog | Yes (`liveblog.create`) | `adminApi.createLiveBlog` |
| `/live-blogs/posts/create` | `POST` | Add timeline post update | Yes (`liveblog.create`) | `adminApi.createLiveBlogPost` |
| `/videos` | `POST` | Video news list | No | `videoApi.getVideoNewsList` |
| `/videos/create` | `POST` | Add video news | Yes (`videos.create`) | `adminApi.createVideo` |
| `/galleries` | `POST` | Photo galleries list | No | `galleryApi.getGalleries` |
| `/galleries/create` | `POST` | Create photo album | Yes (`galleries.create`) | `adminApi.createGallery` |
| `/epapers` | `POST` | Digital E-Paper editions list | No | `epaperApi.getEpapers` |
| `/epapers/create` | `POST` | Upload E-Paper edition | Yes (`epaper.create`) | `adminApi.createEpaper` |
| `/jobs` | `POST` | Government jobs list | No | `jobsApi.getJobs` |
| `/jobs/create` | `POST` | Create job vacancy alert | Yes (`jobs.manage`) | `adminApi.createJob` |
| `/schemes` | `POST` | Government schemes list | No | `schemesApi.getSchemes` |
| `/schemes/create` | `POST` | Create welfare scheme | Yes (`schemes.manage`) | `adminApi.createScheme` |
| `/weather` | `POST` | UP Weather forecast | No | `weatherApi.getWeather` |
| `/horoscope` | `POST` | Zodiac Daily Horoscope | No | `horoscopeApi.getHoroscope` |

---

## 4. Notifications & Devices (`notification.api.ts`)

| Endpoint | Method | Purpose | Auth Required | Frontend Service |
| :--- | :--- | :--- | :--- | :--- |
| `/notifications` | `POST` | User notifications list | Yes | `notificationApi.getNotifications` |
| `/notifications/unread-count` | `POST` | Unread badge count | Yes | `notificationApi.getUnreadCount` |
| `/notifications/read` | `POST` | Mark notification as read | Yes | `notificationApi.markAsRead` |
| `/notifications/read-all` | `POST` | Mark all notifications read | Yes | `notificationApi.markAllAsRead` |
| `/notifications/devices` | `POST` | Register FCM Web Push device token | Yes | `notificationApi.registerDevice` |

---

## 5. Super Admin Platform Settings (`settings.api.ts`, `admin.api.ts`)

| Endpoint | Method | Purpose | Auth Required | Frontend Service |
| :--- | :--- | :--- | :--- | :--- |
| `/platform-settings/general` | `POST` | Get general settings | Yes (`SUPER_ADMIN`) | `settingsApi.getGeneralSettings` |
| `/platform-settings/general/update` | `POST` | Update general settings | Yes (`SUPER_ADMIN`) | `settingsApi.updateGeneralSettings` |
| `/platform-settings/branding` | `POST` | Get branding settings | Yes (`SUPER_ADMIN`) | `settingsApi.getBrandingSettings` |
| `/platform-settings/branding/update` | `POST` | Update branding settings | Yes (`SUPER_ADMIN`) | `settingsApi.updateBrandingSettings` |
| `/platform-settings/seo` | `POST` | Get SEO platform settings | Yes (`SUPER_ADMIN`) | `settingsApi.getSeoSettings` |
| `/platform-settings/seo/update` | `POST` | Update SEO platform settings | Yes (`SUPER_ADMIN`) | `settingsApi.updateSeoSettings` |
| `/platform-settings/system` | `POST` | Get system settings | Yes (`SUPER_ADMIN`) | `settingsApi.getSystemSettings` |
| `/platform-settings/system/update` | `POST` | Update system settings | Yes (`SUPER_ADMIN`) | `settingsApi.updateSystemSettings` |
| `/platform-settings/features` | `POST` | Get feature flags | Yes (`SUPER_ADMIN`) | `settingsApi.getFeatureFlags` |
| `/platform-settings/features/update` | `POST` | Update feature flags | Yes (`SUPER_ADMIN`) | `settingsApi.updateFeatureFlags` |
| `/platform-settings/maintenance` | `POST` | Get maintenance mode | Yes (`SUPER_ADMIN`) | `settingsApi.getMaintenanceSettings` |
| `/platform-settings/maintenance/update` | `POST` | Update maintenance mode | Yes (`SUPER_ADMIN`) | `settingsApi.updateMaintenanceSettings` |
| `/platform-settings/integrations/status` | `POST` | Get Cloudflare & Firebase status | Yes (`SUPER_ADMIN`) | `settingsApi.getIntegrationsStatus` |
| `/platform-settings/integrations/cloudflare/test` | `POST` | Test Cloudflare connection | Yes (`SUPER_ADMIN`) | `settingsApi.testCloudflareConnection` |
| `/platform-settings/integrations/firebase/test` | `POST` | Test Firebase connection | Yes (`SUPER_ADMIN`) | `settingsApi.testFirebaseConnection` |
| `/platform-settings/homepage` | `POST` | Get homepage layout settings | Yes (`SUPER_ADMIN`) | `settingsApi.getHomepageSettings` |
| `/platform-settings/homepage/update` | `POST` | Update homepage layout settings | Yes (`SUPER_ADMIN`) | `settingsApi.updateHomepageSettings` |
| `/media/upload-url` | `POST` | Request pre-signed Cloudflare upload URL | Yes (`media.create`) | `adminApi.requestUploadUrl` |
| `/dashboard/home` | `POST` | Admin dashboard statistics | Yes (Staff) | `adminApi.getDashboardHome` |
