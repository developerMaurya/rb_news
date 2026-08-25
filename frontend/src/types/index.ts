export * from './roles';
export * from './auth';
export * from './news';
export * from './category';
export * from './media';
export * from './other';
export * from './special';
export * from './ad';
export * from './notification';
export * from './settings';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  errors?: any[];
}

export interface QueryParams {
  page?: number;
  limit?: number;
  search?: string;
  q?: string;
  category?: string;
  state?: string;
  stateSlug?: string;
  district?: string;
  districtSlug?: string;
  tehsil?: string;
  tehsilSlug?: string;
  tag?: string;
  status?: string;
  author?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  [key: string]: any;
}
