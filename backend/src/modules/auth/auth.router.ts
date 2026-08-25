import { Router } from 'express';
import * as authController from './auth.controller';
import { validateRequest } from '../../middleware/validation.middleware';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  changePasswordSchema,
} from './auth.schema';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();

/**
 * @openapi
 * /api/v1/auth/register:
 *   post:
 *     summary: Register New Account
 *     tags:
 *       - 09 - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password, firstName, lastName, username]
 *             properties:
 *               email: { type: string, example: "user@example.com" }
 *               password: { type: string, example: "Password@123" }
 *               firstName: { type: string, example: "John" }
 *               lastName: { type: string, example: "Doe" }
 *               username: { type: string, example: "johndoe" }
 *               phone: { type: string, example: "9876543210" }
 *           example:
 *             email: "newuser@jansamvad.com"
 *             password: "Password@1234"
 *             firstName: "Rahul"
 *             lastName: "Sharma"
 *             username: "rahulsharma"
 *             phone: "9876543210"
 *     responses:
 *       201:
 *         description: Account created successfully
 */
router.post('/register', validateRequest(registerSchema), authController.register);

/**
 * @openapi
 * /api/v1/auth/login:
 *   post:
 *     summary: Login to Obtain JWT Tokens
 *     tags:
 *       - 09 - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, example: "superadmin@jansamvad.com" }
 *               password: { type: string, example: "Admin@123456" }
 *           example:
 *             email: "superadmin@jansamvad.com"
 *             password: "Admin@123456"
 *     responses:
 *       200:
 *         description: Login successful with JWT Access and Refresh Tokens
 */
router.post('/login', validateRequest(loginSchema), authController.login);

/**
 * @openapi
 * /api/v1/auth/refresh:
 *   post:
 *     summary: Refresh Access Token
 *     tags:
 *       - 09 - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken: { type: string }
 *           example:
 *             refreshToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *     responses:
 *       200:
 *         description: Tokens refreshed successfully
 */
router.post('/refresh', validateRequest(refreshTokenSchema), authController.refreshToken);
router.post('/refresh-token', validateRequest(refreshTokenSchema), authController.refreshToken);

/**
 * @openapi
 * /api/v1/auth/logout:
 *   post:
 *     summary: Logout Current Session
 *     tags:
 *       - 09 - Authentication
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Session logged out successfully
 */
router.post('/logout', authenticate, authController.logout);

/**
 * @openapi
 * /api/v1/auth/logout-all:
 *   post:
 *     summary: Revoke All Active User Sessions
 *     tags:
 *       - 09 - Authentication
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: All sessions logged out
 */
router.post('/logout-all', authenticate, authController.logoutAll);

/**
 * @openapi
 * /api/v1/auth/me:
 *   get:
 *     summary: Get Profile of Authenticated User
 *     tags:
 *       - 09 - Authentication
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: User profile details
 */
router.get('/me', authenticate, authController.getMe);
router.post('/me', authenticate, authController.getMe);

/**
 * @openapi
 * /api/v1/auth/change-password:
 *   post:
 *     summary: Change User Password
 *     tags:
 *       - 09 - Authentication
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword]
 *             properties:
 *               currentPassword: { type: string }
 *               newPassword: { type: string }
 *           example:
 *             currentPassword: "Admin@123456"
 *             newPassword: "NewSecurePassword@2026"
 *     responses:
 *       200:
 *         description: Password changed successfully
 */
router.post('/change-password', authenticate, validateRequest(changePasswordSchema), authController.changePassword);

export const authRouter = router;
