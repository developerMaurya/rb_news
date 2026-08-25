/**
 * @openapi
 * /api/v1/users/me:
 *   post:
 *     summary: Update Self Profile Information
 *     tags:
 *       - 07 - User & Role Administration
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName: { type: string }
 *               lastName: { type: string }
 *               phone: { type: string }
 *               bio: { type: string }
 *     responses:
 *       200:
 *         description: Profile updated
 * 
 * /api/v1/users:
 *   post:
 *     summary: Get All Users List (POST Admin)
 *     tags:
 *       - 07 - User & Role Administration
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Users list
 * 
 * /api/v1/users/create:
 *   post:
 *     summary: Create New User / Staff Account
 *     tags:
 *       - 07 - User & Role Administration
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password, firstName, lastName, roleCodes]
 *             properties:
 *               email: { type: string, example: "reporter@jansamvad.com" }
 *               password: { type: string, example: "Reporter@123" }
 *               firstName: { type: string, example: "Vikas" }
 *               lastName: { type: string, example: "Singh" }
 *               roleCodes: { type: array, items: { type: string }, example: ["REPORTER"] }
 *     responses:
 *       201:
 *         description: User created
 * 
 * /api/v1/users/list:
 *   post:
 *     summary: Get All Users List (POST Filter Body Request)
 *     tags:
 *       - 07 - User & Role Administration
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FilterPaginationRequestBody'
 *     responses:
 *       200:
 *         description: Users list
 * 
 * /api/v1/users/details:
 *   post:
 *     summary: Get User Details by ID Body
 *     tags:
 *       - 07 - User & Role Administration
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
 *         description: User details
 * 
 * /api/v1/users/update:
 *   post:
 *     summary: Update User Account
 *     tags:
 *       - 07 - User & Role Administration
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
 *               firstName: { type: string }
 *               lastName: { type: string }
 *     responses:
 *       200:
 *         description: User updated
 * 
 * /api/v1/users/status:
 *   post:
 *     summary: Update User Account Status
 *     tags:
 *       - 07 - User & Role Administration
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
 *               status: { type: string, enum: [ACTIVE, INACTIVE, LOCKED] }
 *     responses:
 *       200:
 *         description: Status updated
 * 
 * /api/v1/users/roles:
 *   post:
 *     summary: Update User Assigned Roles
 *     tags:
 *       - 07 - User & Role Administration
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [id, roleCodes]
 *             properties:
 *               id: { type: string }
 *               roleCodes: { type: array, items: { type: string } }
 *     responses:
 *       200:
 *         description: Roles updated
 * 
 * /api/v1/users/delete:
 *   post:
 *     summary: Delete User Account
 *     tags:
 *       - 07 - User & Role Administration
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
 *         description: User deleted
 * 
 * /api/v1/roles:
 *   post:
 *     summary: Get All System Roles List (POST)
 *     tags:
 *       - 07 - User & Role Administration
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Roles list
 * 
 * /api/v1/roles/create:
 *   post:
 *     summary: Create Custom Role
 *     tags:
 *       - 07 - User & Role Administration
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, permissionCodes]
 *             properties:
 *               name: { type: string, example: "BUREAU_CHIEF" }
 *               description: { type: string, example: "Bureau chief for state capital news" }
 *               permissionCodes: { type: array, items: { type: string } }
 *     responses:
 *       201:
 *         description: Role created
 * 
 * /api/v1/roles/list:
 *   post:
 *     summary: Get All System Roles List (POST Body Request)
 *     tags:
 *       - 07 - User & Role Administration
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Roles list
 * 
 * /api/v1/roles/details:
 *   post:
 *     summary: Get Role Details by ID Body
 *     tags:
 *       - 07 - User & Role Administration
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
 *         description: Role details
 * 
 * /api/v1/roles/update:
 *   post:
 *     summary: Update Role
 *     tags:
 *       - 07 - User & Role Administration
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
 *               description: { type: string }
 *               permissionCodes: { type: array, items: { type: string } }
 *     responses:
 *       200:
 *         description: Role updated
 * 
 * /api/v1/roles/delete:
 *   post:
 *     summary: Delete Role
 *     tags:
 *       - 07 - User & Role Administration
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
 *         description: Role deleted
 * 
 * /api/v1/permissions:
 *   post:
 *     summary: Get All Granular System Permissions Matrix (POST)
 *     tags:
 *       - 07 - User & Role Administration
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Permissions matrix list
 */
