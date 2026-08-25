# 🔐 Roles & Permission Boundary Matrix

The Jan Samvad REST API utilizes a permission-based Role-Based Access Control (RBAC) architecture. Users inherit permissions assigned to their system roles.

---

## 👥 1. System Roles Summary

| Role Code | Role Name | Primary Responsibility |
|---|---|---|
| `SUPER_ADMIN` | Super Admin | Complete platform administration, encrypted credentials, system settings, RBAC management |
| `ADMIN` | Platform Administrator | Editorial oversight, user management, category/location controls |
| `EDITOR` | Senior Editor | Article review, approval, rejection, publishing, breaking news control |
| `REPORTER` | Staff Reporter | News drafting, revision, submission for editorial review |
| `CONTENT_MANAGER` | Content Manager | E-paper, live blogs, jobs, schemes, weather & horoscope management |
| `AD_MANAGER` | Advertising Manager | Ad campaign creation, placement configuration, ad serving analytics |
| `USER` | Registered Reader | Public reading, bookmarks, device token registration, notification preferences |

---

## 🛡️ 2. Core Permission Boundaries

- **Super Admin Protection**:
  - The last `SUPER_ADMIN` user cannot be deleted or disabled.
  - Normal users/admins cannot grant themselves `SUPER_ADMIN` or inject unauthorized permissions.
- **News Publishing Boundary**:
  - `REPORTER` role can create (`news.create`) and submit articles for review (`news.submit`).
  - `REPORTER` role CANNOT approve or publish articles without `news.publish` permission.
  - Direct status transition from `DRAFT` → `PUBLISHED` is blocked unless user holds `news.publish` permission.
