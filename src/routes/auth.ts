import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { Response, Router } from 'express';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env';
import { AuthRequest, requireAuth } from '../middleware/auth';
import { Role } from '../models/Role';
import { Session } from '../models/Session';
import { User } from '../models/User';
import { buildTotpUri, decryptSecret, encryptSecret, generateTotpSecret, verifyTotpCode } from '../utils/crypto';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  skipSuccessfulRequests: true,
  message: { error: 'Too many login attempts. Please try again later.', code: 'RATE_LIMITED' },
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  totpCode: z.string().optional(),
});

function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function setAuthCookies(res: Response, accessToken: string, refreshToken: string): string {
  const baseOpts = {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSecure ? ('none' as const) : ('lax' as const),
    path: '/',
    ...(env.cookieDomain ? { domain: env.cookieDomain } : {}),
  };

  res.cookie('vs_access_token', accessToken, { ...baseOpts, maxAge: 15 * 60 * 1000 });
  res.cookie('vs_refresh_token', refreshToken, {
    ...baseOpts,
    maxAge: env.jwtRefreshDays * 24 * 60 * 60 * 1000,
  });
  const csrfToken = crypto.randomBytes(24).toString('hex');
  res.cookie('vs_csrf', csrfToken, {
    httpOnly: false,
    secure: env.cookieSecure,
    sameSite: env.cookieSecure ? ('none' as const) : ('lax' as const),
    path: '/',
    maxAge: env.jwtRefreshDays * 24 * 60 * 60 * 1000,
    ...(env.cookieDomain ? { domain: env.cookieDomain } : {}),
  });
  return csrfToken;
}

function clearAuthCookies(res: Response): void {
  const baseOpts = {
    path: '/',
    ...(env.cookieDomain ? { domain: env.cookieDomain } : {}),
  };
  res.clearCookie('vs_access_token', baseOpts);
  res.clearCookie('vs_refresh_token', baseOpts);
  res.clearCookie('vs_csrf', baseOpts);
}

