import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getMessaging, Messaging, MulticastMessage } from 'firebase-admin/messaging';
import { PlatformSettings } from '../../modules/system/platformSettings.model';
import { decryptCredential } from '../utils/crypto';
import { DeviceToken } from '../../modules/notifications/deviceToken.model';
import { firebaseApp } from '../../config/firebase.config';

export interface FcmPayload {
  tokens: string[];
  title: string;
  body: string;
  data?: Record<string, string>;
  imageUrl?: string;
}

export class FirebaseService {
  private static appInitialized = false;

  /**
   * Initializes Firebase Admin SDK from firebaseApp or encrypted PlatformSettings.
   */
  public static async getMessagingInstance(): Promise<Messaging | null> {
    try {
      if (firebaseApp) {
        return getMessaging(firebaseApp);
      }

      if (this.appInitialized && getApps().length > 0) {
        return getMessaging();
      }

      const setting = await PlatformSettings.findOne({ key: 'firebase' });
      if (!setting || !setting.isConfigured) {
        return null;
      }

      const publicConfig = setting.publicConfig || {};
      const encrypted = setting.encryptedCredentials || {};

      const projectId = (publicConfig.projectId as string) || process.env.FIREBASE_PROJECT_ID;
      const clientEmail = (publicConfig.clientEmail as string) || process.env.FIREBASE_CLIENT_EMAIL;
      const rawPrivateKey = encrypted.privateKey
        ? decryptCredential(encrypted.privateKey)
        : process.env.FIREBASE_PRIVATE_KEY;

      if (!projectId || !clientEmail || !rawPrivateKey) {
        return null;
      }

      const privateKey = rawPrivateKey.replace(/\\n/g, '\n');

      if (getApps().length === 0) {
        initializeApp({
          credential: cert({
            projectId,
            clientEmail,
            privateKey,
          }),
        });
      }

      this.appInitialized = true;
      return getMessaging();
    } catch (error) {
      console.warn('⚠️ Firebase Admin SDK initialization failed:', (error as Error).message);
      return null;
    }
  }

  /**
   * Safe Firebase Admin SDK health check test handler.
   */
  public static async testConnection() {
    const setting = await PlatformSettings.findOne({ key: 'firebase' });
    const isConfigured = Boolean(setting?.isConfigured || firebaseApp);
    const messaging = await this.getMessagingInstance();
    const isConnected = Boolean(messaging);

    return {
      configured: isConfigured,
      connected: isConnected,
      projectId: setting?.publicConfig?.projectId || 'mczen-1b854',
    };
  }

  /**
   * Sends multicast push notifications in batches of 500 to FCM device tokens.
   */
  public static async sendMulticast(payload: FcmPayload) {
    const { tokens, title, body, data = {}, imageUrl } = payload;
    if (!tokens || tokens.length === 0) {
      return { successCount: 0, failureCount: 0, invalidTokens: [] };
    }

    const messaging = await this.getMessagingInstance();
    if (!messaging) {
      console.warn('⚠️ Firebase messaging service is not configured. FCM push skipped.');
      return { successCount: 0, failureCount: tokens.length, invalidTokens: [], mocked: true };
    }

    const invalidTokens: string[] = [];
    let successCount = 0;
    let failureCount = 0;

    // FCM Multicast batching cap: max 500 tokens per batch
    const batchSize = 500;
    for (let i = 0; i < tokens.length; i += batchSize) {
      const batchTokens = tokens.slice(i, i + batchSize);
      const message: MulticastMessage = {
        tokens: batchTokens,
        notification: {
          title,
          body,
          imageUrl: imageUrl || undefined,
        },
        data,
      };

      try {
        const response = await messaging.sendEachForMulticast(message);
        successCount += response.successCount;
        failureCount += response.failureCount;

        response.responses.forEach((resp: any, idx: number) => {
          if (!resp.success && resp.error) {
            const errCode = resp.error.code;
            if (
              errCode === 'messaging/invalid-registration-token' ||
              errCode === 'messaging/registration-token-not-registered'
            ) {
              invalidTokens.push(batchTokens[idx]);
            }
          }
        });
      } catch (err) {
        console.error('❌ FCM Multicast batch send error:', (err as Error).message);
        failureCount += batchTokens.length;
      }
    }

    // Deactivate invalid tokens asynchronously
    if (invalidTokens.length > 0) {
      this.cleanupInvalidTokens(invalidTokens).catch(() => {});
    }

    return { successCount, failureCount, invalidTokens };
  }

  /**
   * Deactivates invalid or unregistered device tokens in DB.
   */
  public static async cleanupInvalidTokens(tokens: string[]) {
    if (!tokens || tokens.length === 0) return;
    await DeviceToken.updateMany({ token: { $in: tokens } }, { $set: { isActive: false } });
  }
}
