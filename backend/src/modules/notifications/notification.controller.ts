import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { Notification } from './notification.model';
import { NotificationService } from './notification.service';
import { parsePagination } from '../../common/utils/pagination';
import { sendSuccess } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { logAudit } from '../../common/services/audit.service';
import { isValidObjectId } from '../../common/utils/sanitize';
import { getRequestParams } from '../../common/utils/request';

export const getNotifications = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);
    const { type, audience, search, searchKeyword, filterState, readState, isRead } = getRequestParams(req);

    const userId = req.user?.id;
    const userObjId = userId && isValidObjectId(userId) ? new mongoose.Types.ObjectId(userId) : null;

    const baseRecipientQuery = userObjId
      ? { $or: [{ recipient: userObjId }, { recipientType: 'BROADCAST' }] }
      : { recipientType: 'BROADCAST' };

    const andConditions: any[] = [baseRecipientQuery];

    const stateParam = filterState || readState || req.query.filter || req.query.status;
    if (stateParam === 'read' || isRead === 'true' || isRead === true) {
      if (userObjId) {
        andConditions.push({
          $or: [
            { recipient: userObjId, isRead: true },
            { recipientType: 'BROADCAST', readBy: userObjId },
          ],
        });
      } else {
        andConditions.push({ isRead: true });
      }
    } else if (stateParam === 'unread' || isRead === 'false' || isRead === false) {
      if (userObjId) {
        andConditions.push({
          $or: [
            { recipient: userObjId, isRead: false },
            { recipientType: 'BROADCAST', readBy: { $ne: userObjId } },
          ],
        });
      } else {
        andConditions.push({ isRead: false });
      }
    }

    if (type) andConditions.push({ type });
    if (audience) andConditions.push({ audience });

    const searchStr = search || searchKeyword;
    if (searchStr) {
      const searchRegex = new RegExp(String(searchStr), 'i');
      andConditions.push({
        $or: [{ title: searchRegex }, { body: searchRegex }],
      });
    }

    const filter = { $and: andConditions };

    const unreadFilter = userObjId
      ? {
          $and: [
            baseRecipientQuery,
            {
              $or: [
                { recipient: userObjId, isRead: false },
                { recipientType: 'BROADCAST', readBy: { $ne: userObjId } },
              ],
            },
          ],
        }
      : { isRead: false };

    const [items, total, unreadCount] = await Promise.all([
      Notification.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('createdBy', 'firstName lastName displayName'),
      Notification.countDocuments(filter),
      Notification.countDocuments(unreadFilter),
    ]);

    const formattedItems = items.map((doc) => {
      const item = doc.toObject();
      if (item.recipientType === 'BROADCAST' && userId) {
        const readByArray = Array.isArray(item.readBy) ? item.readBy.map((id: any) => id.toString()) : [];
        item.isRead = readByArray.includes(userId);
      }
      return item;
    });

    return sendSuccess(res, 'Notification history retrieved', {
      notifications: formattedItems,
      unreadCount,
      meta: getMeta(total),
    });
  } catch (error) {
    next(error);
  }
};
export const getUserNotifications = getNotifications;

export const getUnreadNotificationCount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw ApiError.unauthorized('User not authenticated');

    const count = await NotificationService.getUnreadCount(userId);
    return sendSuccess(res, 'Unread notification count retrieved', { unreadCount: count });
  } catch (error) {
    next(error);
  }
};

export const markNotificationAsRead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, notificationId } = getRequestParams(req);
    const targetId = id || notificationId;
    const userId = req.user?.id;

    if (!isValidObjectId(targetId)) throw ApiError.badRequest('Invalid notification ID format');

    const notif = await Notification.findById(targetId);
    if (!notif) throw ApiError.notFound('Notification not found');

    if (notif.recipientType === 'BROADCAST' && userId && isValidObjectId(userId)) {
      await Notification.findByIdAndUpdate(targetId, {
        $addToSet: { readBy: new mongoose.Types.ObjectId(userId) },
      });
      notif.isRead = true;
    } else {
      notif.isRead = true;
      notif.readAt = new Date();
      await notif.save();
    }

    return sendSuccess(res, 'Notification marked as read', notif);
  } catch (error) {
    next(error);
  }
};

export const markAllNotificationsAsRead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw ApiError.unauthorized('User not authenticated');
    const userObjId = new mongoose.Types.ObjectId(userId);

    await Promise.all([
      Notification.updateMany({ recipient: userObjId, isRead: false }, { isRead: true, readAt: new Date() }),
      Notification.updateMany({ recipientType: 'BROADCAST' }, { $addToSet: { readBy: userObjId } }),
    ]);

    return sendSuccess(res, 'All notifications marked as read', {});
  } catch (error) {
    next(error);
  }
};

export const sendPushNotification = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, body, type, audience, category, state, district, userIds, deepLink } = getRequestParams(req);
    const userId = req.user?.id;

    if (!title || !body) {
      throw ApiError.badRequest('Notification title and body text are required');
    }

    const result = await NotificationService.send({
      title: String(title),
      body: String(body),
      type: type || 'SYSTEM',
      audience: audience || 'ALL_USERS',
      category: category ? String(category) : undefined,
      state: state ? String(state) : undefined,
      district: district ? String(district) : undefined,
      userIds: userIds || undefined,
      deepLink,
      createdBy: userId,
    });

    await logAudit({
      actorUserId: userId,
      action: 'NOTIFICATION_SEND_MANUAL',
      resource: 'Notification',
      resourceId: userId || 'system',
      req,
      details: { title, audience: result.targetAudience, sentCount: result.tokensTargeted },
    });

    return sendSuccess(res, 'Push notification broadcast initiated successfully', result, 201);
  } catch (error) {
    next(error);
  }
};
export const sendAdminNotification = sendPushNotification;

export const deleteNotification = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid notification ID format');

    await Notification.findByIdAndDelete(id);

    await logAudit({
      actorUserId: req.user?.id,
      action: 'NOTIFICATION_DELETE',
      resource: 'Notification',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Notification record deleted', {});
  } catch (error) {
    next(error);
  }
};
