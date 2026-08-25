export interface BreakingNews {
  id: string;
  _id?: string;
  title: string;
  description?: string;
  imageUrl?: string;
  state?: string;
  district?: string;
  place?: string;
  category?: any;
  theme?: 'red' | 'orange' | 'dark' | 'light' | string;
  linkUrl?: string;
  link?: string;
  news?: any;
  priority?: number;
  isActive: boolean;
  startsAt?: string;
  expiresAt?: string;
  createdAt?: string;
}

export type BreakingNewsItem = BreakingNews;

export interface LiveBlogPost {
  id: string;
  _id?: string;
  liveBlog?: string;
  title?: string;
  content: string;
  media?: any[];
  video?: any;
  author?: any;
  isPinned?: boolean;
  publishedAt: string;
  createdAt?: string;
}

export interface LiveBlog {
  id: string;
  _id?: string;
  title: string;
  slug: string;
  description?: string;
  summary?: string;
  featuredImage?: any;
  coverImage?: any;
  category?: any;
  tags?: any[];
  state?: any;
  district?: any;
  tehsil?: any;
  status: 'DRAFT' | 'LIVE' | 'ENDED' | string;
  isLive?: boolean;
  startedAt?: string;
  endedAt?: string;
  author?: any;
  updates?: LiveBlogPost[];
  seoTitle?: string;
  seoDescription?: string;
  publishedAt?: string;
  createdAt?: string;
}

export interface EPaperPage {
  pageNumber: number;
  imageUrl: string;
  pdfUrl?: string;
  title?: string;
  articles?: Array<{
    headline: string;
    subHeadline?: string;
    content: string;
    author?: string;
    category?: string;
  }>;
}

export interface EPaper {
  id: string;
  _id?: string;
  title: string;
  editionName?: string;
  editionDate: string;
  city?: string;
  pdfUrl?: string;
  imageUrl?: string;
  pages: EPaperPage[];
  status: string;
}
