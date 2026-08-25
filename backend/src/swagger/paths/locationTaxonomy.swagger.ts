/**
 * @openapi
 * /api/v1/categories:
 *   get:
 *     summary: Get All Categories List (GET Request)
 *     tags:
 *       - 06 - Locations & Taxonomies
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search keyword filter for category name or slug
 *       - in: query
 *         name: activeOnly
 *         schema:
 *           type: boolean
 *         description: Filter active categories only (default true)
 *     responses:
 *       200:
 *         description: Categories list retrieved successfully
 *   post:
 *     summary: Get All Categories List (POST Request)
 *     tags:
 *       - 06 - Locations & Taxonomies
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Categories list
 * 
 * /api/v1/categories/create:
 *   post:
 *     summary: Create New News Category (Admin/Content Manager)
 *     tags:
 *       - 06 - Locations & Taxonomies
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string, example: "राजनीति" }
 *               nameHindi: { type: string, example: "राजनीति" }
 *               order: { type: integer, default: 0 }
 *     responses:
 *       201:
 *         description: Category created
 * 
 * /api/v1/categories/list:
 *   get:
 *     summary: Get All Categories List (GET Request)
 *     tags:
 *       - 06 - Locations & Taxonomies
 *     responses:
 *       200:
 *         description: Categories list
 *   post:
 *     summary: Get All Categories List (POST Request)
 *     tags:
 *       - 06 - Locations & Taxonomies
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Categories list
 * 
 * /api/v1/categories/details:
 *   get:
 *     summary: Get Category Details by ID (GET Request)
 *     tags:
 *       - 06 - Locations & Taxonomies
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Category details
 *   post:
 *     summary: Get Category Details by ID (POST Request)
 *     tags:
 *       - 06 - Locations & Taxonomies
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
 *         description: Category details
 * 
 * /api/v1/categories/slug:
 *   get:
 *     summary: Get Category Details by Slug (GET Request)
 *     tags:
 *       - 06 - Locations & Taxonomies
 *     parameters:
 *       - in: query
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Category details by slug
 *   post:
 *     summary: Get Category Details by Slug (POST Request)
 *     tags:
 *       - 06 - Locations & Taxonomies
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [slug]
 *             properties:
 *               slug: { type: string, example: "rajneeti" }
 *     responses:
 *       200:
 *         description: Category details by slug
 * 
 * /api/v1/categories/update:
 *   post:
 *     summary: Update Existing Category (Admin/Content Manager)
 *     tags:
 *       - 06 - Locations & Taxonomies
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
 *               nameHindi: { type: string }
 *               order: { type: integer }
 *     responses:
 *       200:
 *         description: Category updated
 * 
 * /api/v1/categories/status:
 *   post:
 *     summary: Update Category Active Status
 *     tags:
 *       - 06 - Locations & Taxonomies
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [id, isActive]
 *             properties:
 *               id: { type: string }
 *               isActive: { type: boolean }
 *     responses:
 *       200:
 *         description: Category status updated
 * 
 * /api/v1/categories/delete:
 *   post:
 *     summary: Delete Category Entry
 *     tags:
 *       - 06 - Locations & Taxonomies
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
 *         description: Category deleted
 * 
 * /api/v1/tags:
 *   get:
 *     summary: Get All Topic Tags List (GET Request)
 *     tags:
 *       - 06 - Locations & Taxonomies
 *     responses:
 *       200:
 *         description: Tags list
 *   post:
 *     summary: Get All Topic Tags List (POST Request)
 *     tags:
 *       - 06 - Locations & Taxonomies
 *     responses:
 *       200:
 *         description: Tags list
 * 
 * /api/v1/states:
 *   get:
 *     summary: Get All States List (GET Request)
 *     tags:
 *       - 06 - Locations & Taxonomies
 *     responses:
 *       200:
 *         description: States list
 *   post:
 *     summary: Get All States List (POST Request)
 *     tags:
 *       - 06 - Locations & Taxonomies
 *     responses:
 *       200:
 *         description: States list
 * 
 * /api/v1/districts:
 *   get:
 *     summary: Get All Districts List (GET Request)
 *     tags:
 *       - 06 - Locations & Taxonomies
 *     responses:
 *       200:
 *         description: Districts list
 *   post:
 *     summary: Get All Districts List (POST Request)
 *     tags:
 *       - 06 - Locations & Taxonomies
 *     responses:
 *       200:
 *         description: Districts list
 * 
 * /api/v1/tehsils:
 *   get:
 *     summary: Get All Tehsils List (GET Request)
 *     tags:
 *       - 06 - Locations & Taxonomies
 *     responses:
 *       200:
 *         description: Tehsils list
 *   post:
 *     summary: Get All Tehsils List (POST Request)
 *     tags:
 *       - 06 - Locations & Taxonomies
 *     responses:
 *       200:
 *         description: Tehsils list
 */
