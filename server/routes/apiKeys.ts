import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { v4 as uuid } from 'uuid';
import { apiKeys, apiKeyLogs } from '../db/store.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import type { ApiKey, ApiKeyPermission, ApiKeyStatus } from '../types/index.js';

const router = Router();

// Secure key hashing helper
const hashKey = (key: string) => crypto.createHash('sha256').update(key).digest('hex');

/**
 * POST /api/api-keys
 * Create a new API Key. Admin role required.
 */
router.post('/', requireAuth, requireRole('admin'), (req: Request, res: Response): void => {
  const { name, description, permissions, expirationDays, environment } = req.body as {
    name: string;
    description: string;
    permissions: ApiKeyPermission[];
    expirationDays?: number; // undefined or null means Never
    environment: 'live' | 'test';
  };

  if (!name || !environment) {
     res.status(400).json({ success: false, error: 'Name and environment are required' });
     return;
  }

  // 1. Generate cryptographically secure key
  // 32 random bytes = 64 hex characters
  const randomSecret = crypto.randomBytes(32).toString('hex');
  const rawKey = `rk_${environment}_${randomSecret}`;
  const keyHash = hashKey(rawKey);
  const prefix = `rk_${environment}_${randomSecret.substring(0, 4)}`;

  // 2. Compute expiration date
  let expiresAt: Date | null = null;
  if (expirationDays) {
    expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expirationDays);
  }

  const id = `key_${uuid().substring(0, 8)}`;
  const apiKey: ApiKey = {
    id,
    name,
    description: description || '',
    keyHash,
    prefix,
    permissions: permissions || ['read:questions'],
    environment,
    createdAt: new Date(),
    expiresAt,
    lastUsed: null,
    requestCount: 0,
    status: 'active',
  };

  apiKeys.set(id, apiKey);

  // Return the raw key ONCE
  res.status(201).json({
    success: true,
    data: {
      apiKey,
      rawKey // Exposed only once here
    }
  });
});

/**
 * GET /api/api-keys
 * Get all API keys (without sensitive hashes). Admin role required.
 */
router.get('/', requireAuth, requireRole('admin'), (req: Request, res: Response) => {
  const env = req.query.environment as 'live' | 'test' | undefined;
  let keys = Array.from(apiKeys.values());
  
  if (env) {
    keys = keys.filter(k => k.environment === env);
  }

  // Sanitize key hashes out before returning
  const sanitized = keys.map(({ keyHash, ...rest }) => rest);

  res.json({
    success: true,
    data: sanitized
  });
});

/**
 * PUT /api/api-keys/:id/status
 * Toggle key status (active/disabled). Admin role required.
 */
router.put('/:id/status', requireAuth, requireRole('admin'), (req: Request, res: Response): void => {
  const { status } = req.body as { status: ApiKeyStatus };
  const key = apiKeys.get(req.params.id as string);

  if (!key) {
    res.status(404).json({ success: false, error: 'API key not found' });
    return;
  }

  if (!['active', 'disabled', 'expired'].includes(status)) {
    res.status(400).json({ success: false, error: 'Invalid status' });
    return;
  }

  key.status = status;
  apiKeys.set(key.id, key);

  res.json({
    success: true,
    data: { id: key.id, status: key.status }
  });
});

/**
 * POST /api/api-keys/:id/regenerate
 * Re-generate a key (deletes old hash, generates new raw key and hash). Admin role required.
 */
router.post('/:id/regenerate', requireAuth, requireRole('admin'), (req: Request, res: Response): void => {
  const key = apiKeys.get(req.params.id as string);

  if (!key) {
    res.status(404).json({ success: false, error: 'API key not found' });
    return;
  }

  // Generate new secret token
  const randomSecret = crypto.randomBytes(32).toString('hex');
  const rawKey = `rk_${key.environment}_${randomSecret}`;
  
  // Update fields
  key.keyHash = hashKey(rawKey);
  key.prefix = `rk_${key.environment}_${randomSecret.substring(0, 4)}`;
  key.createdAt = new Date(); // Reset creation time
  key.status = 'active';

  apiKeys.set(key.id, key);

  res.json({
    success: true,
    data: {
      apiKey: {
        id: key.id,
        name: key.name,
        prefix: key.prefix,
        status: key.status,
        createdAt: key.createdAt
      },
      rawKey // Show raw key once again
    }
  });
});

/**
 * DELETE /api/api-keys/:id
 * Delete an API key permanently. Admin role required.
 */
router.delete('/:id', requireAuth, requireRole('admin'), (req: Request, res: Response): void => {
  const keyExists = apiKeys.has(req.params.id as string);

  if (!keyExists) {
    res.status(404).json({ success: false, error: 'API key not found' });
    return;
  }

  apiKeys.delete(req.params.id as string);
  res.json({
    success: true,
    message: 'API key deleted successfully'
  });
});

/**
 * GET /api/api-keys/logs
 * Retrieve audit logs for API calls. Admin role required.
 */
router.get('/logs', requireAuth, requireRole('admin'), (req: Request, res: Response) => {
  const apiKeyId = req.query.apiKeyId as string | undefined;
  let logs = apiKeyLogs;

  if (apiKeyId) {
    logs = logs.filter(l => l.apiKeyId === apiKeyId);
  }

  res.json({
    success: true,
    data: logs
  });
});

export default router;
