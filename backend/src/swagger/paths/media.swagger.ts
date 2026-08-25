/**
 * @openapi
 * /api/v1/media/upload-url/image:
 *   post:
 *     summary: Request Cloudflare Direct Image Upload URL
 *     tags:
 *       - 03 - Media & Photo Video Galleries
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [fileName]
 *             properties:
 *               fileName: { type: string, example: "banner-news.png" }
 *               contentType: { type: string, example: "image/png" }
 *               fileSize: { type: integer }
 *     responses:
 *       201:
 *         description: Direct upload URL generated
 * 
 * /api/v1/media/upload-url/video:
 *   post:
 *     summary: Request Cloudflare Stream Direct Video Upload URL
 *     tags:
 *       - 03 - Media & Photo Video Galleries
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [fileName]
 *             properties:
 *               fileName: { type: string, example: "report.mp4" }
 *               contentType: { type: string, example: "video/mp4" }
 *     responses:
 *       201:
 *         description: Video upload URL generated
 * 
 * /api/v1/media:
 *   post:
 *     summary: Get Media Library Items List (POST Body Filter Request)
 *     tags:
 *       - 03 - Media & Photo Video Galleries
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Media items list
 * 
 * /api/v1/media/list:
 *   post:
 *     summary: Get Media Library Items List (POST)
 *     tags:
 *       - 03 - Media & Photo Video Galleries
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Media items list
 * 
 * /api/v1/media/details:
 *   post:
 *     summary: Get Media Details by ID
 *     tags:
 *       - 03 - Media & Photo Video Galleries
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
 *         description: Media details
 * 
 * /api/v1/media/delete:
 *   post:
 *     summary: Delete Media Asset
 *     tags:
 *       - 03 - Media & Photo Video Galleries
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
 *         description: Media deleted
 * 
 * /api/v1/videos:
 *   post:
 *     summary: Get Video News List (POST)
 *     tags:
 *       - 03 - Media & Photo Video Galleries
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Video news items list
 * 
 * /api/v1/videos/create:
 *   post:
 *     summary: Create Video News Item (Admin/Reporter)
 *     tags:
 *       - 03 - Media & Photo Video Galleries
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, media]
 *             properties:
 *               title: { type: string, example: "देखें: ग्राउंड जीरो से लाइव रिपोर्टिंग" }
 *               media: { type: string }
 *     responses:
 *       201:
 *         description: Video news created
 * 
 * /api/v1/videos/list:
 *   post:
 *     summary: Get Video News List (POST Filter Body Request)
 *     tags:
 *       - 03 - Media & Photo Video Galleries
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Video news items list
 * 
 * /api/v1/videos/details:
 *   post:
 *     summary: Get Video News Details by ID Body
 *     tags:
 *       - 03 - Media & Photo Video Galleries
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
 *         description: Video news details
 * 
 * /api/v1/videos/slug:
 *   post:
 *     summary: Get Video News Details by Slug Body
 *     tags:
 *       - 03 - Media & Photo Video Galleries
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [slug]
 *             properties:
 *               slug: { type: string }
 *     responses:
 *       200:
 *         description: Video news details
 * 
 * /api/v1/videos/update:
 *   post:
 *     summary: Update Video News Item
 *     tags:
 *       - 03 - Media & Photo Video Galleries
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
 *               title: { type: string }
 *     responses:
 *       200:
 *         description: Video news updated
 * 
 * /api/v1/videos/delete:
 *   post:
 *     summary: Delete Video News Item
 *     tags:
 *       - 03 - Media & Photo Video Galleries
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
 *         description: Video news deleted
 * 
 * /api/v1/galleries:
 *   post:
 *     summary: Get Photo Galleries List (POST)
 *     tags:
 *       - 03 - Media & Photo Video Galleries
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Photo galleries list
 * 
 * /api/v1/galleries/create:
 *   post:
 *     summary: Create Photo Gallery (Admin/Reporter)
 *     tags:
 *       - 03 - Media & Photo Video Galleries
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title: { type: string, example: "कुंभ मेला 2026 की मनमोहक तस्वीरें" }
 *               description: { type: string }
 *     responses:
 *       201:
 *         description: Gallery created
 * 
 * /api/v1/galleries/list:
 *   post:
 *     summary: Get Photo Galleries List (POST Filter Body Request)
 *     tags:
 *       - 03 - Media & Photo Video Galleries
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Photo galleries list
 * 
 * /api/v1/galleries/details:
 *   post:
 *     summary: Get Photo Gallery Details by ID Body
 *     tags:
 *       - 03 - Media & Photo Video Galleries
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
 *         description: Gallery details
 * 
 * /api/v1/galleries/slug:
 *   post:
 *     summary: Get Photo Gallery Details by Slug Body
 *     tags:
 *       - 03 - Media & Photo Video Galleries
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [slug]
 *             properties:
 *               slug: { type: string }
 *     responses:
 *       200:
 *         description: Gallery details
 * 
 * /api/v1/galleries/update:
 *   post:
 *     summary: Update Photo Gallery
 *     tags:
 *       - 03 - Media & Photo Video Galleries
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
 *               title: { type: string }
 *     responses:
 *       200:
 *         description: Gallery updated
 * 
 * /api/v1/galleries/delete:
 *   post:
 *     summary: Delete Photo Gallery
 *     tags:
 *       - 03 - Media & Photo Video Galleries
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
 *         description: Gallery deleted
 */
