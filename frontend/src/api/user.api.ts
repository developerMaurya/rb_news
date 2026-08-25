import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import { ApiResponse, User } from '../types';

export interface UpdateProfilePayload {
  firstName?: string;
  lastName?: string;
  displayName?: string;
  avatar?: string;
  bio?: string;
  phone?: string;
  phoneNumber?: string;
  email?: string;
}

export const userApi = {
  updateProfile: async (payload: UpdateProfilePayload): Promise<ApiResponse<User>> => {
    const response = await apiClient.post<ApiResponse<User>>(
      `${API_ENDPOINTS.USERS}/me`,
      payload,
    );
    return response.data;
  },
};
