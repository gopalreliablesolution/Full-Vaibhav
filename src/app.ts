import path from 'path';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import adminRoutes from './routes/admin';
import authRoutes from './routes/auth';
import enquiryRoutes from './routes/enquiries';
import publicRoutes from './routes/public';

export function createApp() {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      origin: env.frontendUrl,
      credentials: true,
    })
  );
  app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.use('/uploads', express.static(path.resolve(process.cwd(), env.uploadDir)));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'vaibhav-silks-backend', timestamp: new Date().toISOString() });
  });

  // v1 API routes + legacy /api aliases
  for (const prefix of ['/api/v1', '/api']) {
    app.use(`${prefix}/auth`, authRoutes);
    app.use(`${prefix}/public`, publicRoutes);
    app.use(`${prefix}/enquiries`, enquiryRoutes);
    app.use(`${prefix}/admin`, adminRoutes);
  }

  app.use(errorHandler);
  return app;
}
