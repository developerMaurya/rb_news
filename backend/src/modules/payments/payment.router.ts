import { Router } from 'express';
import {
  getPaymentPlans,
  createPaymentOrder,
  verifyPayment,
  getUserSubscriptions,
  bookPaidAdvertisement,
} from './payment.controller';
import { authenticate } from '../../middleware/auth.middleware';

export const paymentRouter = Router();

/**
 * @openapi
 * /api/v1/payments/plans:
 *   post:
 *     summary: Get Payment & Subscription Plans
 *     tags:
 *       - Payments
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               purpose: { type: string, example: "EPAPER_SUBSCRIPTION" }
 */
paymentRouter.post('/plans', getPaymentPlans);

/**
 * @openapi
 * /api/v1/payments/create-order:
 *   post:
 *     summary: Create Razorpay / Payment Order
 *     tags:
 *       - Payments
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [planId]
 *             properties:
 *               planId: { type: string, example: "epaper_monthly" }
 *               amount: { type: number, example: 99 }
 *               purpose: { type: string, example: "EPAPER_SUBSCRIPTION" }
 */
paymentRouter.post('/create-order', authenticate, createPaymentOrder);

/**
 * @openapi
 * /api/v1/payments/verify:
 *   post:
 *     summary: Verify Razorpay Payment Signature & Activate Subscription
 *     tags:
 *       - Payments
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [orderId, razorpay_payment_id]
 *             properties:
 *               orderId: { type: string, example: "ORD_1787368000" }
 *               razorpay_order_id: { type: string }
 *               razorpay_payment_id: { type: string }
 *               razorpay_signature: { type: string }
 *               planId: { type: string, example: "epaper_monthly" }
 */
paymentRouter.post('/verify', authenticate, verifyPayment);

/**
 * @openapi
 * /api/v1/payments/my-subscriptions:
 *   post:
 *     summary: Get Active User Subscriptions
 *     tags:
 *       - Payments
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status: { type: string, example: "active" }
 */
paymentRouter.post('/my-subscriptions', authenticate, getUserSubscriptions);

/**
 * @openapi
 * /api/v1/payments/ad-booking:
 *   post:
 *     summary: Book Paid Advertisement Slot
 *     tags:
 *       - Payments
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [bannerUrl]
 *             properties:
 *               bannerUrl: { type: string, example: "https://images.unsplash.com/photo-..." }
 *               placement: { type: string, example: "homepage_header" }
 *               durationDays: { type: number, example: 30 }
 *               targetUrl: { type: string, example: "https://example.com" }
 */
paymentRouter.post('/ad-booking', authenticate, bookPaidAdvertisement);
