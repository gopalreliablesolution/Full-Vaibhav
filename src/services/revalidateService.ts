import { env } from '../config/env';

export async function triggerRevalidate(tags: string[]): Promise<void> {
  if (!env.frontendUrl || tags.length === 0) return;
  try {
    await fetch(`${env.frontendUrl}/api/revalidate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-revalidate-secret': env.jwtSecret,
      },
      body: JSON.stringify({ tags }),
    });
  } catch {
    // Non-blocking: frontend may not be running during CLI/seed operations
  }
}
