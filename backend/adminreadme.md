हाँ 👍 अब हम सिर्फ Admin Section पर focus करते हैं। आपके newspaper project में roles हैं:

User
Reporter
SubAdmin
Admin

Admin को पूरे newspaper system का management मिलेगा। एक अच्छे production-level Admin Dashboard के लिए मैं APIs को modules में divide करूंगा।

Admin API Architecture

Base:

/api/v1/admin

मैं इसे लगभग 70–85 endpoints में रखूंगा। लेकिन ये अलग-अलग modules में होंगे, इसलिए manage करना आसान रहेगा।

1. Admin Dashboard — 8 APIs

Dashboard पर overall newspaper का data चाहिए।

GET /api/v1/admin/dashboard
GET /api/v1/admin/dashboard/stats
GET /api/v1/admin/dashboard/news-stats
GET /api/v1/admin/dashboard/user-stats
GET /api/v1/admin/dashboard/reporter-stats
GET /api/v1/admin/dashboard/subadmin-stats
GET /api/v1/admin/dashboard/recent-news
GET /api/v1/admin/dashboard/activity

Dashboard में:

Total Users
Total Reporters
Total SubAdmins
Total News
Draft
Pending Review
Approved
Rejected
Published
Today's News
Today's Views
Comments
Reports
2. User Management — 8 APIs

Admin सभी users को manage कर सके।

GET    /api/v1/admin/users
GET    /api/v1/admin/users/:id
POST   /api/v1/admin/users
PUT    /api/v1/admin/users/:id
DELETE /api/v1/admin/users/:id

PUT    /api/v1/admin/users/:id/status
PUT    /api/v1/admin/users/:id/role
POST   /api/v1/admin/users/:id/reset-password

Admin कर सकता है:

User देखना
User create
Edit
Delete
Active/Inactive
Role change
Password reset
3. Reporter Management — 9 APIs

Reporter आपके newspaper का बहुत important role है।

GET    /api/v1/admin/reporters
GET    /api/v1/admin/reporters/:id
POST   /api/v1/admin/reporters
PUT    /api/v1/admin/reporters/:id
DELETE /api/v1/admin/reporters/:id

PUT    /api/v1/admin/reporters/:id/status
PUT    /api/v1/admin/reporters/:id/role
GET    /api/v1/admin/reporters/:id/news
GET    /api/v1/admin/reporters/:id/performance

Performance में:

Total News
Published News
Rejected News
Pending News
Views
Comments
4. SubAdmin Management — 8 APIs
GET    /api/v1/admin/subadmins
GET    /api/v1/admin/subadmins/:id
POST   /api/v1/admin/subadmins
PUT    /api/v1/admin/subadmins/:id
DELETE /api/v1/admin/subadmins/:id

PUT    /api/v1/admin/subadmins/:id/status
GET    /api/v1/admin/subadmins/:id/reviews
GET    /api/v1/admin/subadmins/:id/performance

Admin देख सकेगा कि कौन SubAdmin कितनी news review कर रहा है।

5. News Management — सबसे important — 15 APIs

Admin का main काम यही होगा।

GET    /api/v1/admin/news
GET    /api/v1/admin/news/:id
POST   /api/v1/admin/news
PUT    /api/v1/admin/news/:id
DELETE /api/v1/admin/news/:id

POST   /api/v1/admin/news/:id/publish
POST   /api/v1/admin/news/:id/unpublish

POST   /api/v1/admin/news/:id/approve
POST   /api/v1/admin/news/:id/reject

POST   /api/v1/admin/news/:id/feature
POST   /api/v1/admin/news/:id/unfeature

POST   /api/v1/admin/news/:id/breaking
POST   /api/v1/admin/news/:id/unbreaking

POST   /api/v1/admin/news/:id/archive

Admin News table में filters:

All
Draft
Submitted
In Review
Changes Requested
Rejected
Approved
Published
Unpublished
Archived
6. News Review / Workflow — 8 APIs

क्योंकि आपका workflow है:

Reporter → SubAdmin → Admin → Publish

इसलिए Admin को review history भी चाहिए।

GET  /api/v1/admin/reviews
GET  /api/v1/admin/reviews/:id

GET  /api/v1/admin/news/:id/review-history

POST /api/v1/admin/news/:id/request-changes
POST /api/v1/admin/news/:id/reject
POST /api/v1/admin/news/:id/approve

GET  /api/v1/admin/news/pending-approval
GET  /api/v1/admin/news/rejected
7. Category Management — 7 APIs

Newspaper में category बहुत important है।

