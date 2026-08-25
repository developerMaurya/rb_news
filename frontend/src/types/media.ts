export enum MediaType {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  DOCUMENT = 'DOCUMENT',
}

export enum MediaStatus {
  PENDING = 'PENDING',
  UPLOADING = 'UPLOADING',
  PROCESSING = 'PROCESSING',
  READY = 'READY',
  FAILED = 'FAILED',
  DELETED = 'DELETED',
}

export interface MediaItem {
  id: string;
  _id?: string;
  type: MediaType;
  originalFileName: string;
  deliveryUrl?: string;
  thumbnailUrl?: string;
  url?: string;
  altText?: string;
  caption?: string;
  credit?: string;
  status: MediaStatus;
  width?: number;
  height?: number;
  duration?: number;
  uploadedBy?: any;
  createdAt?: string;
}

export interface DirectUploadResponse {
  mediaId: string;
  assetId: string;
  uploadUrl: string;
  expiresAt?: string;
}

export interface GalleryItem {
  id: string;
  _id?: string;
  title: string;
  slug: string;
  description?: string;
  coverImage?: MediaItem | string | any;
  coverMedia?: MediaItem | string | any;
  images: Array<{
    media: MediaItem | string;
    caption?: string;
    altText?: string;
  }>;
  status: string;
  publishedAt?: string;
}

export interface VideoItem {
  id: string;
  _id?: string;
  title: string;
  slug: string;
  description?: string;
  videoUrl?: string;
  youtubeId?: string;
  thumbnail?: MediaItem | string | any;
  media?: MediaItem | string | any;
  duration?: number;
  status: string;
  publishedAt?: string;
}
