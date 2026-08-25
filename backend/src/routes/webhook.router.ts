import { Router } from 'express';
import {
  handleCloudflareImagesWebhook,
  handleCloudflareStreamWebhook,
} from '../modules/media/webhook.controller';

export const webhookRouter = Router();

// Unauthenticated Webhook Callbacks from Cloudflare
webhookRouter.post('/cloudflare/images', handleCloudflareImagesWebhook);
webhookRouter.post('/cloudflare/stream', handleCloudflareStreamWebhook);
