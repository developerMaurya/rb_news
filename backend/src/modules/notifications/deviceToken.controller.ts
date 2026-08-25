import { Request, Response, NextFunction } from 'express';
import { DeviceToken } from './deviceToken.model';
import { sendSuccess } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { logAudit } from '../../common/services/audit.service';
import { isValidObjectId } from '../../common/utils/sanitize';
import { getRequestParams } from '../../common/utils/request';

export const registerDeviceToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token, platform, deviceId, appVersion, osVersion, deviceModel, locale, timezone } = getRequestParams(req);
    const userId = req.user?.id;

    if (!token || typeof token !== 'string') {
      throw ApiError.badRequest('FCM device token string is required');
    }

    let device = await DeviceToken.findOne({ token });

    if (device) {
      device.user = userId ? (userId as any) : device.user;
      device.platform = platform || device.platform;
      device.deviceId = deviceId || device.deviceId;
      device.appVersion = appVersion || device.appVersion;
      device.osVersion = osVersion || device.osVersion;
      device.deviceModel = deviceModel || device.deviceModel;
      device.locale = locale || device.locale;
      device.timezone = timezone || device.timezone;
      device.isActive = true;
      device.lastSeenAt = new Date();
      await device.save();
    } else {
      device = await DeviceToken.create({
        token,
        user: userId || undefined,
        platform: platform || 'ANDROID',
        deviceId,
        appVersion,
        osVersion,
        deviceModel,
        locale: locale || 'hi-IN',
        timezone: timezone || 'Asia/Kolkata',
        isActive: true,
        lastSeenAt: new Date(),
      });
    }

    await logAudit({
      actorUserId: userId,
      action: 'DEVICE_TOKEN_REGISTER',
      resource: 'DeviceToken',
      resourceId: device._id.toString(),
      req,
      details: { platform: device.platform },
    });

    return sendSuccess(res, 'Device token registered successfully', device, 201);
  } catch (error) {
    next(error);
  }
};
export const registerDevice = registerDeviceToken;
export const registerGuestDevice = registerDeviceToken;

export const getUserDevices = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw ApiError.unauthorized('User not authenticated');

    const devices = await DeviceToken.find({ user: userId, isActive: true }).sort({ lastSeenAt: -1 });
    return sendSuccess(res, 'User devices retrieved successfully', devices);
  } catch (error) {
    next(error);
  }
};

export const deactivateDeviceToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token } = getRequestParams(req);
    if (!token) throw ApiError.badRequest('Device token is required');

    await DeviceToken.updateOne({ token }, { isActive: false });
    return sendSuccess(res, 'Device token deactivated', {});
  } catch (error) {
    next(error);
  }
};

export const deleteDeviceToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, deviceId, token } = getRequestParams(req);
    const targetId = id || deviceId;

    if (targetId && isValidObjectId(targetId)) {
      await DeviceToken.findByIdAndDelete(targetId);
    } else if (token) {
      await DeviceToken.findOneAndDelete({ token });
    } else {
      throw ApiError.badRequest('ID or token required for deletion');
    }

    await logAudit({
      actorUserId: req.user?.id,
      action: 'DEVICE_TOKEN_DELETE',
      resource: 'DeviceToken',
      resourceId: targetId || token,
      req,
    });

    return sendSuccess(res, 'Device token removed', {});
  } catch (error) {
    next(error);
  }
};
export const deleteDevice = deleteDeviceToken;
