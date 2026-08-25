/**
 * @openapi
 * /api/v1/config/public:
 *   post:
 *     summary: Get Public Frontend & App Safe Configuration (POST)
 *     tags:
 *       - 09 - System, Notifications & Analytics
 *     responses:
 *       200:
 *         description: Public configuration retrieved successfully
 * 
 * /api/v1/notifications/devices:
 *   post:
 *     summary: Register Authenticated User Device FCM Push Token
 *     tags:
 *       - 09 - System, Notifications & Analytics
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, platform]
 *             properties:
 *               token: { type: string, example: "fcm_push_token_user_123" }
 *               platform: { type: string, enum: [ANDROID, IOS, WEB] }
 *               deviceId: { type: string }
 *     responses:
 *       200:
 *         description: Device registered
 * 
 * /api/v1/notifications/devices/guest:
 *   post:
 *     summary: Register Guest Unauthenticated Device FCM Push Token
 *     tags:
 *       - 09 - System, Notifications & Analytics
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, platform]
 *             properties:
 *               token: { type: string, example: "fcm_push_token_guest_999" }
 *               platform: { type: string, enum: [ANDROID, IOS, WEB] }
 *               deviceId: { type: string }
 *     responses:
 *       200:
 *         description: Guest device registered
 * 
 * /api/v1/notifications:
 *   post:
 *     summary: Get User Notification History (POST)
 *     tags:
 *       - 09 - System, Notifications & Analytics
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: User notifications list
 * 
 * /api/v1/notifications/list:
 *   post:
 *     summary: Get User Notification History (POST Filter Body Request)
 *     tags:
 *       - 09 - System, Notifications & Analytics
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: User notifications list
 * 
 * /api/v1/notifications/unread-count:
 *   post:
 *     summary: Get Unread Notification Count Body
 *     tags:
 *       - 09 - System, Notifications & Analytics
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Unread notification count
 * 
 * /api/v1/notifications/read:
 *   post:
 *     summary: Mark Single Notification as Read Body
 *     tags:
 *       - 09 - System, Notifications & Analytics
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [id]
 *             properties:
 *               id: { type: string }
 *     responses:
 *       200:
 *         description: Marked as read
 * 
 * /api/v1/notifications/read-all:
 *   post:
 *     summary: Mark All Notifications as Read Body
 *     tags:
 *       - 09 - System, Notifications & Analytics
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: All notifications marked as read
 * 
 * /api/v1/notifications/send:
 *   post:
 *     summary: Send Admin Broadcast Push Notification (Admin)
 *     tags:
 *       - 09 - System, Notifications & Analytics
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, body]
 *             properties:
 *               title: { type: string, example: "बड़ी खबर: राज्य कैबिनेट का बड़ा फैसला" }
 *               body: { type: string, example: "ताजा अपडेट पढ़ने के लिए टैप करें।" }
 *               audience: { type: string, default: "ALL_USERS" }
 *     responses:
 *       200:
 *         description: Push notification dispatched
 * 
 * /api/v1/analytics/events:
 *   post:
 *     summary: Track User Engagement Analytics Event
 *     tags:
 *       - 09 - System, Notifications & Analytics
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [eventType]
 *             properties:
 *               eventType: { type: string, example: "ARTICLE_VIEW" }
 *               resourceType: { type: string, example: "News" }
 *               resourceId: { type: string }
 *     responses:
 *       200:
 *         description: Analytics event recorded
 * 
 * /api/v1/analytics/news:
 *   post:
 *     summary: Get News Articles Engagement Analytics (POST Filter Body Request)
 *     tags:
 *       - 09 - System, Notifications & Analytics
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fromDate: { type: string, format: date }
 *               toDate: { type: string, format: date }
 *               category: { type: string }
 *               state: { type: string }
 *               district: { type: string }
 *     responses:
 *       200:
 *         description: Analytics metrics
 * 
 * /api/v1/platform-settings/general:
 *   post:
 *     summary: Update / Get General Platform Settings (Super Admin)
 *     tags:
 *       - 09 - System, Notifications & Analytics
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               siteName: { type: string }
 *               maintenanceMode: { type: boolean }
 *     responses:
 *       200:
 *         description: Settings updated
 */
