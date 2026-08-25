/**
 * @openapi
 * /api/v1/news:
 *   post:
 *     summary: Get News Articles List (POST)
 *     tags:
 *       - 02 - News & Editorial
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Paginated news articles list
 * 
 * /api/v1/news/create:
 *   post:
 *     summary: Create New News Draft Article
 *     tags:
 *       - 02 - News & Editorial
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, category]
 *             properties:
 *               title: { type: string, example: "उत्तर प्रदेश में नई औद्योगिक नीति की घोषणा" }
 *               titleHindi: { type: string }
 *               shortDescription: { type: string, example: "कैबिनेट बैठक में राज्य के विकास के लिए 10 अहम फैसलों पर मुहर लगी।" }
 *               content: { type: string, example: "<p>विस्तृत समाचार सामग्री यहाँ आएगी...</p>" }
 *               category: { type: string, example: "6a844b493e79f33f5a382601" }
 *               tags: { type: array, items: { type: string } }
 *               state: { type: string }
 *               district: { type: string }
 *     responses:
 *       201:
 *         description: Draft news created
 * 
 * /api/v1/news/list:
 *   post:
 *     summary: Get News Articles List (POST Filter Body Request)
 *     tags:
 *       - 02 - News & Editorial
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Paginated news list
 * 
 * /api/v1/news/query:
 *   post:
 *     summary: Query News Articles (POST Filter Body Request)
 *     tags:
 *       - 02 - News & Editorial
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Paginated news list
 * 
 * /api/v1/news/slug:
 *   post:
 *     summary: Get Single News Article by Slug Body (POST)
 *     tags:
 *       - 02 - News & Editorial
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [slug]
 *             properties:
 *               slug: { type: string, example: "uttar-pradesh-new-industrial-policy" }
 *     responses:
 *       200:
 *         description: News article details
 * 
 * /api/v1/news/details:
 *   post:
 *     summary: Get News Article Details by ID in Body (POST)
 *     tags:
 *       - 02 - News & Editorial
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [id]
 *             properties:
 *               id: { type: string, example: "6a844b493e79f33f5a382608" }
 *     responses:
 *       200:
 *         description: News article details
 * 
 * /api/v1/news/by-id:
 *   post:
 *     summary: Get Single News Article by ID (POST Body)
 *     tags:
 *       - 02 - News & Editorial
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
 *         description: Article details
 * 
 * /api/v1/news/update:
 *   post:
 *     summary: Update News Article Content
 *     tags:
 *       - 02 - News & Editorial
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
 *               content: { type: string }
 *     responses:
 *       200:
 *         description: News article updated
 * 
 * /api/v1/news/delete:
 *   post:
 *     summary: Delete News Article
 *     tags:
 *       - 02 - News & Editorial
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
 *         description: Article deleted
 * 
 * /api/v1/news/workflow/submit:
 *   post:
 *     summary: Submit News for Review
 *     tags:
 *       - 02 - News & Editorial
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
 *         description: Submitted for review
 * 
 * /api/v1/news/workflow/review:
 *   post:
 *     summary: Move News to Reviewing State
 *     tags:
 *       - 02 - News & Editorial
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
 *               editorNotes: { type: string }
 *     responses:
 *       200:
 *         description: In review state
 * 
 * /api/v1/news/workflow/approve:
 *   post:
 *     summary: Approve News Article
 *     tags:
 *       - 02 - News & Editorial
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
 *         description: Approved state
 * 
 * /api/v1/news/workflow/reject:
 *   post:
 *     summary: Reject News Article
 *     tags:
 *       - 02 - News & Editorial
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [id, reason]
 *             properties:
 *               id: { type: string }
 *               reason: { type: string }
 *     responses:
 *       200:
 *         description: Rejected state
 * 
 * /api/v1/news/workflow/publish:
 *   post:
 *     summary: Publish News Article
 *     tags:
 *       - 02 - News & Editorial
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
 *         description: Published state
 * 
 * /api/v1/news/workflow/unpublish:
 *   post:
 *     summary: Unpublish News Article
 *     tags:
 *       - 02 - News & Editorial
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
 *         description: Unpublished state
 * 
 * /api/v1/news/workflow/archive:
 *   post:
 *     summary: Archive News Article
 *     tags:
 *       - 02 - News & Editorial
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
 *         description: Archived state
 * 
 * /api/v1/news/revisions:
 *   post:
 *     summary: Get Article Revision Audit Logs History (POST Body Request)
 *     tags:
 *       - 02 - News & Editorial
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
 *         description: Revision history
 * 
 * /api/v1/news/views:
 *   post:
 *     summary: Increment Article Views Count
 *     tags:
 *       - 02 - News & Editorial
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
 *         description: Views incremented
 */