router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const { email, password, totpCode } = loginSchema.parse(req.body);
    const user = await User.findOne({ email: email.toLowerCase(), isActive: true });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      res.status(401).json({ error: 'Invalid credentials', code: 'INVALID_CREDENTIALS' });
      return;
    }

    if (user.twoFactorEnabled) {
      if (!totpCode) {
        res.status(200).json({ requires2fa: true });
        return;
      }
      const secret = decryptSecret(user.totpSecret);
      const isValidTotp = verifyTotpCode(secret, totpCode.trim());
      const recoveryHash = sha256(totpCode.trim());
      const recoveryIdx = user.recoveryCodes.indexOf(recoveryHash);
      if (!isValidTotp && recoveryIdx === -1) {
        res.status(401).json({ error: 'Invalid 2FA code', code: 'INVALID_2FA' });
        return;
      }
      if (recoveryIdx !== -1) {
        user.recoveryCodes.splice(recoveryIdx, 1);
      }
    }

    user.lastLoginAt = new Date();
    await user.save();

    const refreshToken = crypto.randomBytes(40).toString('hex');
    const expiresAt = new Date(Date.now() + env.jwtRefreshDays * 24 * 60 * 60 * 1000);
    const session = await Session.create({
      userId: user._id,
      refreshTokenHash: sha256(refreshToken),
      userAgent: String(req.headers['user-agent'] || ''),
      ip: req.ip || '',
      expiresAt,
    });

    const accessToken = jwt.sign(
      { userId: user.id, email: user.email, roleKey: user.roleKey, sessionId: session.id },
      env.jwtSecret,
      { expiresIn: env.jwtAccessExpiresIn as jwt.SignOptions['expiresIn'] }
    );

    const role = await Role.findOne({ key: user.roleKey }).lean();
    const csrfToken = setAuthCookies(res, accessToken, refreshToken);

    res.json({
      token: accessToken,
      refreshToken,
      csrfToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        roleKey: user.roleKey,
        twoFactorEnabled: user.twoFactorEnabled,
        permissions: role?.permissions || [],
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/refresh', async (req, res, next) => {
  try {
    const rawRefresh =
      (typeof req.cookies?.vs_refresh_token === 'string' && req.cookies.vs_refresh_token) ||
      (typeof req.body?.refreshToken === 'string' && req.body.refreshToken) ||
      '';

    if (!rawRefresh) {
      res.status(401).json({ error: 'Refresh token missing', code: 'UNAUTHORIZED' });
      return;
    }

    const session = await Session.findOne({
      refreshTokenHash: sha256(rawRefresh),
      revokedAt: { $exists: false },
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      clearAuthCookies(res);
      res.status(401).json({ error: 'Invalid or expired session', code: 'SESSION_EXPIRED' });
      return;
    }

    const user = await User.findById(session.userId);
    if (!user || !user.isActive) {
      clearAuthCookies(res);
      res.status(401).json({ error: 'User disabled', code: 'UNAUTHORIZED' });
      return;
    }

    // Rotate refresh token
    const nextRefresh = crypto.randomBytes(40).toString('hex');
    session.refreshTokenHash = sha256(nextRefresh);
    session.expiresAt = new Date(Date.now() + env.jwtRefreshDays * 24 * 60 * 60 * 1000);
    await session.save();

    const accessToken = jwt.sign(
      { userId: user.id, email: user.email, roleKey: user.roleKey, sessionId: session.id },
      env.jwtSecret,
      { expiresIn: env.jwtAccessExpiresIn as jwt.SignOptions['expiresIn'] }
    );

    const csrfToken = setAuthCookies(res, accessToken, nextRefresh);
    res.json({ ok: true, token: accessToken, refreshToken: nextRefresh, csrfToken });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', async (req, res, next) => {
  try {
    const rawRefresh =
      typeof req.cookies?.vs_refresh_token === 'string' ? req.cookies.vs_refresh_token : '';
    if (rawRefresh) {
      await Session.updateOne(
        { refreshTokenHash: sha256(rawRefresh) },
        { $set: { revokedAt: new Date() } }
      );
    }
    clearAuthCookies(res);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const user = await User.findById(req.user?.userId).select(
      '-passwordHash -totpSecret -recoveryCodes -passwordResetTokenHash'
    );
    if (!user) {
      res.status(404).json({ error: 'User not found', code: 'NOT_FOUND' });
      return;
    }
    const role = await Role.findOne({ key: user.roleKey }).lean();
    res.json({ user, permissions: role?.permissions || [] });
  } catch (err) {
    next(err);
  }
});

router.get('/sessions', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const sessions = await Session.find({
      userId: req.user?.userId,
      revokedAt: { $exists: false },
      expiresAt: { $gt: new Date() },
    })
      .select('-refreshTokenHash')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ sessions });
  } catch (err) {
    next(err);
  }
});

router.delete('/sessions/:id', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    await Session.updateOne(
      { _id: req.params.id, userId: req.user?.userId },
      { $set: { revokedAt: new Date() } }
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post('/2fa/setup', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const user = await User.findById(req.user?.userId);
    if (!user) {
      res.status(404).json({ error: 'User not found', code: 'NOT_FOUND' });
      return;
    }
    const secret = generateTotpSecret();
    const otpauthUrl = buildTotpUri(user.email, 'Vaibhav Silks Admin', secret);
    user.totpSecret = encryptSecret(secret);
    await user.save();
    res.json({ secret, otpauthUrl });
  } catch (err) {
    next(err);
  }
});

router.post('/2fa/enable', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const { code } = z.object({ code: z.string().min(6) }).parse(req.body);
    const user = await User.findById(req.user?.userId);
    if (!user || !user.totpSecret) {
      res.status(400).json({ error: '2FA setup not initialized', code: 'BAD_REQUEST' });
      return;
    }
    const secret = decryptSecret(user.totpSecret);
    if (!verifyTotpCode(secret, code.trim())) {
      res.status(400).json({ error: 'Invalid verification code', code: 'INVALID_2FA' });
      return;
    }
    const plainCodes = Array.from({ length: 6 }, () =>
      crypto.randomBytes(4).toString('hex').toUpperCase()
    );
    user.twoFactorEnabled = true;
    user.recoveryCodes = plainCodes.map(sha256);
    await user.save();
    res.json({ ok: true, recoveryCodes: plainCodes });
  } catch (err) {
    next(err);
  }
});

router.post('/2fa/disable', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const { password } = z.object({ password: z.string().min(6) }).parse(req.body);
    const user = await User.findById(req.user?.userId);
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      res.status(401).json({ error: 'Invalid password', code: 'INVALID_CREDENTIALS' });
      return;
    }
    user.twoFactorEnabled = false;
    user.totpSecret = '';
    user.recoveryCodes = [];
    await user.save();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
