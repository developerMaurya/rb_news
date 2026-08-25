export interface AdPlacement {
  id: string;
  _id?: string;
  name: string;
  code: string; // e.g. 'HOME_HEADER_TOP', 'ARTICLE_INLINE'
  description?: string;
  width?: number;
  height?: number;
}

export interface AdItem {
  id: string;
  _id?: string;
  title: string;
  placementCode?: string;
  placement?: string | AdPlacement;
  type?: 'IMAGE' | 'HTML' | 'SCRIPT' | 'GOOGLE_ADSENSE' | string;
  imageUrl?: string;
  targetUrl?: string;
  htmlCode?: string;
  htmlContent?: string;
  scriptTag?: string;
  scriptContent?: string;
  startDate?: string;
  endDate?: string;
  isActive: boolean;
  impressions?: number;
  clicks?: number;
  createdAt?: string;
}
