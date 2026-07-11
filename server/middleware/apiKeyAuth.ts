import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { v4 as uuid } from 'uuid';
import { apiKeys, apiKeyLogs } from '../db/store.js';
import type { ApiKeyPermission, ApiKey } from '../types/index.js';

// Simple in-memory rate limit store
// Key: apiKeyId, Value: { count: number; resetTime: number }
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const RATE_LIMIT_MAX = 1000; // 1000 requests per hour

/**
 * Express middleware to authenticate requests using an API Key.
 * Supports:
 * - Header Method: `X-API-Key: rk_live_xxxxxxxx`
 * - Bearer Token Method: `Authorization: Bearer rk_live_xxxxxxxx`
 *
 * Verifies key presence, hashes it via SHA-256, matches the database,
 * validates key status (active, expired), checks required permissions,
 * counts rate limits (1000 req/hr), and logs the request details on finish.
 */
export function apiKeyAuth(requiredPermission?: ApiKeyPermission) {
  return (req: Request, res: Response, next: NextFunction): void => {
    let rawKey: string | undefined;

    // 1. Extract API Key from Header Method
    const headerKey = req.headers['x-api-key'];
    if (typeof headerKey === 'string') {
      rawKey = headerKey;
    }

    // 2. Extract API Key from Bearer Token Method (Authorization: Bearer rk_...)
    const authHeader = req.headers.authorization;
    if (!rawKey && authHeader?.startsWith('Bearer ')) {
      rawKey = authHeader.slice(7);
    }

    if (!rawKey) {
      res.status(401).json({
        success: false,
        error: 'Authentication required. Provide an API key via X-API-Key header or Authorization Bearer token.'
      });
      return;
    }

    // 3. Hash key using SHA-256 and lookup in store
    const hashed = crypto.createHash('sha256').update(rawKey).digest('hex');
    const apiKey = Array.from(apiKeys.values()).find(k => k.keyHash === hashed);

    if (!apiKey) {
      res.status(401).json({
        success: false,
        error: 'Invalid API key.'
      });
      return;
    }

    // 4. Check status
    if (apiKey.status === 'disabled') {
      res.status(403).json({
        success: false,
        error: 'API key is disabled.'
      });
      return;
    }

    // 5. Check expiration
    const now = new Date();
    if (apiKey.expiresAt && now > apiKey.expiresAt) {
      apiKey.status = 'expired';
    }

    if (apiKey.status === 'expired') {
      res.status(403).json({
        success: false,
        error: 'API key has expired.'
      });
      return;
    }

    // 6. Check permission-based access control
    if (requiredPermission && !apiKey.permissions.includes(requiredPermission)) {
      res.status(403).json({
        success: false,
        error: `Forbidden. This API key does not have the required permission: ${requiredPermission}`
      });
      return;
    }

    // 7. Rate Limiting Per Key
    const limitInfo = rateLimitStore.get(apiKey.id) || {
      count: 0,
      resetTime: Date.now() + RATE_LIMIT_WINDOW_MS
    };

    // Reset window if expired
    if (Date.now() > limitInfo.resetTime) {
      limitInfo.count = 0;
      limitInfo.resetTime = Date.now() + RATE_LIMIT_WINDOW_MS;
    }

    limitInfo.count += 1;
    rateLimitStore.set(apiKey.id, limitInfo);

    // Set rate limit headers
    const remaining = Math.max(0, RATE_LIMIT_MAX - limitInfo.count);
    res.setHeader('X-RateLimit-Limit', RATE_LIMIT_MAX);
    res.setHeader('X-RateLimit-Remaining', remaining);
    res.setHeader('X-RateLimit-Reset', Math.ceil(limitInfo.resetTime / 1000));

    if (limitInfo.count > RATE_LIMIT_MAX) {
      res.status(429).json({
        success: false,
        error: 'Too Many Requests. Rate limit exceeded.'
      });
      return;
    }

    // Attach API key entity to request for downstream routers
    req.apiKey = apiKey;

    // Track response status and details asynchronously on request completion
    const startTime = performance.now();
    res.on('finish', () => {
      const latency = Math.round(performance.now() - startTime);
      
      const logEntry = {
        id: uuid(),
        apiKeyId: apiKey.id,
        keyName: apiKey.name,
        endpoint: req.originalUrl || req.path,
        method: req.method,
        timestamp: new Date(),
        ip: req.ip || req.socket.remoteAddress || '127.0.0.1',
        status: res.statusCode,
        latency,
      };

      apiKeyLogs.push(logEntry);

      // Increment counts and update lastUsed timestamp
      apiKey.requestCount += 1;
      apiKey.lastUsed = new Date();
    });

    next();
  };
}
