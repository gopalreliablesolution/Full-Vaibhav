import { env } from '../config/env';
import { logger } from '../config/logger';

export async function triggerRevalidate(tags: string[]): Promise<void> {
  if (!env.frontendUrl || !env.revalidateSecret || tags.length === 0) return;
  try {
    await fetch(`${env.frontendUrl}/api/revalidate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-revalidate-secret': env.revalidateSecret,
      },
      body: JSON.stringify({ tags }),
    });
  } catch (err) {
    logger.debug({ err, tags }, 'Non-blocking ISR revalidation ping skipped');
  }
}
