import { Request, Response, NextFunction } from 'express';
import { Media, MediaType, MediaProvider, MediaStatus } from './media.model';
import { News, NewsStatus } from '../news/news.model';
import { Gallery } from './gallery.model';
import { Video } from './video.model';
import { CloudflareService } from '../../common/services/cloudflare.service';
import { toPublicMediaDTO, toAdminMediaDTO } from './media.dto';
import { parsePagination } from '../../common/utils/pagination';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { logAudit } from '../../common/services/audit.service';
import { isValidObjectId } from '../../common/utils/sanitize';
import { getRequestParams } from '../../common/utils/request';

export const requestImageUploadUrl = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { fileName, contentType, fileSize, altText, caption, credit } = req.body;
    const userId = req.user?.id;

    const directUpload = await CloudflareService.getImageDirectUploadUrl(fileName);

    const media = await Media.create({
      type: MediaType.IMAGE,
      provider: MediaProvider.CLOUDFLARE,
      providerAssetId: directUpload.assetId,
      originalFileName: fileName,
      contentType: contentType || 'image/jpeg',
      fileSize: fileSize || 0,
      status: MediaStatus.PENDING,
      altText,
      caption,
      credit,
      uploadedBy: userId,
    });

    await logAudit({
      actorUserId: userId,
      action: 'MEDIA_REQUEST_IMAGE_UPLOAD',
      resource: 'Media',
      resourceId: media._id.toString(),
      req,
      details: { assetId: directUpload.assetId, fileName },
    });

    return sendSuccess(
      res,
      'Image direct upload URL generated successfully',
      {
        mediaId: media._id.toString(),
        assetId: directUpload.assetId,
        uploadUrl: directUpload.uploadUrl,
        expiresAt: directUpload.expiresAt,
      },
      201,
    );
  } catch (error) {
    next(error);
  }
};

export const uploadDirectFile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { base64Data, fileData, fileName, contentType } = req.body;
    const userId = req.user?.id;

    const dataPayload = base64Data || fileData;
    if (!dataPayload) {
      throw ApiError.badRequest('base64Data or fileData payload is required for direct upload');
    }

    const finalUrl = dataPayload.startsWith('data:')
      ? dataPayload
      : `data:${contentType || 'image/jpeg'};base64,${dataPayload}`;

    const media = await Media.create({
      type: MediaType.IMAGE,
      provider: MediaProvider.CLOUDFLARE,
      providerAssetId: `direct_${Date.now()}`,
      originalFileName: fileName || `image_${Date.now()}.jpg`,
      contentType: contentType || 'image/jpeg',
      fileSize: dataPayload.length,
      status: MediaStatus.READY,
      deliveryUrl: finalUrl,
      uploadedBy: userId,
    });

    return sendSuccess(
      res,
      'Direct image uploaded successfully',
      {
        mediaId: media._id.toString(),
        fileUrl: media.deliveryUrl,
        publicUrl: media.deliveryUrl,
        imageUrl: media.deliveryUrl,
      },
      201,
    );
  } catch (error) {
    next(error);
  }
};

export const completeImageUpload = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid media ID format');

    const media = await Media.findById(id);
    if (!media) throw ApiError.notFound('Media asset not found');

    if (media.type !== MediaType.IMAGE) {
      throw ApiError.badRequest('Media asset is not an image');
    }

    const check = await CloudflareService.verifyImageAsset(media.providerAssetId);
    if (!check.ready) {
      media.status = MediaStatus.UPLOADING;
      await media.save();
      return sendSuccess(res, 'Media upload still pending or processing on Cloudflare', toAdminMediaDTO(media));
    }

    media.status = MediaStatus.READY;
    if (check.width) media.width = check.width;
    if (check.height) media.height = check.height;
    if (check.variants && check.variants.length > 0) {
      media.variants = check.variants;
      media.deliveryUrl = check.variants[0];
    } else {
      media.deliveryUrl = `https://imagedelivery.net/cf-asset/${media.providerAssetId}/public`;
    }

    await media.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'MEDIA_COMPLETE_IMAGE_UPLOAD',
      resource: 'Media',
      resourceId: media._id.toString(),
      req,
    });

    return sendSuccess(res, 'Image media uploaded and verified successfully', toAdminMediaDTO(media));
  } catch (error) {
    next(error);
  }
};

export const requestVideoUploadUrl = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { fileName, contentType, fileSize, maxDurationSeconds, title, description, caption, credit } = req.body;
    const userId = req.user?.id;

    const directUpload = await CloudflareService.getStreamDirectUploadUrl(fileName, maxDurationSeconds);

    const media = await Media.create({
      type: MediaType.VIDEO,
      provider: MediaProvider.CLOUDFLARE,
      providerAssetId: directUpload.assetId,
      originalFileName: fileName,
      contentType: contentType || 'video/mp4',
      fileSize: fileSize || 0,
      status: MediaStatus.PENDING,
      altText: title || fileName,
      caption: caption || description,
      credit,
      uploadedBy: userId,
    });

    await logAudit({
      actorUserId: userId,
      action: 'MEDIA_REQUEST_VIDEO_UPLOAD',
      resource: 'Media',
      resourceId: media._id.toString(),
      req,
      details: { assetId: directUpload.assetId, fileName },
    });

    return sendSuccess(
      res,
      'Video direct upload URL generated successfully',
      {
        mediaId: media._id.toString(),
        assetId: directUpload.assetId,
        uploadUrl: directUpload.uploadUrl,
        expiresAt: directUpload.expiresAt,
      },
      201,
    );
  } catch (error) {
    next(error);
  }
};

