import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const isProd = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test' || Boolean(process.env.VITEST);

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  FRONTEND_URL: z.string().url().default('http://localhost:3000'),
  MONGODB_URI: isProd
    ? z.string().min(1, 'MONGODB_URI is required in production')
    : z.string().default('mongodb://127.0.0.1:27017/vaibhav_silks'),
  JWT_SECRET: isProd
    ? z.string().min(32, 'JWT_SECRET must be at least 32 characters in production')
    : z.string().min(16).default(isTest ? 'test-only-jwt-secret-key-32-chars!!' : 'local-dev-jwt-secret-key-32-chars!'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_DAYS: z.coerce.number().int().min(1).max(90).default(7),
  REVALIDATE_SECRET: isProd
    ? z.string().min(24, 'REVALIDATE_SECRET must be at least 24 characters in production')
    : z.string().min(12).default(isTest ? 'test-revalidate-secret-24!' : 'local-dev-revalidate-secret!'),
  ENCRYPTION_KEY: isProd
    ? z.string().min(32, 'ENCRYPTION_KEY must be at least 32 characters in production')
    : z.string().min(32).default('local-dev-encryption-key-32-chars!!'),
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((v) => (v !== undefined ? v === 'true' : isProd)),
  COOKIE_DOMAIN: z.string().optional().default(''),
  UPLOAD_DIR: z.string().default('uploads'),
  MAX_UPLOAD_MB: z.coerce.number().int().min(1).max(100).default(10),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default(isTest ? 'silent' : 'info'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('[ENV] Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = {
  port: parsed.data.PORT,
  nodeEnv: parsed.data.NODE_ENV,
  frontendUrl: parsed.data.FRONTEND_URL,
  mongodbUri: parsed.data.MONGODB_URI,
  jwtSecret: parsed.data.JWT_SECRET,
  jwtAccessExpiresIn: parsed.data.JWT_ACCESS_EXPIRES_IN,
  jwtRefreshDays: parsed.data.JWT_REFRESH_DAYS,
  revalidateSecret: parsed.data.REVALIDATE_SECRET,
  encryptionKey: parsed.data.ENCRYPTION_KEY,
  cookieSecure: parsed.data.COOKIE_SECURE,
  cookieDomain: parsed.data.COOKIE_DOMAIN,
  uploadDir: parsed.data.UPLOAD_DIR,
  maxUploadMb: parsed.data.MAX_UPLOAD_MB,
  logLevel: parsed.data.LOG_LEVEL,
};
