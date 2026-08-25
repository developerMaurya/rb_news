import { Request, Response, NextFunction } from 'express';
import { Media, MediaStatus } from './media.model';
import { sendSuccess } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { logAudit } from '../../common/services/audit.service';

export const handleCloudflareImagesWebhook = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = req.body;
    if (!payload || typeof payload !== 'object') {
      throw ApiError.badRequest('Invalid webhook payload structure');
    }

    const assetId = payload.id || payload.assetId || payload.result?.id;
    if (!assetId) {
      return sendSuccess(res, 'Webhook received but missing assetId', { processed: false });
    }

    const media = await Media.findOne({ providerAssetId: assetId });
    if (!media) {
      return sendSuccess(res, 'Webhook received for unknown assetId', { processed: false });
    }

    const eventType = payload.event || payload.action || 'ready';
    if (eventType === 'ready' || eventType === 'uploaded' || payload.success === true) {
      media.status = MediaStatus.READY;
      if (payload.variants && Array.isArray(payload.variants)) {
        media.variants = payload.variants;
        media.deliveryUrl = payload.variants[0];
      }
      await media.save();
    } else if (eventType === 'failed' || payload.success === false) {
      media.status = MediaStatus.FAILED;
      await media.save();
    }

    await logAudit({
      actorUserId: undefined,
      action: 'CLOUDFLARE_IMAGES_WEBHOOK_PROCESSED',
      resource: 'Media',
      resourceId: media._id.toString(),
      req,
      details: { assetId, eventType, status: media.status },
    });

    return sendSuccess(res, 'Cloudflare Images webhook processed successfully', { processed: true, mediaId: media._id.toString() });
  } catch (error) {
    next(error);
  }
};

export const handleCloudflareStreamWebhook = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = req.body;
    if (!payload || typeof payload !== 'object') {
      throw ApiError.badRequest('Invalid webhook payload structure');
    }

    const assetId = payload.uid || payload.id || payload.text || payload.assetId;
    if (!assetId) {
      return sendSuccess(res, 'Webhook received but missing stream video assetId', { processed: false });
    }

    const media = await Media.findOne({ providerAssetId: assetId });
    if (!media) {
      return sendSuccess(res, 'Webhook received for unknown stream video assetId', { processed: false });
    }

    const state = payload.status?.state || payload.state || 'ready';
    if (state === 'ready') {
      media.status = MediaStatus.READY;
      if (payload.duration) media.duration = payload.duration;
      if (payload.thumbnail) media.thumbnailUrl = payload.thumbnail;
      if (payload.playback?.hls) media.deliveryUrl = payload.playback.hls;
      await media.save();
    } else if (state === 'inprogress' || state === 'queued') {
      media.status = MediaStatus.PROCESSING;
      await media.save();
    } else if (state === 'error' || state === 'failed') {
      media.status = MediaStatus.FAILED;
      await media.save();
    }

    await logAudit({
      actorUserId: undefined,
      action: 'CLOUDFLARE_STREAM_WEBHOOK_PROCESSED',
      resource: 'Media',
      resourceId: media._id.toString(),
      req,
      details: { assetId, state, status: media.status },
    });

    return sendSuccess(res, 'Cloudflare Stream webhook processed successfully', { processed: true, mediaId: media._id.toString() });
  } catch (error) {
    next(error);
  }
};
