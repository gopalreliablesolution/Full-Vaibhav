import mongoose from 'mongoose';
import { env } from '../config/env';
import { logger } from '../config/logger';
import { runSeed } from './seed';

async function main() {
  logger.info({ nodeEnv: env.nodeEnv }, 'Running one-command CMS setup & idempotent seed');
  await runSeed();
  await mongoose.disconnect();
  logger.info('Setup complete.');
}

main().catch((err) => {
  logger.error({ err }, 'Setup failed');
  process.exit(1);
});
