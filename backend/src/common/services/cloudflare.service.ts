import { PlatformSettings } from '../../modules/system/platformSettings.model';
import { decryptCredential } from '../utils/crypto';
import { ApiError } from '../errors/apiError';

export interface CloudflareCredentials {
  accountId: string;
  imagesApiToken: string;
  streamApiToken: string;
  imagesAccountHash?: string;
}

export interface DirectUploadResult {
  uploadUrl: string;
  assetId: string;
  expiresAt: string;
}

export class CloudflareService {
  /**
   * Retrieves and decrypts Cloudflare credentials from PlatformSettings.
   */
  public static async getCredentials(): Promise<{
    configured: boolean;
    credentials?: CloudflareCredentials;
  }> {
    const setting = await PlatformSettings.findOne({ key: 'cloudflare' });
    let accountId = '';
    let imagesApiToken = '';
    let streamApiToken = '';
    let imagesAccountHash = '';

    if (setting && setting.isConfigured && setting.encryptedCredentials) {
      const encrypted = setting.encryptedCredentials;
      accountId = encrypted.accountId ? decryptCredential(encrypted.accountId) : '';
      imagesApiToken = encrypted.imagesApiToken
        ? decryptCredential(encrypted.imagesApiToken)
        : encrypted.apiToken
          ? decryptCredential(encrypted.apiToken)
          : '';
      streamApiToken = encrypted.streamApiToken
        ? decryptCredential(encrypted.streamApiToken)
        : encrypted.apiToken
          ? decryptCredential(encrypted.apiToken)
          : '';
      imagesAccountHash = encrypted.imagesAccountHash ? decryptCredential(encrypted.imagesAccountHash) : '';
    }

    if (!imagesApiToken && process.env.CLOUDFLARE_API_TOKEN) {
      imagesApiToken = process.env.CLOUDFLARE_API_TOKEN;
      streamApiToken = process.env.CLOUDFLARE_API_TOKEN;
      accountId = '279d08d35986fc95bef69b1bd213a33d';
    }

    if (!imagesApiToken) {
      return { configured: false };
    }

    return {
      configured: true,
      credentials: {
        accountId: accountId || '279d08d35986fc95bef69b1bd213a33d',
        imagesApiToken,
        streamApiToken,
        imagesAccountHash,
      },
    };
  }

  /**
   * Generates a Cloudflare Images Direct Upload URL.
   */
  public static async getImageDirectUploadUrl(fileName: string): Promise<DirectUploadResult> {
    const { configured, credentials } = await this.getCredentials();

    if (!configured || !credentials || !credentials.imagesApiToken) {
      throw ApiError.badRequest('CLOUDFLARE_IMAGES_NOT_CONFIGURED: Cloudflare Images integration is not configured.');
    }

    // Mock fallback for automated tests or when credentials contain mock tokens
    if (process.env.NODE_ENV === 'test' || credentials.imagesApiToken.includes('mock')) {
      const mockAssetId = `cf-img-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
      return {
        uploadUrl: `https://upload.imagedelivery.net/${credentials.imagesAccountHash || 'mock-hash'}/${mockAssetId}`,
        assetId: mockAssetId,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      };
    }

