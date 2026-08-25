import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { sendSuccess } from '../common/utils/response';

const router = Router();

const healthCheck = (_req: Request, res: Response) => {
  return sendSuccess(res, 'API is healthy', { status: 'ok', timestamp: new Date().toISOString() });
};

const livenessCheck = (_req: Request, res: Response) => {
  return sendSuccess(res, 'API process is live', { status: 'live', uptime: process.uptime() });
};

const readinessCheck = (_req: Request, res: Response) => {
  const mongoState = mongoose.connection.readyState;
  const isMongoReady = mongoState === 1;

  const response = {
    status: isMongoReady ? 'ready' : 'not_ready',
    dependencies: {
      database: {
        status: isMongoReady ? 'connected' : 'disconnected',
        readyState: mongoState,
      },
    },
    timestamp: new Date().toISOString(),
  };

  if (!isMongoReady) {
    return res.status(503).json({
      success: false,
      statusCode: 503,
      message: 'API service is not ready. Required database dependency unavailable.',
      data: response,
    });
  }

  return sendSuccess(res, 'API service is ready to accept traffic', response);
};

router.get('/health', healthCheck);
router.post('/health', healthCheck);

router.get('/health/live', livenessCheck);
router.post('/health/live', livenessCheck);

router.get('/health/ready', readinessCheck);
router.post('/health/ready', readinessCheck);

export const healthRouter = router;
