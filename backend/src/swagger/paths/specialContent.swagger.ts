/**
 * @openapi
 * /api/v1/breaking-news:
 *   post:
 *     summary: Get Breaking News Items List (POST Body Request)
 *     tags:
 *       - 04 - Special Content
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Breaking news items list
 * 
 * /api/v1/breaking-news/create:
 *   post:
 *     summary: Create Breaking News Alert (Editor/Admin)
 *     tags:
 *       - 04 - Special Content
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [headline]
 *             properties:
 *               headline: { type: string, example: "ब्रेकिंग: विधानसभा में बजट पारित" }
 *               shortText: { type: string, example: "ध्वनि मत से बजट पास हुआ।" }
 *               priority: { type: integer, default: 1 }
 *     responses:
 *       201:
 *         description: Breaking news created
 * 
 * /api/v1/breaking-news/list:
 *   post:
 *     summary: Get Breaking News Items (POST Filter Body Request)
 *     tags:
 *       - 04 - Special Content
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Breaking news list
 * 
 * /api/v1/breaking-news/details:
 *   post:
 *     summary: Get Breaking News Details by ID Body
 *     tags:
 *       - 04 - Special Content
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
 *         description: Breaking news details
 * 
 * /api/v1/breaking-news/update:
 *   post:
 *     summary: Update Breaking News Item
 *     tags:
 *       - 04 - Special Content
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
 *               headline: { type: string }
 *     responses:
 *       200:
 *         description: Breaking news updated
 * 
 * /api/v1/breaking-news/delete:
 *   post:
 *     summary: Delete Breaking News Item
 *     tags:
 *       - 04 - Special Content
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
 *         description: Breaking news deleted
 * 
 * /api/v1/live-blogs:
 *   post:
 *     summary: Get Active Live Blogs List (POST)
 *     tags:
 *       - 04 - Special Content
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Live blogs list
 * 
 * /api/v1/live-blogs/create:
 *   post:
 *     summary: Create Live Blog Session
 *     tags:
 *       - 04 - Special Content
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
 *               title: { type: string, example: "LIVE: चुनाव मतगणना के पल-पल के अपडेट" }
 *     responses:
 *       201:
 *         description: Live blog session created
 * 
 * /api/v1/live-blogs/list:
 *   post:
 *     summary: Get Active Live Blogs List (POST Filter Body Request)
 *     tags:
 *       - 04 - Special Content
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Live blogs list
 * 
 * /api/v1/live-blogs/details:
 *   post:
 *     summary: Get Live Blog Details by ID Body
 *     tags:
 *       - 04 - Special Content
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
 *         description: Live blog details
 * 
 * /api/v1/live-blogs/posts:
 *   post:
 *     summary: Get Posts for a Live Blog Session Body
 *     tags:
 *       - 04 - Special Content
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
 *         description: Live blog posts list
 * 
 * /api/v1/live-blogs/posts/create:
 *   post:
 *     summary: Add New Update Post to Live Blog
 *     tags:
 *       - 04 - Special Content
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [id, title, content]
 *             properties:
 *               id: { type: string }
 *               title: { type: string }
 *               content: { type: string }
 *     responses:
 *       201:
 *         description: Post added to live blog
 * 
 * /api/v1/epaper:
 *   post:
 *     summary: Get Published E-Paper Editions (POST)
 *     tags:
 *       - 04 - Special Content
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: E-Paper editions list
 * 
 * /api/v1/epaper/create:
 *   post:
 *     summary: Upload New E-Paper Edition (Admin/Content Manager)
 *     tags:
 *       - 04 - Special Content
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, editionName, editionDate]
 *             properties:
 *               title: { type: string, example: "दैनिक जनसंवाद - लखनऊ संस्करण" }
 *               editionName: { type: string, example: "लखनऊ" }
 *               editionDate: { type: string, format: date, example: "2026-08-19" }
 *     responses:
 *       201:
 *         description: E-paper published
 * 
 * /api/v1/epaper/list:
 *   post:
 *     summary: Get Published E-Paper Editions (POST Filter Body Request)
 *     tags:
 *       - 04 - Special Content
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: E-Paper editions list
 * 
 * /api/v1/epaper/details:
 *   post:
 *     summary: Get E-Paper Edition Details by ID Body
 *     tags:
 *       - 04 - Special Content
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
 *         description: E-paper details
 * 
 * /api/v1/epaper/latest:
 *   post:
 *     summary: Get Latest E-Paper Edition Body
 *     tags:
 *       - 04 - Special Content
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               state: { type: string }
 *               district: { type: string }
 *     responses:
 *       200:
 *         description: Latest E-paper details
 */
