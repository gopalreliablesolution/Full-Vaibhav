import path from 'path';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { isDatabaseReady } from './config/db';
import { env } from './config/env';
import { httpLogger } from './config/logger';
import { requireCsrf } from './middleware/csrf';
import { errorHandler } from './middleware/errorHandler';
import adminRoutes from './routes/admin';
import authRoutes from './routes/auth';
import enquiryRoutes from './routes/enquiries';
import publicRoutes from './routes/public';

export function createApp() {
  const app = express();

  app.use(httpLogger);
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(compression());
  const allowedOrigins = new Set(
    [
      env.frontendUrl,
      'https://full-vaibhav.vercel.app',
      'https://vaibhav-silks.vercel.app',
      'http://localhost:3000',
    ].filter(Boolean)
  );
  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin || allowedOrigins.has(origin)) cb(null, true);
        else cb(null, false);
      },
      credentials: true,
    })
  );
  app.use(cookieParser());
  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(requireCsrf);

  app.use(
    '/uploads',
    express.static(path.resolve(process.cwd(), env.uploadDir), {
      setHeaders: (res, filePath) => {
        if (filePath.toLowerCase().endsWith('.pdf')) {
          res.setHeader('Content-Disposition', 'attachment');
        }
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'vaibhav-silks-backend', timestamp: new Date().toISOString() });
  });

  app.get('/ready', (_req, res) => {
    if (!isDatabaseReady()) {
      res.status(503).json({ status: 'not_ready' });
      return;
    }
    res.json({ status: 'ready' });
  });

  for (const prefix of ['/api/v1', '/api']) {
    app.use(`${prefix}/auth`, authRoutes);
    app.use(`${prefix}/public`, publicRoutes);
    app.use(`${prefix}/enquiries`, enquiryRoutes);
    app.use(`${prefix}/admin`, adminRoutes);
  }

  app.use(errorHandler);
  return app;
}
