import { NextFunction, Request, Response } from 'express';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Double-submit CSRF protection for cookie-authenticated mutations.
 * Skips requests authenticated via explicit Bearer header (non-cookie API clients).
 */
export function requireCsrf(req: Request, res: Response, next: NextFunction): void {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    next();
    return;
  }

  const hasAuthCookie = Boolean(req.cookies?.vs_access_token || req.cookies?.vs_refresh_token);
  if (!hasAuthCookie) {
    next();
    return;
  }

  const csrfCookie = req.cookies?.vs_csrf;
  const csrfHeader = req.headers['x-csrf-token'];
  if (!csrfCookie || typeof csrfHeader !== 'string' || csrfCookie !== csrfHeader) {
    res.status(403).json({ error: 'Invalid or missing CSRF token', code: 'CSRF_INVALID' });
    return;
  }

  next();
}
