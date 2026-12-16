import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { PermissionAction, Role } from '../models/Role';

export interface AuthPayload {
  userId: string;
  email: string;
  roleKey: string;
  sessionId?: string;
}

export interface AuthRequest extends Request {
  user?: AuthPayload;
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  const bearerToken = header && header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const cookieToken = typeof req.cookies?.vs_access_token === 'string' ? req.cookies.vs_access_token : '';
  const token = bearerToken || cookieToken;

  if (!token) {
    res.status(401).json({ error: 'Authentication required', code: 'UNAUTHORIZED' });
    return;
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as AuthPayload;
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token', code: 'TOKEN_INVALID' });
  }
}

export function can(resource: string, action: PermissionAction) {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user?.roleKey) {
        res.status(403).json({ error: 'Insufficient permissions', code: 'FORBIDDEN' });
        return;
      }

      const role = await Role.findOne({ key: req.user.roleKey }).lean();
      if (!role) {
        res.status(403).json({ error: 'Role not found', code: 'FORBIDDEN' });
        return;
      }

      const allowed = role.permissions.some(
        (p) =>
          (p.resource === '*' || p.resource === resource) &&
          p.actions.includes(action)
      );

      if (!allowed) {
        res.status(403).json({
          error: `Permission denied: ${action} on ${resource}`,
          code: 'FORBIDDEN',
        });
        return;
      }

      next();
    } catch (err) {
      next(err);
    }
  };
}
