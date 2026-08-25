/**
 * @openapi
 * /api/v1/home:
 *   post:
 *     summary: Get Homepage Aggregated News Feed (POST Body Filter Request)
 *     tags:
 *       - 01 - Discovery & Public Feeds
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               category: { type: string, description: "Category ID or slug filter (e.g. rajneeti)" }
 *               categoryId: { type: string, description: "Category ID" }
 *               categorySlug: { type: string, description: "Category slug" }
 *               state: { type: string, description: "State ID, code, or slug filter (e.g. uttar-pradesh, UP)" }
 *               stateId: { type: string, description: "State ID" }
 *               district: { type: string, description: "District ID, name, or slug filter (e.g. lucknow)" }
 *               districtId: { type: string, description: "District ID" }
 *               search: { type: string, description: "Full-text search keyword query" }
 *               searchKeyword: { type: string, description: "Full-text search keyword query" }
 *               startDate: { type: string, format: date, description: "Publish start date filter (YYYY-MM-DD)" }
 *               endDate: { type: string, format: date, description: "Publish end date filter (YYYY-MM-DD)" }
 *               page: { type: integer, default: 1, description: "Pagination page number" }
 *               limit: { type: integer, default: 10, description: "Items per page count" }
 *           example:
 *             category: "rajneeti"
 *             state: "uttar-pradesh"
 *             district: "lucknow"
 *             search: "बजट"
 *             page: 1
 *             limit: 10
 *     responses:
 *       200:
 *         description: Homepage feed retrieved successfully
 * 
 * /api/v1/feed/latest:
 *   post:
 *     summary: Get Latest News Feed (POST Body Request)
 *     tags:
 *       - 01 - Discovery & Public Feeds
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Latest news feed retrieved
 * 
 * /api/v1/feed/featured:
 *   post:
 *     summary: Get Featured Top News Articles (POST Body Request)
 *     tags:
 *       - 01 - Discovery & Public Feeds
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Featured news articles
 * 
 * /api/v1/feed/breaking:
 *   post:
 *     summary: Get Active Breaking News Alert Ticker (POST Body Request)
 *     tags:
 *       - 01 - Discovery & Public Feeds
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               limit: { type: integer, default: 5 }
 *     responses:
 *       200:
 *         description: Breaking news items list
 * 
 * /api/v1/feed/category:
 *   post:
 *     summary: Get Category Feed News (POST Body Request)
 *     tags:
 *       - 01 - Discovery & Public Feeds
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [slug]
 *             properties:
 *               slug: { type: string, example: "rajneeti" }
 *               page: { type: integer, default: 1 }
 *               limit: { type: integer, default: 10 }
 *     responses:
 *       200:
 *         description: Category news feed
 * 
 * /api/v1/feed/state:
 *   post:
 *     summary: Get State Feed News (POST Body Request)
 *     tags:
 *       - 01 - Discovery & Public Feeds
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [slug]
 *             properties:
 *               slug: { type: string, example: "uttar-pradesh" }
 *               page: { type: integer, default: 1 }
 *               limit: { type: integer, default: 10 }
 *     responses:
 *       200:
 *         description: State news feed
 * 
 * /api/v1/feed/district:
 *   post:
 *     summary: Get District Feed News (POST Body Request)
 *     tags:
 *       - 01 - Discovery & Public Feeds
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [slug]
 *             properties:
 *               slug: { type: string, example: "lucknow" }
 *               page: { type: integer, default: 1 }
 *               limit: { type: integer, default: 10 }
 *     responses:
 *       200:
 *         description: District news feed
 * 
 * /api/v1/feed/related:
 *   post:
 *     summary: Get Related News Articles (POST Body Request)
 *     tags:
 *       - 01 - Discovery & Public Feeds
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [id]
 *             properties:
 *               id: { type: string, description: "Base article ID" }
 *               newsId: { type: string, description: "Base article ID" }
 *               category: { type: string }
 *               limit: { type: integer, default: 5 }
 *           example:
 *             id: "6a844b493e79f33f5a382608"
 *             limit: 5
 *     responses:
 *       200:
 *         description: Related news list
 * 
 * /api/v1/search:
 *   post:
 *     summary: Full Text Search News Content (POST Body Request)
 *     tags:
 *       - 01 - Discovery & Public Feeds
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Search results
 * 
 * /api/v1/search/suggestions:
 *   post:
 *     summary: Get Autocomplete Search Keyword Suggestions (POST Body Request)
 *     tags:
 *       - 01 - Discovery & Public Feeds
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               q: { type: string, example: "उत्तर" }
 *               search: { type: string, example: "उत्तर" }
 *     responses:
 *       200:
 *         description: Autocomplete keyword suggestions
 * 
 * /api/v1/trending/news:
 *   post:
 *     summary: Get Top Trending News Articles (POST Body Request)
 *     tags:
 *       - 01 - Discovery & Public Feeds
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Trending articles
 * 
 * /api/v1/trending/searches:
 *   post:
 *     summary: Get Top Trending Search Keywords (POST Body Request)
 *     tags:
 *       - 01 - Discovery & Public Feeds
 *     responses:
 *       200:
 *         description: Trending search terms
 * 
 * /api/v1/seo/metadata:
 *   post:
 *     summary: Get SEO Metadata & JSON-LD Schema (POST Body Request)
 *     tags:
 *       - 01 - Discovery & Public Feeds
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [type, identifier]
 *             properties:
 *               type: { type: string, example: "news" }
 *               identifier: { type: string, example: "uttar-pradesh-news" }
 *     responses:
 *       200:
 *         description: SEO metadata and schema
 * 
 * /sitemap.xml:
 *   post:
 *     summary: Get XML Sitemap Index
 *     tags:
 *       - 01 - Discovery & Public Feeds
 *     responses:
 *       200:
 *         description: XML sitemap content
 * 
 * /robots.txt:
 *   post:
 *     summary: Get Robots.txt Content
 *     tags:
 *       - 01 - Discovery & Public Feeds
 *     responses:
 *       200:
 *         description: Robots.txt text
 */
