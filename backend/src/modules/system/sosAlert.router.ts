import { Router } from 'express';
import {
  triggerSOSAlert,
  getSOSAlerts,
  updateSOSAlertStatus,
} from './sosAlert.controller';
import { optionalAuthenticate, authenticate } from '../../middleware/auth.middleware';

export const sosAlertRouter = Router();

sosAlertRouter.post('/trigger', optionalAuthenticate, triggerSOSAlert);
sosAlertRouter.post('/list', authenticate, getSOSAlerts);
sosAlertRouter.get('/list', authenticate, getSOSAlerts);
sosAlertRouter.post('/status', authenticate, updateSOSAlertStatus);
