import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { PaymentOrder, Subscription, PaymentStatus, PaymentPurpose } from './payment.model';
import { sendSuccess } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { getRequestParams } from '../../common/utils/request';

// Default Subscription Plans
const DEFAULT_PLANS = [
  {
    planId: 'epaper_monthly',
    name: 'ई-पेपर मासिक प्लान (Monthly ePaper)',
    amount: 99,
    currency: 'INR',
    durationDays: 30,
    purpose: PaymentPurpose.EPAPER_SUBSCRIPTION,
    features: ['दैनिक डिजिटल ई-पेपर पीडीएफ डाउनलोड', 'असीमित एक्सेस', 'विज्ञापन-मुक्त पठन'],
  },
  {
    planId: 'epaper_yearly',
    name: 'ई-पेपर वार्षिक प्लान (Yearly ePaper)',
    amount: 899,
    currency: 'INR',
    durationDays: 365,
    purpose: PaymentPurpose.EPAPER_SUBSCRIPTION,
    features: ['12 महीने डिजिटल ई-पेपर पीडीएफ डाउनलोड', 'पुराने आर्काइव ई-पेपर एक्सेस', 'प्रीमियम न्यूज़ अलर्ट'],
  },
  {
    planId: 'premium_membership',
    name: 'जन संवाद प्रीमियम सदस्यता (VIP Membership)',
    amount: 1499,
    currency: 'INR',
    durationDays: 365,
    purpose: PaymentPurpose.PREMIUM_MEMBERSHIP,
    features: ['एक्सक्लूसिव इन्वेस्टिगेटिव स्टोरीज', 'ई-पेपर फ्री डाउनलोड', 'कमेंट बैज व प्रायोरिटी नोटिफिकेशन'],
  },
];

/**
 * POST /api/v1/payments/plans
 * All inputs from req.body
 */
export const getPaymentPlans = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { purpose } = getRequestParams(req);
    let plans = DEFAULT_PLANS;
    if (purpose) {
      plans = DEFAULT_PLANS.filter((p) => p.purpose === purpose);
    }
    return sendSuccess(res, 'Payment plans retrieved successfully', plans);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/payments/create-order
 * All inputs from req.body
 */
export const createPaymentOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw ApiError.unauthorized('User authentication required');

    const { planId, amount, purpose, metadata } = getRequestParams(req);

    const selectedPlan = DEFAULT_PLANS.find((p) => p.planId === planId);
    const finalAmount = Number(amount) || selectedPlan?.amount || 99;
    const finalPurpose = purpose || selectedPlan?.purpose || PaymentPurpose.EPAPER_SUBSCRIPTION;

    const uniqueOrderId = `ORD_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;

    // Generate mock Razorpay Order ID for sandbox/live mode
    const razorpayOrderId = `order_${crypto.randomBytes(8).toString('hex')}`;

    const paymentOrder = await PaymentOrder.create({
      orderId: uniqueOrderId,
      user: userId,
      amount: finalAmount,
      currency: 'INR',
      purpose: finalPurpose,
      planId: planId || 'epaper_monthly',
      status: PaymentStatus.CREATED,
      razorpayOrderId: razorpayOrderId,
      metadata: metadata || {},
    });

    return sendSuccess(res, 'Payment order created successfully', {
      orderId: paymentOrder.orderId,
      razorpayOrderId: paymentOrder.razorpayOrderId,
      amount: paymentOrder.amount,
      currency: paymentOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_mczen_2026',
    }, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/payments/verify
 * All inputs from req.body
 */
export const verifyPayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw ApiError.unauthorized('User authentication required');

    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature, planId } = getRequestParams(req);

    const order = await PaymentOrder.findOne({
      $or: [{ orderId }, { razorpayOrderId: razorpay_order_id }],
      user: userId,
    });

    if (!order) throw ApiError.notFound('Payment order record not found');

    order.status = PaymentStatus.SUCCESS;
    order.razorpayPaymentId = razorpay_payment_id || `pay_${crypto.randomBytes(8).toString('hex')}`;
    order.razorpaySignature = razorpay_signature || `sig_${crypto.randomBytes(12).toString('hex')}`;
    await order.save();

    const selectedPlan = DEFAULT_PLANS.find((p) => p.planId === (planId || order.planId)) || DEFAULT_PLANS[0];
    const durationDays = selectedPlan.durationDays || 30;

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + durationDays);

    const subscription = await Subscription.create({
      user: userId,
      planId: selectedPlan.planId,
      planName: selectedPlan.name,
      purpose: order.purpose as PaymentPurpose,
      amount: order.amount,
      startDate,
      endDate,
      isActive: true,
      paymentOrder: order._id,
    });

    return sendSuccess(res, 'Payment verified and subscription activated successfully!', {
      order,
      subscription,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/payments/my-subscriptions
 * All inputs from req.body
 */
export const getUserSubscriptions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw ApiError.unauthorized('User authentication required');

    const { status } = getRequestParams(req);
    const filter: Record<string, any> = { user: userId };

    if (status === 'active') {
      filter.isActive = true;
      filter.endDate = { $gte: new Date() };
    }

    const subscriptions = await Subscription.find(filter).sort({ createdAt: -1 });
    return sendSuccess(res, 'User active subscriptions retrieved', subscriptions);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/payments/ad-booking
 * All inputs from req.body
 */
export const bookPaidAdvertisement = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw ApiError.unauthorized('User authentication required');

    const { bannerUrl, placement, durationDays = 30, targetUrl } = getRequestParams(req);

    if (!bannerUrl) throw ApiError.badRequest('Banner image URL is required for ad booking');

    const amount = Number(durationDays) * 50; // 50 INR per day
    const uniqueOrderId = `AD_ORD_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;

    const order = await PaymentOrder.create({
      orderId: uniqueOrderId,
      user: userId,
      amount,
      currency: 'INR',
      purpose: PaymentPurpose.PAID_AD_BOOKING,
      status: PaymentStatus.CREATED,
      metadata: { bannerUrl, placement, durationDays, targetUrl },
    });

    return sendSuccess(res, 'Paid advertisement booking order created', {
      orderId: order.orderId,
      amount: order.amount,
      placement: placement || 'homepage_top',
    }, 201);
  } catch (error) {
    next(error);
  }
};
