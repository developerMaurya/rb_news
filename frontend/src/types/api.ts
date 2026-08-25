export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
  pagination?: PaginationMeta;
  errorCode?: string;
  errors?: any[];
}

export interface QueryParams {
  page?: number;
  limit?: number;
  search?: string;
  searchKeyword?: string;
  q?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  status?: string;
  category?: string;
  state?: string;
  district?: string;
  tehsil?: string;
  author?: string;
  [key: string]: any;
}
