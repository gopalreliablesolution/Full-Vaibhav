import mongoose from 'mongoose';
import { env } from './env';
import { logger } from './logger';

export async function connectDatabase(): Promise<void> {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongodbUri);
  logger.info('Connected to MongoDB');
}

export function isDatabaseReady(): boolean {
  return mongoose.connection.readyState === 1;
}