GET    /api/v1/admin/categories
GET    /api/v1/admin/categories/:id
POST   /api/v1/admin/categories
PUT    /api/v1/admin/categories/:id
DELETE /api/v1/admin/categories/:id

PUT    /api/v1/admin/categories/:id/status
PUT    /api/v1/admin/categories/:id/order

Example:

Politics
Sports
Business
Entertainment
Technology
Education
Crime
Health
8. SubCategory Management — 7 APIs
GET    /api/v1/admin/subcategories
GET    /api/v1/admin/subcategories/:id
POST   /api/v1/admin/subcategories
PUT    /api/v1/admin/subcategories/:id
DELETE /api/v1/admin/subcategories/:id

PUT    /api/v1/admin/subcategories/:id/status
PUT    /api/v1/admin/subcategories/:id/order

Example:

Category: Uttar Pradesh

SubCategories:
├── Varanasi
├── Lucknow
├── Prayagraj
├── Ayodhya
└── Kanpur
9. State / District Management — 8 APIs

क्योंकि आपका newspaper state/location-wise news भी दिखाएगा:

GET    /api/v1/admin/states
GET    /api/v1/admin/states/:id
POST   /api/v1/admin/states
PUT    /api/v1/admin/states/:id
DELETE /api/v1/admin/states/:id

GET    /api/v1/admin/states/:id/districts
POST   /api/v1/admin/districts
PUT    /api/v1/admin/districts/:id
DELETE /api/v1/admin/districts/:id
10. Tags Management — 6 APIs
GET    /api/v1/admin/tags
GET    /api/v1/admin/tags/:id
POST   /api/v1/admin/tags
PUT    /api/v1/admin/tags/:id
DELETE /api/v1/admin/tags/:id
PUT    /api/v1/admin/tags/:id/status
11. Media Management — 8 APIs

Images/videos के लिए:

GET    /api/v1/admin/media
GET    /api/v1/admin/media/:id
POST   /api/v1/admin/media
DELETE /api/v1/admin/media/:id

GET    /api/v1/admin/media/images
GET    /api/v1/admin/media/videos

POST   /api/v1/admin/media/upload
DELETE /api/v1/admin/media/:id/file
12. Comments Management — 6 APIs
GET    /api/v1/admin/comments
GET    /api/v1/admin/comments/:id
DELETE /api/v1/admin/comments/:id

PUT    /api/v1/admin/comments/:id/status
POST   /api/v1/admin/comments/:id/approve
POST   /api/v1/admin/comments/:id/reject
13. Reports Management — 6 APIs

अगर कोई user news को report करे:

GET    /api/v1/admin/reports
GET    /api/v1/admin/reports/:id

POST   /api/v1/admin/reports/:id/resolve
POST   /api/v1/admin/reports/:id/reject
PUT    /api/v1/admin/reports/:id/status

GET    /api/v1/admin/reports/stats
14. Notifications — 7 APIs
GET  /api/v1/admin/notifications
GET  /api/v1/admin/notifications/:id

POST /api/v1/admin/notifications
POST /api/v1/admin/notifications/send

PUT  /api/v1/admin/notifications/:id/read
DELETE /api/v1/admin/notifications/:id

GET /api/v1/admin/notifications/stats

Admin reporter/subadmin को notification भेज सकता है।

Example:

Your news has been approved.

15. Activity / Audit Logs — 5 APIs

Production newspaper system में यह बहुत useful है।

GET /api/v1/admin/activity-logs
GET /api/v1/admin/activity-logs/:id

GET /api/v1/admin/audit-logs
GET /api/v1/admin/audit-logs/:id

GET /api/v1/admin/activity-logs/stats

Example:

Admin Rahul published News #123
SubAdmin Amit approved News #123
Reporter Raj edited News #123
Admin changed category
Admin disabled user
16. Analytics — 8 APIs
GET /api/v1/admin/analytics
GET /api/v1/admin/analytics/news
GET /api/v1/admin/analytics/users
GET /api/v1/admin/analytics/reporters
GET /api/v1/admin/analytics/views
GET /api/v1/admin/analytics/categories
GET /api/v1/admin/analytics/engagement
GET /api/v1/admin/analytics/top-news

Dashboard पर:

Daily Views
Weekly Views
Monthly Views
Top News
Top Category
Top Reporter
Most Viewed News
17. Admin Profile — 5 APIs
GET    /api/v1/admin/profile
PUT    /api/v1/admin/profile
PUT    /api/v1/admin/profile/password
POST   /api/v1/admin/profile/avatar
DELETE /api/v1/admin/profile/avatar