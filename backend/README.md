# 🗞️ Jan Samvad Hindi News Platform REST API (v1)

> Production-ready, standalone REST API backend for the **Jan Samvad Hindi News Platform**, consumed by both the **News Website** and **Flutter Mobile App**.

---

## 📌 Tech Stack
- **Runtime**: Node.js (v20+ LTS) & TypeScript (v5+)
- **Framework**: Express.js (v4.19)
- **Database**: MongoDB (v6+) with Mongoose ORM (v8)
- **Security & Auth**: JWT (Access & Refresh Sessions), bcryptjs, Helmet, CORS, Rate-Limiting, Mongo Operator Sanitization, Encrypted Credentials
- **RBAC**: 7 System Roles (`SUPER_ADMIN`, `ADMIN`, `EDITOR`, `REPORTER`, `CONTENT_MANAGER`, `AD_MANAGER`, `USER`) & 78 Granular Permissions
- **Media Architecture**: Cloudflare Images & Cloudflare Stream Direct Upload Provider Abstraction
- **Push Notifications**: Firebase Cloud Messaging (FCM) & Multicast Device Token Subsystem
- **Documentation & Testing**: Swagger/OpenAPI 3.0 UI (`/api-docs`), Postman Collection, Jest & Supertest

---

## 🚀 Quick Start

### 1. Installation & Environment
```bash
# Install dependencies
npm install

# Setup environment variables from template
cp .env.example .env
```

### 2. Database Setup & Heavy Development Seeding
```bash
# Run idempotent seed generator (preserves existing data, ensures 1000+ news articles)
npm run seed

# Run full development database reset + heavy seed generation
npm run seed:reset
```

> ⚠️ **Synthetic Demo Content Policy**:
> All seed articles, job listings, schemes, live blogs, and push notifications are **clearly synthetic demo data** created for development and testing. Do not present demo content as real current news events in production environments.

> 🔑 **Development Account Credentials**:
> - **Super Admin**: `superadmin@jansamvad.com` / `Admin@123456`
> - **Admin**: `admin@jansamvad.com` / `Admin@123456`
> - **Editor**: `editor@jansamvad.com` / `Editor@123456`
> - **Reporter**: `reporter@jansamvad.com` / `Reporter@123456`
> - **Content Manager**: `content@jansamvad.com` / `Content@123456`
> - **Ad Manager**: `ads@jansamvad.com` / `Ads@123456`
> - **Reader User**: `reader@example.com` / `User@123456`

### 3. Running the Server
```bash
# Start development server with auto-reload
npm run dev

# Run TypeScript compilation build
npm run build

# Start production build server
npm run start
```

---

## 📑 API Documentation & Documentation Suite
- **Interactive Swagger OpenAPI UI**: `http://localhost:5000/api-docs`
- **Postman Collection**: [`docs/Jan_Samvad_News_API.postman_collection.json`](file:///c:/Users/abcom/Documents/GitHub/Ether-news-service/docs/Jan_Samvad_News_API.postman_collection.json)
- **Frontend & Flutter Integration Guide**: [`docs/FRONTEND_INTEGRATION_GUIDE.md`](file:///c:/Users/abcom/Documents/GitHub/Ether-news-service/docs/FRONTEND_INTEGRATION_GUIDE.md)
- **Media Direct Upload Guide**: [`docs/MEDIA_INTEGRATION_GUIDE.md`](file:///c:/Users/abcom/Documents/GitHub/Ether-news-service/docs/MEDIA_INTEGRATION_GUIDE.md)
- **Push Notification Guide**: [`docs/NOTIFICATION_INTEGRATION_GUIDE.md`](file:///c:/Users/abcom/Documents/GitHub/Ether-news-service/docs/NOTIFICATION_INTEGRATION_GUIDE.md)
- **Roles & Permission Matrix**: [`docs/ROLES_AND_PERMISSIONS.md`](file:///c:/Users/abcom/Documents/GitHub/Ether-news-service/docs/ROLES_AND_PERMISSIONS.md)
- **Deployment Checklist**: [`docs/DEPLOYMENT_AND_INTEGRATIONS_CHECKLIST.md`](file:///c:/Users/abcom/Documents/GitHub/Ether-news-service/docs/DEPLOYMENT_AND_INTEGRATIONS_CHECKLIST.md)

---

## 🧪 Testing
```bash
# Run unit & integration test suites
npm run test
```

---

## 🏥 Health & System Readiness Endpoints
- `GET /api/v1/health`: API process liveness summary
- `GET /api/v1/health/live`: Process uptime status
- `GET /api/v1/health/ready`: System readiness check (evaluates MongoDB connection state)
- `GET /api/v1/config/public`: Safe public platform config for web/app frontends
