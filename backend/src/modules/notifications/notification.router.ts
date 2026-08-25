import { Router } from 'express';
import {
  registerDevice,
  registerGuestDevice,
  getUserDevices,
  deleteDevice,
} from './deviceToken.controller';
import {
  getPreferences,
  updatePreferences,
  getSubscriptions,
  updateSubscriptions,
} from './preference.controller';
import {
  getUserNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  sendAdminNotification,
  deleteNotification,
} from './notification.controller';
import { authenticate, requirePermission } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validation.middleware';
import {
  registerDeviceSchema,
  updatePreferencesSchema,
  updateSubscriptionsSchema,
  sendNotificationSchema,
} from './notification.schema';

export const notificationRouter = Router();

notificationRouter.post(
  '/devices',
  authenticate,
  validateRequest(registerDeviceSchema),
  registerDevice,
);

notificationRouter.post(
  '/devices/guest',
  validateRequest(registerDeviceSchema),
  registerGuestDevice,
);
notificationRouter.post('/devices/list', authenticate, getUserDevices);
notificationRouter.post('/devices/query', authenticate, getUserDevices);
notificationRouter.post('/devices/delete', authenticate, deleteDevice);

notificationRouter.post('/preferences', authenticate, getPreferences);
notificationRouter.post('/preferences/get', authenticate, getPreferences);
notificationRouter.post(
  '/preferences/update',
  authenticate,
  validateRequest(updatePreferencesSchema),
  updatePreferences,
);

notificationRouter.post('/subscriptions', authenticate, getSubscriptions);
notificationRouter.post('/subscriptions/get', authenticate, getSubscriptions);
notificationRouter.post(
  '/subscriptions/update',
  authenticate,
  validateRequest(updateSubscriptionsSchema),
  updateSubscriptions,
);

// Bell Notification RESTful & Action Routes
notificationRouter.get('/', authenticate, getUserNotifications);
notificationRouter.post('/', authenticate, getUserNotifications);
notificationRouter.get('/list', authenticate, getUserNotifications);
notificationRouter.post('/list', authenticate, getUserNotifications);
notificationRouter.get('/query', authenticate, getUserNotifications);
notificationRouter.post('/query', authenticate, getUserNotifications);

notificationRouter.get('/unread-count', authenticate, getUnreadNotificationCount);
notificationRouter.post('/unread-count', authenticate, getUnreadNotificationCount);

notificationRouter.put('/read-all', authenticate, markAllNotificationsAsRead);
notificationRouter.post('/read-all', authenticate, markAllNotificationsAsRead);

notificationRouter.put('/:id/read', authenticate, markNotificationAsRead);
notificationRouter.post('/:id/read', authenticate, markNotificationAsRead);
notificationRouter.post('/read', authenticate, markNotificationAsRead);

notificationRouter.delete('/:id', authenticate, deleteNotification);
notificationRouter.post('/delete', authenticate, deleteNotification);

notificationRouter.post(
  '/send',
  authenticate,
  requirePermission('notifications.send'),
  validateRequest(sendNotificationSchema),
  sendAdminNotification,
);
