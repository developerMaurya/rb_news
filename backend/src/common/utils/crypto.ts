import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;
const SALT_LENGTH = 16;
const TAG_LENGTH = 16;

/**
 * Derives a 32-byte key from the application secret and a salt
 */
const deriveKey = (salt: Buffer): Buffer => {
  const secret =
    process.env.ENCRYPTION_KEY ||
    process.env.JWT_SECRET ||
    'supersecretjwtkeyforjansamvadnewsplatform2026';
  return crypto.pbkdf2Sync(secret, salt, 100000, 32, 'sha256');
};

/**
 * Encrypts sensitive text using AES-256-GCM.
 * Output format: hex string containing salt + iv + authTag + ciphertext
 */
export const encryptCredential = (plaintext: string): string => {
  if (!plaintext) return '';
  
  const salt = crypto.randomBytes(SALT_LENGTH);
  const iv = crypto.randomBytes(IV_LENGTH);
  const key = deriveKey(salt);

  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();

  return Buffer.concat([salt, iv, tag, encrypted]).toString('hex');
};

/**
 * Decrypts AES-256-GCM ciphertext hex string back to plaintext.
 */
export const decryptCredential = (cipherHex: string): string => {
  if (!cipherHex) return '';

  try {
    const buffer = Buffer.from(cipherHex, 'hex');
    if (buffer.length < SALT_LENGTH + IV_LENGTH + TAG_LENGTH) {
      return '';
    }

    const salt = buffer.subarray(0, SALT_LENGTH);
    const iv = buffer.subarray(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
    const tag = buffer.subarray(SALT_LENGTH + IV_LENGTH, SALT_LENGTH + IV_LENGTH + TAG_LENGTH);
    const encryptedText = buffer.subarray(SALT_LENGTH + IV_LENGTH + TAG_LENGTH);

    const key = deriveKey(salt);
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(tag);

    const decrypted = Buffer.concat([decipher.update(encryptedText), decipher.final()]);
    return decrypted.toString('utf8');
  } catch (error) {
    console.error('❌ Failed to decrypt credential');
    return '';
  }
};

/**
 * Mask sensitive credential for safe API responses.
 * Example: "mysecrettoken1234" -> "********1234"
 */
export const maskSecret = (secret: string | undefined): string => {
  if (!secret) return '';
  if (secret.length <= 4) return '****';
  const visible = secret.slice(-4);
  return '*'.repeat(Math.min(secret.length - 4, 8)) + visible;
};
