import { apiClient } from './client';
import { ApiResponse, QueryParams } from '../types';

export interface SupportMessageItem {
  _id?: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  message: string;
  attachmentUrl?: string;
  createdAt: string;
}

export interface SupportTicketItem {
  id?: string;
  _id?: string;
  subject: string;
  category?: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  recipientRole: string;
  messages: SupportMessageItem[];
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  createdAt?: string;
  updatedAt?: string;
}

export const supportTicketApi = {
  createTicket: async (data: {
    subject: string;
    message: string;
    recipientRole?: string;
    attachmentUrl?: string;
    category?: string;
    priority?: string;
  }): Promise<ApiResponse<SupportTicketItem>> => {
    const response = await apiClient.post<ApiResponse<SupportTicketItem>>('/support/create', data);
    return response.data;
  },

  getTickets: async (params?: QueryParams & { status?: string; recipientRole?: string; search?: string }): Promise<ApiResponse<SupportTicketItem[]>> => {
    const response = await apiClient.post<ApiResponse<SupportTicketItem[]>>('/support/list', params || {});
    return response.data;
  },

  replyTicket: async (data: {
    ticketId: string;
    message: string;
    attachmentUrl?: string;
    status?: string;
  }): Promise<ApiResponse<SupportTicketItem>> => {
    const response = await apiClient.post<ApiResponse<SupportTicketItem>>('/support/reply', data);
    return response.data;
  },

  updateStatus: async (data: { ticketId: string; status: string }): Promise<ApiResponse<SupportTicketItem>> => {
    const response = await apiClient.post<ApiResponse<SupportTicketItem>>('/support/status', data);
    return response.data;
  },
};
