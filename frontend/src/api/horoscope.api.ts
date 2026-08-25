import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import { ApiResponse, HoroscopeItem } from '../types';

export const horoscopeApi = {
  getHoroscope: async (date?: string): Promise<ApiResponse<HoroscopeItem[]>> => {
    const response = await apiClient.post<ApiResponse<HoroscopeItem[]>>(
      `${API_ENDPOINTS.HOROSCOPE}/list`,
      date ? { date } : {},
    );
    return response.data;
  },

  getHoroscopeBySign: async (sign: string, date?: string): Promise<ApiResponse<HoroscopeItem>> => {
    const response = await apiClient.post<ApiResponse<HoroscopeItem>>(
      `${API_ENDPOINTS.HOROSCOPE}/by-sign`,
      { sign, date },
    );
    return response.data;
  },
};
