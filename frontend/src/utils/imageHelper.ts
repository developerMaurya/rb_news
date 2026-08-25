import { API_BASE_URL } from '../api/config';
import { NewsItem } from '../types';

const getApiBaseHost = (): string => {
  try {
    const url = new URL(API_BASE_URL);
    return url.origin;
  } catch (e) {
    const apiPort = import.meta.env.VITE_API_PORT;
    if (typeof window !== 'undefined' && window.location) {
      const currentHost = window.location.hostname;
      if (currentHost && currentHost !== 'localhost' && currentHost !== '127.0.0.1') {
        return `http://${currentHost}:${apiPort}`;
      }
    }
    return `http://localhost:${apiPort}`;
  }
};

const API_BASE = getApiBaseHost();

// High-resolution curated news photography fallbacks
export const CURATED_NEWS_FALLBACKS = [
  'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1495020689067-958852a7765e?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1526470608268-f674ce90ebd4?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1508921912186-1d1a45ebb3c1?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80',
];

const formatUrl = (url?: string | null): string | null => {
  if (!url || typeof url !== 'string' || url.trim() === '') return null;
  const cleanUrl = url.trim();

  // Filter out Mongo 24-hex ObjectIDs passed as raw strings
  if (/^[a-fA-F0-9]{24}$/.test(cleanUrl)) {
    return null;
  }

  if (cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://') || cleanUrl.startsWith('data:')) {
    return cleanUrl;
  }
  if (cleanUrl.startsWith('/')) {
    return `${API_BASE}${cleanUrl}`;
  }
  return `${API_BASE}/${cleanUrl}`;
};

export const getNewsImageUrl = (news?: Partial<NewsItem> | null, seedIndex = 0): string => {
  if (!news) {
    return CURATED_NEWS_FALLBACKS[seedIndex % CURATED_NEWS_FALLBACKS.length];
  }

  const candidateUrls = [
    news.imageUrl,
    news.image,
    news.featuredImageUrl,
    news.featuredImage && typeof news.featuredImage === 'object' ? news.featuredImage.deliveryUrl : null,
    news.featuredImage && typeof news.featuredImage === 'object' ? news.featuredImage.url : null,
    news.featuredImage && typeof news.featuredImage === 'object' ? news.featuredImage.path : null,
    news.featuredImage && typeof news.featuredImage === 'string' ? news.featuredImage : null,
    (news as any)?.media?.deliveryUrl,
    (news as any)?.media?.url,
    (news as any)?.thumbnailUrl,
    (news as any)?.thumbnail,
  ];

  for (const candidate of candidateUrls) {
    const formatted = formatUrl(candidate);
    if (formatted) return formatted;
  }

  // Use seedIndex to ensure distinct images across different thumbnail positions
  return CURATED_NEWS_FALLBACKS[seedIndex % CURATED_NEWS_FALLBACKS.length];
};