export const getVideoStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid media ID format');

    const media = await Media.findById(id).populate('uploadedBy', 'firstName lastName displayName');
    if (!media) throw ApiError.notFound('Media asset not found');

    if (media.type !== MediaType.VIDEO) {
      throw ApiError.badRequest('Media asset is not a video');
    }

    // Query Cloudflare Stream status
    const streamInfo = await CloudflareService.verifyStreamAsset(media.providerAssetId);
    if (streamInfo.ready) {
      media.status = MediaStatus.READY;
      if (streamInfo.duration) media.duration = streamInfo.duration;
      if (streamInfo.thumbnailUrl) media.thumbnailUrl = streamInfo.thumbnailUrl;
      if (streamInfo.playbackUrl) media.deliveryUrl = streamInfo.playbackUrl;
      await media.save();
    } else if (streamInfo.status) {
      media.status = streamInfo.status === 'FAILED' ? MediaStatus.FAILED : MediaStatus.PROCESSING;
      await media.save();
    }

    const dto = req.user ? toAdminMediaDTO(media) : toPublicMediaDTO(media);
    return sendSuccess(res, 'Video processing status retrieved', dto);
  } catch (error) {
    next(error);
  }
};

export const getMedia = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);
    const { type, status, uploadedBy, search, searchKeyword } = getRequestParams(req);

    const filter: Record<string, unknown> = {};
    if (type) filter.type = type;

    // Public users only see READY media unless authorized admin
    if (!req.user) {
      filter.status = MediaStatus.READY;
    } else if (status) {
      filter.status = status;
    }

    if (uploadedBy && isValidObjectId(String(uploadedBy))) {
      filter.uploadedBy = uploadedBy;
    }

    const searchStr = search || searchKeyword;
    if (searchStr) {
      const regex = new RegExp(String(searchStr), 'i');
      filter.$or = [{ originalFileName: regex }, { altText: regex }, { caption: regex }];
    }

    const [docs, total] = await Promise.all([
      Media.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('uploadedBy', 'firstName lastName displayName'),
      Media.countDocuments(filter),
    ]);

    const data = docs.map((doc) => (req.user ? toAdminMediaDTO(doc) : toPublicMediaDTO(doc)));
    return sendPaginated(res, 'Media retrieved successfully', data, getMeta(total));
  } catch (error) {
    next(error);
  }
};

export const getMediaById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid media ID format');

    const media = await Media.findById(id).populate('uploadedBy', 'firstName lastName displayName');
    if (!media) throw ApiError.notFound('Media asset not found');

    const dto = req.user ? toAdminMediaDTO(media) : toPublicMediaDTO(media);
    return sendSuccess(res, 'Media retrieved successfully', dto);
  } catch (error) {
    next(error);
  }
};

export const updateImageMetadata = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, altText, caption, credit } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid media ID format');

    const media = await Media.findById(id);
    if (!media) throw ApiError.notFound('Media asset not found');

    if (altText !== undefined) media.altText = altText;
    if (caption !== undefined) media.caption = caption;
    if (credit !== undefined) media.credit = credit;

    await media.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'MEDIA_UPDATE_IMAGE_METADATA',
      resource: 'Media',
      resourceId: media._id.toString(),
      req,
    });

    return sendSuccess(res, 'Image metadata updated successfully', toAdminMediaDTO(media));
  } catch (error) {
    next(error);
  }
};

export const updateVideoMetadata = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, title, description, caption, credit, thumbnailUrl } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid media ID format');

    const media = await Media.findById(id);
    if (!media) throw ApiError.notFound('Media asset not found');

    if (title !== undefined) media.altText = title;
    if (caption !== undefined || description !== undefined) media.caption = caption || description;
    if (credit !== undefined) media.credit = credit;
    if (thumbnailUrl !== undefined) media.thumbnailUrl = thumbnailUrl;

    await media.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'MEDIA_UPDATE_VIDEO_METADATA',
      resource: 'Media',
      resourceId: media._id.toString(),
      req,
    });

    return sendSuccess(res, 'Video metadata updated successfully', toAdminMediaDTO(media));
  } catch (error) {
    next(error);
  }
};

export const deleteMedia = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid media ID format');

    const media = await Media.findById(id);
    if (!media) throw ApiError.notFound('Media asset not found');

    // Delete Protection Check: Verify media is not referenced in active published content
    const [publishedNews, activeGalleries, activeVideos] = await Promise.all([
      News.countDocuments({
        $or: [{ featuredImage: id }],
        status: NewsStatus.PUBLISHED,
      }),
      Gallery.countDocuments({ coverImage: id, status: 'PUBLISHED' }),
      Video.countDocuments({ $or: [{ media: id }, { thumbnail: id }] }),
    ]);

    if (publishedNews > 0 || activeGalleries > 0 || activeVideos > 0) {
      throw ApiError.badRequest(
        `Cannot delete media asset because it is currently referenced by published content (${publishedNews} news, ${activeGalleries} galleries, ${activeVideos} videos). Remove or update references first.`,
      );
    }

    // Delete asset on Cloudflare
    if (media.type === MediaType.IMAGE) {
      await CloudflareService.deleteImageAsset(media.providerAssetId);
    } else if (media.type === MediaType.VIDEO) {
      await CloudflareService.deleteStreamAsset(media.providerAssetId);
    }

    media.status = MediaStatus.DELETED;
    await media.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'MEDIA_DELETE',
      resource: 'Media',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Media asset marked as deleted', {});
  } catch (error) {
    next(error);
  }
};
