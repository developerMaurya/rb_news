/**
 * @openapi
 * /api/v1/jobs:
 *   post:
 *     summary: Get Government & Private Job Alerts (POST)
 *     tags:
 *       - 05 - Regional & Features Content
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Job listings
 * 
 * /api/v1/jobs/create:
 *   post:
 *     summary: Create New Job Alert (Admin/Content Manager)
 *     tags:
 *       - 05 - Regional & Features Content
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, organization]
 *             properties:
 *               title: { type: string, example: "यूपी पुलिस कांस्टेबल भर्ती 2026" }
 *               organization: { type: string, example: "UPPRPB" }
 *               numberOfVacancies: { type: integer, example: 60244 }
 *     responses:
 *       201:
 *         description: Job alert created
 * 
 * /api/v1/jobs/list:
 *   post:
 *     summary: Get Government & Private Job Alerts (POST Filter Body Request)
 *     tags:
 *       - 05 - Regional & Features Content
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Job listings
 * 
 * /api/v1/jobs/details:
 *   post:
 *     summary: Get Job Details by ID Body
 *     tags:
 *       - 05 - Regional & Features Content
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
 *         description: Job details
 * 
 * /api/v1/jobs/slug:
 *   post:
 *     summary: Get Job Details by Slug Body
 *     tags:
 *       - 05 - Regional & Features Content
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
 *         description: Job details
 * 
 * /api/v1/schemes:
 *   post:
 *     summary: Get Government Welfare Schemes (POST)
 *     tags:
 *       - 05 - Regional & Features Content
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Welfare schemes list
 * 
 * /api/v1/schemes/create:
 *   post:
 *     summary: Create Government Welfare Scheme Record
 *     tags:
 *       - 05 - Regional & Features Content
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, department]
 *             properties:
 *               title: { type: string, example: "मुख्यमंत्री युवा स्वरोजगार योजना" }
 *               department: { type: string, example: "सूक्ष्म, लघु एवं मध्यम उद्यम विभाग" }
 *     responses:
 *       201:
 *         description: Scheme created
 * 
 * /api/v1/schemes/list:
 *   post:
 *     summary: Get Government Welfare Schemes (POST Filter Body Request)
 *     tags:
 *       - 05 - Regional & Features Content
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Welfare schemes list
 * 
 * /api/v1/schemes/details:
 *   post:
 *     summary: Get Scheme Details by ID Body
 *     tags:
 *       - 05 - Regional & Features Content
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
 *         description: Scheme details
 * 
 * /api/v1/schemes/slug:
 *   post:
 *     summary: Get Scheme Details by Slug Body
 *     tags:
 *       - 05 - Regional & Features Content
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
 *         description: Scheme details
 * 
 * /api/v1/weather:
 *   post:
 *     summary: Get Regional Weather Forecast Information (POST Body Request)
 *     tags:
 *       - 05 - Regional & Features Content
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               location: { type: string, example: "Lucknow" }
 *               city: { type: string, example: "Lucknow" }
 *               district: { type: string }
 *               districtId: { type: string }
 *     responses:
 *       200:
 *         description: Weather details
 * 
 * /api/v1/horoscope:
 *   post:
 *     summary: Get Daily Rashifal Horoscope Predictions (POST Body Request)
 *     tags:
 *       - 05 - Regional & Features Content
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               sign: { type: string, example: "ARIES" }
 *               zodiacSign: { type: string, example: "ARIES" }
 *               date: { type: string, format: date }
 *     responses:
 *       200:
 *         description: Daily horoscope predictions
 * 
 * /api/v1/horoscope/by-sign:
 *   post:
 *     summary: Get Horoscope Prediction by Sign Body
 *     tags:
 *       - 05 - Regional & Features Content
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [sign]
 *             properties:
 *               sign: { type: string, example: "ARIES" }
 *               date: { type: string }
 *     responses:
 *       200:
 *         description: Daily horoscope by sign
 */
