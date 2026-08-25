export enum NewsStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  IN_REVIEW = 'IN_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  PUBLISHED = 'PUBLISHED',
  UNPUBLISHED = 'UNPUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export interface NewsItem {
  id: string;
  _id?: string;
  title: string;
  titleHindi?: string;
  slug: string;
  subject?: string;
  place?: string;
  address?: string;
  youtubeVideoUrl?: string;
  summary?: string;
  shortDescription?: string;
  content: string;
  excerpt?: string;
  featuredImage?: string | any;
  featuredImageUrl?: string;
  coverImage?: string | any;
  image?: string;
  imageUrl?: string;
  categoryId?: string;
  category?: any;
  subCategory?: any;
  tags?: any[];
  state?: any;
  district?: any;
  tehsil?: any;
  location?: {
    state?: { id?: string; name: string; code?: string; hindiName?: string; slug?: string };
    district?: { id?: string; name: string; code?: string; hindiName?: string; slug?: string };
    tehsil?: { id?: string; name: string; hindiName?: string; slug?: string };
  };
  status?: NewsStatus | string;
  isBreaking?: boolean;
  isTrending?: boolean;
  isFeatured?: boolean;
  viewCount?: number;
  viewsCount?: number;
  views?: number;
  shares?: number;
  publishedAt?: string;
  author?: any;
  reporter?: any;
  editor?: any;
  seo?: {
    title?: string;
    description?: string;
    keywords?: string[] | string;
    canonicalUrl?: string;
    ogTitle?: string;
    ogDescription?: string;
    ogImage?: string;
  };
  rejectionReason?: string;
  editorNotes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateNewsPayload {
  title: string;
  titleHindi?: string;
  subject?: string;
  place?: string;
  address?: string;
  youtubeVideoUrl?: string;
  imageUrl?: string;
  subTitle?: string;
  slug?: string;
  summary?: string;
  shortDescription?: string;
  content: string;
  featuredImage?: string;
  category: string;
  subCategory?: string;
  tags?: string[];
  state?: string;
  district?: string;
  tehsil?: string;
  isBreaking?: boolean;
  isTrending?: boolean;
  isFeatured?: boolean;
  status?: string;
}

export type UpdateNewsPayload = Partial<CreateNewsPayload> & { id: string };
