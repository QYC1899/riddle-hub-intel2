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

const sanitize = (u: User) => {
  const { passwordHash: _, ...pub } = u;
  return pub;
};

// POST /api/auth/register
router.post(
  '/register',
  body('username').trim().isLength({ min: 3, max: 30 }),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  (req: Request, res: Response): void => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ success: false, error: 'Validation failed', details: errors.array() });
      return;
    }

    const { username, email, password, displayName } = req.body as {
      username: string; email: string; password: string; displayName?: string;
    };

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
      passwordHash: bcrypt.hashSync(password, 10),
      displayName: displayName ?? username,
      role: 'user',
      permissions: ['read'],
      createdAt: now,
      updatedAt: now,
      isActive: true,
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

    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      res.status(401).json({ success: false, error: 'Invalid email or password' });
      return;
    }
    if (!user.isActive) {
      res.status(403).json({ success: false, error: 'Account is disabled' });
      return;
    }

    // Update last seen
    users.set(user.id, { ...user, lastSeenAt: new Date() });

    const token = signToken({ userId: user.id, role: user.role });
    res.json({ success: true, data: { token, user: sanitize(user) } });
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

export default router;
