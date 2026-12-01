import { createApp } from './app';
import { connectDatabase } from './config/db';
import { env } from './config/env';

async function bootstrap() {
  await connectDatabase();
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[API] Vaibhav Silks Backend running on http://localhost:${env.port}`);
  });
}

bootstrap().catch((err) => {
  console.error('[Startup Error]', err);
  process.exit(1);
});
