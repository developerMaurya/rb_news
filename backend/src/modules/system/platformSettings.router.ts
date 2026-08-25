import { Router } from 'express';
import {
  getPlatformSettings,
  updatePlatformSettings,
  getGeneralSettings,
  updateGeneralSettings,
  getBrandingSettings,
  updateBrandingSettings,
  getDomainSettings,
  updateDomainSettings,
  getSeoPlatformSettings,
  updateSeoPlatformSettings,
  getSystemSettings,
  updateSystemSettings,
  getNotificationSettings,
  updateNotificationSettings,
  getFeatureFlags,
  updateFeatureFlags,
  getMaintenanceSettings,
  updateMaintenanceSettings,
  getIntegrationsStatus,
  getIntegrationSettings,
  updateIntegrationSettings,
  getHomepageSettings,
  updateHomepageSettings,
  testCloudflareConnection,
  testFirebaseConnection,
} from './platformSettings.controller';
import { authenticate, requireRole } from '../../middleware/auth.middleware';
import { SystemRoles } from '../../common/constants/roles';

export const platformSettingsRouter = Router();

const ALLOWED_ADMIN_ROLES = [SystemRoles.SUPER_ADMIN, SystemRoles.ADMIN];

platformSettingsRouter.get('/', authenticate, requireRole(...ALLOWED_ADMIN_ROLES), getPlatformSettings);
platformSettingsRouter.post('/', authenticate, requireRole(...ALLOWED_ADMIN_ROLES), getPlatformSettings);
platformSettingsRouter.post('/query', authenticate, requireRole(...ALLOWED_ADMIN_ROLES), getPlatformSettings);
platformSettingsRouter.put('/update', authenticate, requireRole(...ALLOWED_ADMIN_ROLES), updatePlatformSettings);
platformSettingsRouter.post('/update', authenticate, requireRole(...ALLOWED_ADMIN_ROLES), updatePlatformSettings);

platformSettingsRouter.get('/general', authenticate, requireRole(...ALLOWED_ADMIN_ROLES), getGeneralSettings);
platformSettingsRouter.post('/general', authenticate, requireRole(...ALLOWED_ADMIN_ROLES), getGeneralSettings);
platformSettingsRouter.post('/general/query', authenticate, requireRole(...ALLOWED_ADMIN_ROLES), getGeneralSettings);
platformSettingsRouter.put('/general/update', authenticate, requireRole(...ALLOWED_ADMIN_ROLES), updateGeneralSettings);
platformSettingsRouter.post('/general/update', authenticate, requireRole(...ALLOWED_ADMIN_ROLES), updateGeneralSettings);

platformSettingsRouter.get('/notifications', authenticate, requireRole(...ALLOWED_ADMIN_ROLES), getNotificationSettings);
platformSettingsRouter.post('/notifications', authenticate, requireRole(...ALLOWED_ADMIN_ROLES), getNotificationSettings);
platformSettingsRouter.post('/notifications/query', authenticate, requireRole(...ALLOWED_ADMIN_ROLES), getNotificationSettings);
platformSettingsRouter.put('/notifications/update', authenticate, requireRole(...ALLOWED_ADMIN_ROLES), updateNotificationSettings);
platformSettingsRouter.post('/notifications/update', authenticate, requireRole(...ALLOWED_ADMIN_ROLES), updateNotificationSettings);

platformSettingsRouter.post('/branding', authenticate, requireRole(SystemRoles.SUPER_ADMIN), getBrandingSettings);
platformSettingsRouter.post('/branding/query', authenticate, requireRole(SystemRoles.SUPER_ADMIN), getBrandingSettings);
platformSettingsRouter.post('/branding/update', authenticate, requireRole(SystemRoles.SUPER_ADMIN), updateBrandingSettings);

platformSettingsRouter.post('/domain', authenticate, requireRole(SystemRoles.SUPER_ADMIN), getDomainSettings);
platformSettingsRouter.post('/domain/query', authenticate, requireRole(SystemRoles.SUPER_ADMIN), getDomainSettings);
platformSettingsRouter.post('/domain/update', authenticate, requireRole(SystemRoles.SUPER_ADMIN), updateDomainSettings);

platformSettingsRouter.post('/seo', authenticate, requireRole(SystemRoles.SUPER_ADMIN), getSeoPlatformSettings);
platformSettingsRouter.post('/seo/query', authenticate, requireRole(SystemRoles.SUPER_ADMIN), getSeoPlatformSettings);
platformSettingsRouter.post('/seo/update', authenticate, requireRole(SystemRoles.SUPER_ADMIN), updateSeoPlatformSettings);

platformSettingsRouter.post('/system', authenticate, requireRole(SystemRoles.SUPER_ADMIN), getSystemSettings);
platformSettingsRouter.post('/system/query', authenticate, requireRole(SystemRoles.SUPER_ADMIN), getSystemSettings);
platformSettingsRouter.post('/system/update', authenticate, requireRole(SystemRoles.SUPER_ADMIN), updateSystemSettings);

platformSettingsRouter.post('/features', authenticate, requireRole(SystemRoles.SUPER_ADMIN), getFeatureFlags);
platformSettingsRouter.post('/features/query', authenticate, requireRole(SystemRoles.SUPER_ADMIN), getFeatureFlags);
platformSettingsRouter.post('/features/update', authenticate, requireRole(SystemRoles.SUPER_ADMIN), updateFeatureFlags);

platformSettingsRouter.post('/maintenance', authenticate, requireRole(SystemRoles.SUPER_ADMIN), getMaintenanceSettings);
platformSettingsRouter.post('/maintenance/query', authenticate, requireRole(SystemRoles.SUPER_ADMIN), getMaintenanceSettings);
platformSettingsRouter.post('/maintenance/update', authenticate, requireRole(SystemRoles.SUPER_ADMIN), updateMaintenanceSettings);

platformSettingsRouter.post(
  '/integrations/status',
  authenticate,
  requireRole(SystemRoles.SUPER_ADMIN),
  getIntegrationsStatus,
);

platformSettingsRouter.post(
  '/integrations',
  authenticate,
  requireRole(SystemRoles.SUPER_ADMIN),
  getIntegrationSettings,
);
platformSettingsRouter.post(
  '/integrations/query',
  authenticate,
  requireRole(SystemRoles.SUPER_ADMIN),
  getIntegrationSettings,
);
platformSettingsRouter.post(
  '/integrations/update',
  authenticate,
  requireRole(SystemRoles.SUPER_ADMIN),
  updateIntegrationSettings,
);

platformSettingsRouter.post(
  '/homepage',
  authenticate,
  requireRole(SystemRoles.SUPER_ADMIN),
  getHomepageSettings,
);
platformSettingsRouter.post(
  '/homepage/query',
  authenticate,
  requireRole(SystemRoles.SUPER_ADMIN),
  getHomepageSettings,
);
platformSettingsRouter.post(
  '/homepage/update',
  authenticate,
  requireRole(SystemRoles.SUPER_ADMIN),
  updateHomepageSettings,
);

platformSettingsRouter.post(
  '/integrations/cloudflare/test',
  authenticate,
  requireRole(SystemRoles.SUPER_ADMIN),
  testCloudflareConnection,
);
platformSettingsRouter.post(
  '/integrations/firebase/test',
  authenticate,
  requireRole(SystemRoles.SUPER_ADMIN),
  testFirebaseConnection,
);
