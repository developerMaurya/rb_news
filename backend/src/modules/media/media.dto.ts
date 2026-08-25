export interface PublicMediaDTO {
  id: string;
  type: string;
  provider: string;
  originalFileName: string;
  contentType: string;
  width?: number;
  height?: number;
  duration?: number;
  status: string;
  variants?: string[];
  deliveryUrl?: string;
  thumbnailUrl?: string;
  altText?: string;
  caption?: string;
  credit?: string;
  uploadedBy?: {
    id: string;
    displayName: string;
  };
  createdAt: Date;
}

export interface AdminMediaDTO extends PublicMediaDTO {
  providerAssetId: string;
  fileSize?: number;
  updatedAt: Date;
}

export const toPublicMediaDTO = (doc: Record<string, any>): PublicMediaDTO => {
  const item = doc.toObject ? doc.toObject() : doc;

  return {
    id: item._id.toString(),
    type: item.type,
    provider: item.provider,
    originalFileName: item.originalFileName,
    contentType: item.contentType,
    width: item.width,
    height: item.height,
    duration: item.duration,
    status: item.status,
    variants: item.variants || [],
    deliveryUrl: item.deliveryUrl,
    thumbnailUrl: item.thumbnailUrl,
    altText: item.altText,
    caption: item.caption,
    credit: item.credit,
    uploadedBy: item.uploadedBy && typeof item.uploadedBy === 'object' && item.uploadedBy._id
      ? {
          id: item.uploadedBy._id.toString(),
          displayName: item.uploadedBy.displayName || `${item.uploadedBy.firstName || ''} ${item.uploadedBy.lastName || ''}`.trim(),
        }
      : undefined,
    createdAt: item.createdAt,
  };
};

export const toAdminMediaDTO = (doc: Record<string, any>): AdminMediaDTO => {
  const publicDTO = toPublicMediaDTO(doc);
  const item = doc.toObject ? doc.toObject() : doc;

  return {
    ...publicDTO,
    providerAssetId: item.providerAssetId,
    fileSize: item.fileSize,
    updatedAt: item.updatedAt,
  };
};