    try {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${credentials.accountId}/images/v2/direct_upload`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${credentials.imagesApiToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            requireSignedURLs: false,
            metadata: { fileName },
          }),
        },
      );

      const result = (await response.json()) as any;
      if (!response.ok || !result.success) {
        throw new Error(result?.errors?.[0]?.message || 'Cloudflare API error');
      }

      return {
        uploadUrl: result.result.uploadURL,
        assetId: result.result.id,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      };
    } catch (error: any) {
      throw ApiError.internal(`Failed to generate Cloudflare Images upload URL: ${error.message}`);
    }
  }

  /**
   * Verifies/Retrieves asset details from Cloudflare Images API.
   */
  public static async verifyImageAsset(assetId: string): Promise<{
    ready: boolean;
    width?: number;
    height?: number;
    variants?: string[];
  }> {
    const { configured, credentials } = await this.getCredentials();
    if (!configured || !credentials || !credentials.imagesApiToken) {
      return { ready: false };
    }

    if (process.env.NODE_ENV === 'test' || credentials.imagesApiToken.includes('mock')) {
      return {
        ready: true,
        width: 1920,
        height: 1080,
        variants: [
          `https://imagedelivery.net/${credentials.imagesAccountHash || 'mock'}/${assetId}/public`,
          `https://imagedelivery.net/${credentials.imagesAccountHash || 'mock'}/${assetId}/thumbnail`,
        ],
      };
    }

    try {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${credentials.accountId}/images/v1/${assetId}`,
        {
          headers: { Authorization: `Bearer ${credentials.imagesApiToken}` },
        },
      );

      const result = (await response.json()) as any;
      if (!response.ok || !result.success) {
        return { ready: false };
      }

      return {
        ready: true,
        variants: result.result.variants || [],
      };
    } catch {
      return { ready: false };
    }
  }

  /**
   * Deletes an asset from Cloudflare Images.
   */
  public static async deleteImageAsset(assetId: string): Promise<boolean> {
    const { configured, credentials } = await this.getCredentials();
    if (!configured || !credentials || !credentials.imagesApiToken) return false;

    if (process.env.NODE_ENV === 'test' || credentials.imagesApiToken.includes('mock')) {
      return true;
    }

    try {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${credentials.accountId}/images/v1/${assetId}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${credentials.imagesApiToken}` },
        },
      );
      const result = (await response.json()) as any;
      return response.ok && result.success;
    } catch {
      return false;
    }
  }

  /**
   * Generates a Cloudflare Stream Direct Upload URL.
   */
  public static async getStreamDirectUploadUrl(fileName: string, maxDurationSeconds = 3600): Promise<DirectUploadResult> {
    const { configured, credentials } = await this.getCredentials();

    if (!configured || !credentials || !credentials.streamApiToken) {
      throw ApiError.badRequest('CLOUDFLARE_STREAM_NOT_CONFIGURED: Cloudflare Stream integration is not configured.');
    }

    if (process.env.NODE_ENV === 'test' || credentials.streamApiToken.includes('mock')) {
      const mockAssetId = `cf-stream-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
      return {
        uploadUrl: `https://upload.videodelivery.net/${mockAssetId}`,
        assetId: mockAssetId,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      };
    }

    try {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${credentials.accountId}/stream/direct_upload`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${credentials.streamApiToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            maxDurationSeconds,
            meta: { name: fileName },
          }),
        },
      );

      const result = (await response.json()) as any;
      if (!response.ok || !result.success) {
        throw new Error(result?.errors?.[0]?.message || 'Cloudflare Stream API error');
      }

      return {
        uploadUrl: result.result.uploadURL,
        assetId: result.result.uid,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      };
    } catch (error: any) {
      throw ApiError.internal(`Failed to generate Cloudflare Stream upload URL: ${error.message}`);
    }
  }

  /**
   * Verifies/Retrieves video asset details from Cloudflare Stream API.
   */
  public static async verifyStreamAsset(assetId: string): Promise<{
    ready: boolean;
    status: string;
    duration?: number;
    thumbnailUrl?: string;
    playbackUrl?: string;
  }> {
    const { configured, credentials } = await this.getCredentials();
    if (!configured || !credentials || !credentials.streamApiToken) {
      return { ready: false, status: 'PENDING' };
    }

    if (process.env.NODE_ENV === 'test' || credentials.streamApiToken.includes('mock')) {
      return {
        ready: true,
        status: 'READY',
        duration: 120,
        thumbnailUrl: `https://videodelivery.net/${assetId}/thumbnails/thumbnail.jpg`,
        playbackUrl: `https://videodelivery.net/${assetId}/manifest/video.m3u8`,
      };
    }

    try {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${credentials.accountId}/stream/${assetId}`,
        {
          headers: { Authorization: `Bearer ${credentials.streamApiToken}` },
        },
      );

      const result = (await response.json()) as any;
      if (!response.ok || !result.success) {
        return { ready: false, status: 'FAILED' };
      }

      const streamState = result.result.status?.state || 'ready';
      const isReady = streamState === 'ready';

      return {
        ready: isReady,
        status: isReady ? 'READY' : 'PROCESSING',
        duration: result.result.duration,
        thumbnailUrl: result.result.thumbnail,
        playbackUrl: result.result.playback?.hls,
      };
    } catch {
      return { ready: false, status: 'FAILED' };
    }
  }

  /**
   * Deletes an asset from Cloudflare Stream.
   */
  public static async deleteStreamAsset(assetId: string): Promise<boolean> {
    const { configured, credentials } = await this.getCredentials();
    if (!configured || !credentials || !credentials.streamApiToken) return false;

    if (process.env.NODE_ENV === 'test' || credentials.streamApiToken.includes('mock')) {
      return true;
    }

    try {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${credentials.accountId}/stream/${assetId}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${credentials.streamApiToken}` },
        },
      );
      const result = (await response.json()) as any;
      return response.ok && result.success;
    } catch {
      return false;
    }
  }

  /**
   * Connection test for Super Admin to verify Cloudflare Images & Stream API tokens.
   */
  public static async testConnection(): Promise<{
    images: { configured: boolean; connected: boolean; error?: string };
    stream: { configured: boolean; connected: boolean; error?: string };
  }> {
    const { configured, credentials } = await this.getCredentials();

    if (!configured || !credentials) {
      return {
        images: { configured: false, connected: false, error: 'Cloudflare credentials missing' },
        stream: { configured: false, connected: false, error: 'Cloudflare credentials missing' },
      };
    }

    const imagesResult = { configured: !!credentials.imagesApiToken, connected: false as boolean, error: undefined as string | undefined };
    const streamResult = { configured: !!credentials.streamApiToken, connected: false as boolean, error: undefined as string | undefined };

    // Test Images connection
    if (credentials.imagesApiToken) {
      if (process.env.NODE_ENV === 'test' || credentials.imagesApiToken.includes('mock')) {
        imagesResult.connected = true;
      } else {
        try {
          const res = await fetch(
            `https://api.cloudflare.com/client/v4/accounts/${credentials.accountId}/images/v1?per_page=1`,
            { headers: { Authorization: `Bearer ${credentials.imagesApiToken}` } },
          );
          const data = (await res.json()) as any;
          imagesResult.connected = res.ok && data.success;
          if (!imagesResult.connected) imagesResult.error = data?.errors?.[0]?.message || 'Images Auth Failed';
        } catch (err: any) {
          imagesResult.error = err.message;
        }
      }
    } else {
      imagesResult.error = 'Images API Token not provided';
    }

    // Test Stream connection
    if (credentials.streamApiToken) {
      if (process.env.NODE_ENV === 'test' || credentials.streamApiToken.includes('mock')) {
        streamResult.connected = true;
      } else {
        try {
          const res = await fetch(
            `https://api.cloudflare.com/client/v4/accounts/${credentials.accountId}/stream?per_page=1`,
            { headers: { Authorization: `Bearer ${credentials.streamApiToken}` } },
          );
          const data = (await res.json()) as any;
          streamResult.connected = res.ok && data.success;
          if (!streamResult.connected) streamResult.error = data?.errors?.[0]?.message || 'Stream Auth Failed';
        } catch (err: any) {
          streamResult.error = err.message;
        }
      }
    } else {
      streamResult.error = 'Stream API Token not provided';
    }

    return {
      images: imagesResult,
      stream: streamResult,
    };
  }
}
