import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/vaibhav_silks',
  jwtSecret: process.env.JWT_SECRET || 'dev-insecure-secret-change-in-prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpSecure: process.env.SMTP_SECURE === 'true',
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  emailFromInfo: process.env.EMAIL_FROM_INFO || 'info@vaibhavsilks.com',
  emailReplyTo: process.env.EMAIL_REPLY_TO || 'sales@vaibhavsilks.com',
  emailNotifyTo: (process.env.EMAIL_NOTIFY_TO || 'sales@vaibhavsilks.com,vaibhav@vaibhavsilks.com')
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean),
  uploadDir: process.env.UPLOAD_DIR || 'uploads',
  maxUploadMb: Number(process.env.MAX_UPLOAD_MB || 10),
};
