import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import { ApiResponse } from '../types';

export const paymentApi = {
  getPlans: async (payload?: { purpose?: string }): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.post<ApiResponse<any[]>>(
      API_ENDPOINTS.PAYMENTS.PLANS,
      payload || {},
    );
    return response.data;
  },

  createOrder: async (payload: { planId: string; amount?: number; purpose?: string; metadata?: any }): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      API_ENDPOINTS.PAYMENTS.CREATE_ORDER,
      payload,
    );
    return response.data;
  },

  verifyPayment: async (payload: {
    orderId: string;
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
    planId?: string;
  }): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      API_ENDPOINTS.PAYMENTS.VERIFY,
      payload,
    );
    return response.data;
  },

  getUserSubscriptions: async (payload?: { status?: string }): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.post<ApiResponse<any[]>>(
      API_ENDPOINTS.PAYMENTS.MY_SUBSCRIPTIONS,
      payload || {},
    );
    return response.data;
  },

  bookPaidAd: async (payload: {
    bannerUrl: string;
    placement?: string;
    durationDays?: number;
    targetUrl?: string;
  }): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      API_ENDPOINTS.PAYMENTS.AD_BOOKING,
      payload,
    );
    return response.data;
  },
};
