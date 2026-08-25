/**
 * @openapi
 * /api/v1/ads/serve:
 *   post:
 *     summary: Serve Commercial Ad Payload for Placement Zone (POST Body Request)
 *     tags:
 *       - 08 - Ads & Monetization
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [placement]
 *             properties:
 *               placement: { type: string, example: "HOME_TOP" }
 *               placementKey: { type: string, example: "HOME_TOP" }
 *               platform: { type: string, enum: [ALL, WEB, MOBILE_APP], default: "ALL" }
 *               category: { type: string }
 *     responses:
 *       200:
 *         description: Commercial ad items payload
 * 
 * /api/v1/ads:
 *   post:
 *     summary: Get All Commercial Ad Campaigns (POST)
 *     tags:
 *       - 08 - Ads & Monetization
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Ads list
 * 
 * /api/v1/ads/create:
 *   post:
 *     summary: Create Commercial Ad Campaign
 *     tags:
 *       - 08 - Ads & Monetization
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, type, placement, startAt, endAt]
 *             properties:
 *               name: { type: string, example: "Festival Special Banner Campaign" }
 *               type: { type: string, enum: [IMAGE, BANNER, NATIVE, VIDEO, CUSTOM_SCRIPT] }
 *               placement: { type: string }
 *               targetUrl: { type: string }
 *               startAt: { type: string, format: date-time }
 *               endAt: { type: string, format: date-time }
 *     responses:
 *       201:
 *         description: Ad campaign created
 * 
 * /api/v1/ads/list:
 *   post:
 *     summary: Get All Commercial Ad Campaigns (POST Filter Body Request)
 *     tags:
 *       - 08 - Ads & Monetization
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Ads list
 * 
 * /api/v1/ads/details:
 *   post:
 *     summary: Get Ad Details by ID
 *     tags:
 *       - 08 - Ads & Monetization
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
 *         description: Ad details
 * 
 * /api/v1/ads/update:
 *   post:
 *     summary: Update Ad Campaign
 *     tags:
 *       - 08 - Ads & Monetization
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
 *               name: { type: string }
 *     responses:
 *       200:
 *         description: Ad updated
 * 
 * /api/v1/ads/status:
 *   post:
 *     summary: Update Ad Status
 *     tags:
 *       - 08 - Ads & Monetization
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [id, status]
 *             properties:
 *               id: { type: string }
 *               status: { type: string, enum: [DRAFT, ACTIVE, PAUSED, EXPIRED] }
 *     responses:
 *       200:
 *         description: Ad status updated
 * 
 * /api/v1/ads/delete:
 *   post:
 *     summary: Delete Ad Campaign
 *     tags:
 *       - 08 - Ads & Monetization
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
 *         description: Ad deleted
 * 
 * /api/v1/ads/impression:
 *   post:
 *     summary: Record Ad Impression Counter View
 *     tags:
 *       - 08 - Ads & Monetization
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
 *         description: Impression recorded
 * 
 * /api/v1/ads/click:
 *   post:
 *     summary: Record Ad Click Counter Event
 *     tags:
 *       - 08 - Ads & Monetization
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
 *         description: Click recorded
 * 
 * /api/v1/ad-placements:
 *   post:
 *     summary: Get Ad Placement Zones (POST)
 *     tags:
 *       - 08 - Ads & Monetization
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Placement zones list
 * 
 * /api/v1/ad-placements/create:
 *   post:
 *     summary: Create New Ad Placement Zone
 *     tags:
 *       - 08 - Ads & Monetization
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [key, name]
 *             properties:
 *               key: { type: string, example: "ARTICLE_INLINE" }
 *               name: { type: string, example: "Article Inline Ad Banner" }
 *     responses:
 *       201:
 *         description: Placement zone created
 * 
 * /api/v1/ad-placements/list:
 *   post:
 *     summary: Get Ad Placement Zones (POST Filter Body Request)
 *     tags:
 *       - 08 - Ads & Monetization
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Placement zones list
 * 
 * /api/v1/ad-placements/details:
 *   post:
 *     summary: Get Ad Placement Details by ID Body
 *     tags:
 *       - 08 - Ads & Monetization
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
 *         description: Placement details
 * 
 * /api/v1/ad-placements/update:
 *   post:
 *     summary: Update Ad Placement Zone
 *     tags:
 *       - 08 - Ads & Monetization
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
 *               name: { type: string }
 *     responses:
 *       200:
 *         description: Placement zone updated
 * 
 * /api/v1/ad-placements/status:
 *   post:
 *     summary: Update Ad Placement Zone Status
 *     tags:
 *       - 08 - Ads & Monetization
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [id, enabled]
 *             properties:
 *               id: { type: string }
 *               enabled: { type: boolean }
 *     responses:
 *       200:
 *         description: Placement zone status updated
 * 
 * /api/v1/ad-placements/delete:
 *   post:
 *     summary: Delete Ad Placement Zone
 *     tags:
 *       - 08 - Ads & Monetization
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
 *         description: Placement zone deleted
 */
