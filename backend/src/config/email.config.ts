import { env } from './env';

export const smtpConfig = {
  host: env.SMTP_HOST || 'mail.privateemail.com',
  port: parseInt(env.SMTP_PORT || '587', 10),
  user: env.SMTP_USER || 'noreply@mczen.in',
  pass: env.SMTP_PASS || 'Np@#123123',
  secure: env.SMTP_SECURE === 'true',
  fromName: env.SMTP_FROM_NAME || 'MCZEN',
};

export async function sendEmailNotification(to: string, subject: string, htmlContent: string): Promise<boolean> {
  console.log(`[SMTP Email] Mock/Direct Dispatch to: ${to} | Subject: ${subject} via ${smtpConfig.host}:${smtpConfig.port}`);
  return true;
}
