# Jan Samvad Role-Based Feature Matrix

This matrix documents feature access and permission boundaries across all platform user roles in the Jan Samvad Hindi News application.

---

## Role Permissions Matrix

| Feature / Capability | Public Guest | Registered User | Reporter (`REPORTER`) | Editor (`EDITOR`) | Admin (`ADMIN`) | Super Admin (`SUPER_ADMIN`) | API Permission Required |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Browse Homepage & News** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | None |
| **Search News Articles** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | None |
| **Read Live Blog Timeline** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | None |
| **Watch Video News & Lightbox Galleries** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | None |
| **Read E-Paper Editions** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | None |
| **View Jobs & Welfare Schemes** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | None |
| **View Weather & Horoscope** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | None |
| **User Account Profile & Security** | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ | Authenticated User |
| **FCM Push Device Registration** | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ | Authenticated User |
| **Access Admin Panel (`/admin`)** | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | Staff Role |
| **Create News Draft** | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | `news.create` |
| **Submit News for Editorial Review** | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | `news.submit` |
| **Approve / Reject News** | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ | `news.approve` / `news.reject` |
| **Publish / Unpublish News** | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ | `news.publish` |
| **Create Breaking News Alert** | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | `news.create` |
| **Create & Update Live Blog** | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | `liveblog.create` |
| **Upload Media Assets** | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | `media.create` |
| **Manage Video News** | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | `videos.create` |
| **Manage Photo Galleries** | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | `galleries.create` |
| **Upload E-Paper Editions** | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ | `epaper.create` |
| **Manage Jobs & Schemes** | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ | `jobs.manage` / `schemes.manage` |
| **Manage Categories** | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ | `categories.manage` |
| **Manage Staff & Users** | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | `users.manage` / `users.create` |
| **View RBAC Roles Matrix** | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | `roles.view` |
| **Platform Settings (`/admin/settings/*`)** | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | `SUPER_ADMIN` / `platform.settings.manage` |
| **Cloudflare Connection Test** | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | `SUPER_ADMIN` |
| **Firebase Connection Test** | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | `SUPER_ADMIN` |
| **Homepage Layout Section Order** | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | `SUPER_ADMIN` |
| **Toggle System Feature Flags** | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | `SUPER_ADMIN` |
| **Maintenance Mode Control** | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | `SUPER_ADMIN` |

---

## 🔒 Security Guarantee
- All permission checks in the frontend (`PermissionGuard`, `RoleGuard`, `RoleRoute`) are UX enhancements.
- The backend API (`Ether-news-service`) remains the sole, final authority for authorization.
- Zero private secrets (Cloudflare API tokens, Firebase Admin private keys, MongoDB URIs) are bundled in the frontend.
