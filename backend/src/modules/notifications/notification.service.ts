import { DeviceToken } from './deviceToken.model';
import { Notification, INotificationDeepLink } from './notification.model';
import { NotificationPreference } from './notificationPreference.model';
import { FirebaseService } from '../../common/services/firebase.service';
import { User } from '../users/user.model';
import mongoose from 'mongoose';

export interface SendNotificationOptions {
  title: string;
  body: string;
  type:
    | 'BREAKING_NEWS'
    | 'NEWS_PUBLISHED'
    | 'LIVE_BLOG'
    | 'VIDEO'
    | 'PHOTO'
    | 'JOB'
    | 'SCHEME'
    | 'SYSTEM'
    | 'CUSTOM';
  audience:
    | 'ALL_USERS'
    | 'REGISTERED_USERS'
    | 'GUEST_DEVICES'
    | 'CATEGORY'
    | 'STATE'
    | 'DISTRICT'
    | 'SPECIFIC_USERS';
  category?: string;
  state?: string;
  district?: string;
  userIds?: string[];
  deepLink?: INotificationDeepLink;
  data?: Record<string, unknown>;
  createdBy?: string;
}

export class NotificationService {
  /**
   * Dispatches notifications to target audience tokens & saves notification history.
   */
  public static async send(options: SendNotificationOptions) {
    const {
      title,
      body,
      type,
      audience,
      category,
      state,
      district,
      userIds,
      deepLink,
      data = {},
      createdBy,
    } = options;

    // 1. Resolve Target Tokens
    const tokenFilter: Record<string, unknown> = { isActive: true };

    if (audience === 'GUEST_DEVICES') {
      tokenFilter.user = { $exists: false };
    } else if (audience === 'REGISTERED_USERS') {
      tokenFilter.user = { $exists: true, $ne: null };
    } else if (audience === 'SPECIFIC_USERS' && userIds && userIds.length > 0) {
      tokenFilter.user = { $in: userIds.map((id) => new mongoose.Types.ObjectId(id)) };
    } else if (audience === 'CATEGORY' && category) {
      // Find users subscribed to this category in NotificationPreference
      const prefDocs = await NotificationPreference.find({
        subscribedCategories: category,
        enabled: true,
      }).select('user');
      const prefUserIds = prefDocs.map((p) => p.user);
      tokenFilter.user = { $in: prefUserIds };
    } else if (audience === 'STATE' && state) {
      const prefDocs = await NotificationPreference.find({
        subscribedStates: state,
        enabled: true,
      }).select('user');
      const prefUserIds = prefDocs.map((p) => p.user);
      tokenFilter.user = { $in: prefUserIds };
    } else if (audience === 'DISTRICT' && district) {
      const prefDocs = await NotificationPreference.find({
        subscribedDistricts: district,
        enabled: true,
      }).select('user');
      const prefUserIds = prefDocs.map((p) => p.user);
      tokenFilter.user = { $in: prefUserIds };
    }

    const deviceDocs = await DeviceToken.find(tokenFilter).select('token user');
    const tokens = deviceDocs.map((d) => d.token);

    // 2. Save Notification Record in DB for Target Users
    let targetUserIds: string[] = [];

    if (audience === 'SPECIFIC_USERS' && userIds && userIds.length > 0) {
      targetUserIds = userIds;
    } else if (audience === 'ALL_USERS' || audience === 'REGISTERED_USERS') {
      const allUsers = await User.find({}).select('_id');
      targetUserIds = allUsers.map((u) => u._id.toString());
    } else {
      targetUserIds = Array.from(
        new Set(deviceDocs.map((d) => d.user?.toString()).filter(Boolean)),
      ) as string[];
    }

    if (targetUserIds.length > 0) {
      const notificationsToInsert = targetUserIds.map((uId) => ({
        recipient: uId,
        recipientType: 'USER',
        title,
        body,
        type,
        data,
        deepLink,
        status: 'SENT',
        sentAt: new Date(),
        createdBy: createdBy ? new mongoose.Types.ObjectId(createdBy) : undefined,
      }));
      await Notification.insertMany(notificationsToInsert);
    }

    // 3. Send Multicast Payload via Firebase Provider
    const fcmData: Record<string, string> = {
      type,
      ...(deepLink?.route ? { route: deepLink.route } : {}),
      ...(deepLink?.resourceType ? { resourceType: deepLink.resourceType } : {}),
      ...(deepLink?.resourceId ? { resourceId: deepLink.resourceId } : {}),
      ...(deepLink?.slug ? { slug: deepLink.slug } : {}),
    };

    const sendResult = await FirebaseService.sendMulticast({
      tokens,
      title,
      body,
      data: fcmData,
    });

    return {
      targetAudience: audience,
      recipientCount: targetUserIds.length,
      tokensTargeted: tokens.length,
      fcmResult: sendResult,
    };
  }

  /**
   * Helper to fetch unread notification count for a user.
   */
  public static async getUnreadCount(userId: string): Promise<number> {
    if (!userId) return 0;
    const userObjId = mongoose.Types.ObjectId.isValid(userId) ? new mongoose.Types.ObjectId(userId) : null;
    if (!userObjId) return 0;

    return Notification.countDocuments({
      $and: [
        { $or: [{ recipient: userObjId }, { recipientType: 'BROADCAST' }] },
        {
          $or: [
            { recipient: userObjId, isRead: false },
            { recipientType: 'BROADCAST', readBy: { $ne: userObjId } },
          ],
        },
      ],
    });
  }
}
