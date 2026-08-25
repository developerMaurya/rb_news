import { Request, Response, NextFunction } from 'express';
import { PlatformSettings } from '../modules/system/platformSettings.model';
import { SystemRoles } from '../common/constants/roles';

export const checkMaintenanceMode = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Exclude health check endpoints and static/root assets from maintenance blocking
    const path = req.path.toLowerCase();
    if (
      path.startsWith('/health') ||
      path.startsWith('/api/v1/health') ||
      path.startsWith('/api/v1/auth') ||
      path.startsWith('/api/v1/platform-settings')
    ) {
      return next();
    }

    const setting = await PlatformSettings.findOne({ key: 'maintenance' });
    if (!setting || !setting.publicConfig || !setting.publicConfig.enabled) {
      return next();
    }

    const config = setting.publicConfig as {
      enabled: boolean;
      message?: string;
      allowAdminAccess?: boolean;
    };

    // If admin bypass is allowed and user is authenticated as Super Admin or Admin, bypass maintenance
    if (config.allowAdminAccess !== false && req.user) {
      const userRoles = (req.user.roleCodes || []).map((r: string) => r.toLowerCase());
      if (
        userRoles.includes(SystemRoles.SUPER_ADMIN.toLowerCase()) ||
        userRoles.includes(SystemRoles.ADMIN.toLowerCase())
      ) {
        return next();
      }
    }

    return res.status(503).json({
      success: false,
      statusCode: 503,
      message: config.message || 'Platform is currently undergoing scheduled maintenance. Please try again later.',
      errorCode: 'MAINTENANCE_MODE',
    });
  } catch {
    next();
  }
};
