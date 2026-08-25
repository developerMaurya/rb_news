import { apiClient } from './client';
import { API_ENDPOINTS } from './config';
import { ApiResponse, WeatherData } from '../types';

export const weatherApi = {
  getWeather: async (district: string = 'lucknow'): Promise<ApiResponse<WeatherData>> => {
    const response = await apiClient.post<ApiResponse<WeatherData>>(
      `${API_ENDPOINTS.WEATHER}/district`,
      { district },
    );
    return response.data;
  },

  getWeatherByLocation: async (lat: number, lon: number): Promise<ApiResponse<WeatherData>> => {
    const response = await apiClient.post<ApiResponse<WeatherData>>(
      `${API_ENDPOINTS.WEATHER}/location`,
      { lat, lon },
    );
    return response.data;
  },
};
