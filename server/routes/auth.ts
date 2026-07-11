/**
 * POST /api/auth/register
 * POST /api/auth/login
 * POST /api/auth/logout
 * GET  /api/auth/me
 * POST /api/auth/refresh   (placeholder — extend with refresh tokens as needed)
 */
import { Router, Request, Response } from 'express';
import { v4 as uuid } from 'uuid';
import bcrypt from 'bcryptjs';
import { body, validationResult } from 'express-validator';
import { users } from '../db/store.js';
import { signToken, requireAuth } from '../middleware/auth.js';
import type { User } from '../types/index.js';

const router = Router();

// Rate limiting store (in-memory for demo)
const loginAttempts = new Map<string, { count: number; resetTime: number }>();
const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes

// Password strength validation
function validatePasswordStrength(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (password.length < 8) {
    errors.push('密码至少需要 8 个字符');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('密码需要包含大写字母');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('密码需要包含小写字母');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('密码需要包含数字');
  }
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('密码需要包含特殊字符');
  }
  
  return { valid: errors.length === 0, errors };
}

const sanitize = (u: User) => {
  const { passwordHash: _, email, ...pub } = u;
  return pub;
};

// POST /api/auth/register
router.post(
  '/register',
  body('username').trim().isLength({ min: 3, max: 30 }),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  body('displayName').optional().trim().isLength({ min: 1, max: 50 }),
  (req: Request, res: Response): void => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ success: false, error: 'Validation failed', details: errors.array() });
      return;
    }

    const { username, email, password, displayName } = req.body as {
      username: string; email: string; password: string; displayName?: string;
    };

    // Password strength validation
    const passwordValidation = validatePasswordStrength(password);
    if (!passwordValidation.valid) {
      res.status(400).json({ success: false, error: 'Password too weak', details: passwordValidation.errors });
      return;
    }

    // Uniqueness checks
    for (const u of users.values()) {
      if (u.email === email) { res.status(409).json({ success: false, error: 'Email already registered' }); return; }
      if (u.username === username) { res.status(409).json({ success: false, error: 'Username taken' }); return; }
    }

    const id = uuid();
    const now = new Date();
    const user: User = {
      id,
      username,
      email,
      passwordHash: bcrypt.hashSync(password, 12),
      displayName: displayName ?? username,
      role: 'user',
      permissions: ['read'],
      emailVerified: false,
      status: 'active',
      failedLoginAttempts: 0,
      createdAt: now,
      updatedAt: now,
      lastSeenAt: now,
      lastLoginAt: now,
      preferences: {
        theme: 'system',
        language: 'zh-CN',
        timezone: 'Asia/Shanghai',
      },
    };
    users.set(id, user);

    const token = signToken({ userId: id, role: user.role });
    res.status(201).json({ success: true, data: { token, user: sanitize(user) } });
  }
);

// POST /api/auth/login
router.post(
  '/login',
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  (req: Request, res: Response): void => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ success: false, error: 'Validation failed', details: errors.array() });
      return;
    }

    const { email, password } = req.body as { email: string; password: string };
    const user = Array.from(users.values()).find(u => u.email === email);

    // Check rate limiting
    const now = Date.now();
    const attempts = loginAttempts.get(email);
    if (attempts && attempts.count >= MAX_ATTEMPTS && attempts.resetTime > now) {
      const remainingTime = Math.ceil((attempts.resetTime - now) / 1000 / 60);
      res.status(429).json({ 
        success: false, 
        error: `Too many failed attempts. Try again in ${remainingTime} minutes.` 
      });
      return;
    }

    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      // Increment failed attempts
      const currentAttempts = attempts?.count || 0;
      loginAttempts.set(email, {
        count: currentAttempts + 1,
        resetTime: now + LOCKOUT_DURATION,
      });

      res.status(401).json({ success: false, error: 'Invalid email or password' });
      return;
    }

    // Check account status
    if (user.status === 'disabled') {
      res.status(403).json({ success: false, error: 'Account is disabled' });
      return;
    }

    if (user.status === 'locked') {
      if (user.lockedUntil && user.lockedUntil.getTime() > now) {
        const remainingTime = Math.ceil((user.lockedUntil.getTime() - now) / 1000 / 60);
        res.status(403).json({ 
          success: false, 
          error: `Account is locked. Try again in ${remainingTime} minutes.` 
        });
        return;
      } else {
        // Auto-unlock if lockout period has passed
        users.set(user.id, { ...user, status: 'active', failedLoginAttempts: 0, lockedUntil: undefined });
      }
    }

    // Clear failed attempts on successful login
    loginAttempts.delete(email);

    // Update login info
    const updatedUser: User = {
      ...user,
      lastSeenAt: new Date(),
      lastLoginAt: new Date(),
      failedLoginAttempts: 0,
      updatedAt: new Date(),
    };
    users.set(user.id, updatedUser);

    const token = signToken({ userId: user.id, role: user.role });
    res.json({ success: true, data: { token, user: sanitize(updatedUser) } });
  }
);

// GET /api/auth/me
router.get('/me', requireAuth, (req: Request, res: Response): void => {
  const user = users.get(req.user!.userId);
  if (!user) { res.status(404).json({ success: false, error: 'User not found' }); return; }
  res.json({ success: true, data: sanitize(user) });
});

// POST /api/auth/logout  (client should discard token; server-side is stateless JWT)
router.post('/logout', requireAuth, (_req: Request, res: Response): void => {
  res.json({ success: true, message: 'Logged out. Discard your token on the client.' });
});

// PUT /api/auth/profile
router.put('/profile', requireAuth, (req: Request, res: Response): void => {
  const user = users.get(req.user!.userId);
  if (!user) { res.status(404).json({ success: false, error: 'User not found' }); return; }

  const { displayName, bio, preferences } = req.body as {
    displayName?: string;
    bio?: string;
    preferences?: Partial<User['preferences']>;
  };

  const updatedUser: User = {
    ...user,
    displayName: displayName ?? user.displayName,
    bio: bio ?? user.bio,
    preferences: preferences ? { ...user.preferences, ...preferences } : user.preferences,
    updatedAt: new Date(),
  };

  users.set(user.id, updatedUser);
  res.json({ success: true, data: sanitize(updatedUser) });
});

// PUT /api/auth/password
router.put('/password', requireAuth, (req: Request, res: Response): void => {
  const user = users.get(req.user!.userId);
  if (!user) { res.status(404).json({ success: false, error: 'User not found' }); return; }

  const { currentPassword, newPassword } = req.body as {
    currentPassword: string;
    newPassword: string;
  };

  if (!bcrypt.compareSync(currentPassword, user.passwordHash)) {
    res.status(400).json({ success: false, error: 'Current password is incorrect' });
    return;
  }

  // Password strength validation
  const passwordValidation = validatePasswordStrength(newPassword);
  if (!passwordValidation.valid) {
    res.status(400).json({ success: false, error: 'Password too weak', details: passwordValidation.errors });
    return;
  }

  const updatedUser: User = {
    ...user,
    passwordHash: bcrypt.hashSync(newPassword, 12),
    updatedAt: new Date(),
  };

  users.set(user.id, updatedUser);
  res.json({ success: true, message: 'Password updated successfully' });
});

export default router;
