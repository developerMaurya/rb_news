/**
 * @openapi
 * /api/v1/auth/register:
 *   post:
 *     summary: Register New End User Account
 *     tags:
 *       - 10 - Authentication & Health
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password, firstName, lastName]
 *             properties:
 *               email: { type: string, example: "user@example.com" }
 *               password: { type: string, example: "Password@123" }
 *               firstName: { type: string, example: "Rohan" }
 *               lastName: { type: string, example: "Sharma" }
 *               phone: { type: string, example: "+919876543210" }
 *     responses:
 *       201:
 *         description: User registered successfully
 * 
 * /api/v1/auth/login:
 *   post:
 *     summary: Login with Email or Username
 *     tags:
 *       - 10 - Authentication & Health
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [login, password]
 *             properties:
 *               login: { type: string, example: "superadmin@jansamvad.com" }
 *               password: { type: string, example: "Admin@123456" }
 *     responses:
 *       200:
 *         description: Login successful, returns JWT access and refresh tokens
 * 
 * /api/v1/auth/refresh:
 *   post:
 *     summary: Refresh JWT Access Token
 *     tags:
 *       - 10 - Authentication & Health
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken: { type: string }
 *     responses:
 *       200:
 *         description: New access token issued
 * 
 * /api/v1/auth/logout:
 *   post:
 *     summary: User Logout
 *     tags:
 *       - 10 - Authentication & Health
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Logged out successfully
 * 
 * /api/v1/auth/forgot-password:
 *   post:
 *     summary: Request Password Reset Link
 *     tags:
 *       - 10 - Authentication & Health
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email: { type: string, example: "user@example.com" }
 *     responses:
 *       200:
 *         description: Reset instructions sent
 * 
 * /api/v1/auth/reset-password:
 *   post:
 *     summary: Reset Password via Reset Token
 *     tags:
 *       - 10 - Authentication & Health
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, newPassword]
 *             properties:
 *               token: { type: string }
 *               newPassword: { type: string, example: "NewPassword@123" }
 *     responses:
 *       200:
 *         description: Password reset successful
 */
