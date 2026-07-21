/**
 * In-memory data store.
 * All collections are plain Maps — swap each for a Supabase/Postgres
 * call in the corresponding repository without touching the route layer.
 */
import { v4 as uuid } from 'uuid';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import type {
  User, Article, Comment, MediaFile,
  Revision, Notification, AnalyticsEvent,
  ApiKey, ApiKeyLog, Riddle
} from '../types/index.js';

// ── Users ─────────────────────────────────────────────────────────────────────
export const users = new Map<string, User>();

// Seed one admin user on startup
const adminId = uuid();
users.set(adminId, {
  id: adminId,
  username: 'admin',
  email: 'admin@riddle-wiki.local',
  passwordHash: bcrypt.hashSync('admin1234', 10),
  displayName: '管理员',
  role: 'admin',
  permissions: ['*'],
  emailVerified: true,
  status: 'active',
  failedLoginAttempts: 0,
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSeenAt: new Date(),
  lastLoginAt: new Date(),
  preferences: {
    theme: 'system',
    language: 'zh-CN',
    timezone: 'Asia/Shanghai',
  },
});

// ── Articles ──────────────────────────────────────────────────────────────────
export const articles = new Map<string, Article>();

// Seed sample article
const articleId = uuid();
articles.set(articleId, {
  id: articleId,
  slug: 'what-is-a-riddle',
  title: '什么是脑筋急转弯？',
  content: '脑筋急转弯是一种需要创意思维来解答的谜题，答案往往出乎意料...',
  excerpt: '探索脑筋急转弯的历史与魅力',
  category: '知识介绍',
  tags: ['入门', '介绍'],
  authorId: adminId,
  status: 'published',
  viewCount: 0,
  likeCount: 0,
  commentCount: 0,
  createdAt: new Date(),
  updatedAt: new Date(),
  publishedAt: new Date(),
});

// ── Comments ──────────────────────────────────────────────────────────────────
export const comments = new Map<string, Comment>();

// ── Media ─────────────────────────────────────────────────────────────────────
export const mediaFiles = new Map<string, MediaFile>();

// ── Revisions ─────────────────────────────────────────────────────────────────
export const revisions = new Map<string, Revision>();

// ── Notifications ─────────────────────────────────────────────────────────────
export const notifications = new Map<string, Notification>();

// ── Analytics ─────────────────────────────────────────────────────────────────
export const analyticsEvents: AnalyticsEvent[] = [];

// ── Refresh tokens (simple blacklist) ────────────────────────────────────────
export const revokedTokens = new Set<string>();

// ── API Keys ──────────────────────────────────────────────────────────────────
export const apiKeys = new Map<string, ApiKey>();
export const apiKeyLogs: ApiKeyLog[] = [];

// Seed a default API key from environment (if provided)
const seededRawKey = process.env.API_KEY?.trim();
if (seededRawKey) {
  const keyHash = crypto.createHash('sha256').update(seededRawKey).digest('hex');
  const seedId = 'key_default0';
  apiKeys.set(seedId, {
    id: seedId,
    name: 'Default Seeded Key',
    description: 'Auto-seeded from API_KEY environment variable',
    keyHash,
    prefix: seededRawKey.substring(0, 12),
    permissions: ['read:questions', 'read:riddles', 'read:categories'],
    environment: 'live',
    createdAt: new Date(),
    expiresAt: null,
    lastUsed: null,
    requestCount: 0,
    status: 'active',
  });
  console.log('✓ Seeded API key from API_KEY environment variable');
}

// ── Riddles for API v1 ──────────────────────────────────────────────────────────
export const riddles = new Map<string, Riddle>();

// Dynamically load all packs from public/packs/
import { readFileSync, readdirSync } from 'fs';
import { resolve, dirname as pathDirname } from 'path';
import { fileURLToPath as fileURLToPathFn } from 'url';

const __filename = fileURLToPathFn(import.meta.url);
const __dir = pathDirname(__filename);
const packsDir = resolve(__dir, '../../public/packs');
const loadedAt = new Date();

try {
  const packFiles = readdirSync(packsDir).filter(f => f.endsWith('.json')).sort((a, b) => {
    const numA = parseInt(a.replace('pack-', '').replace('.json', ''), 10);
    const numB = parseInt(b.replace('pack-', '').replace('.json', ''), 10);
    return numA - numB;
  });

  let globalIndex = 0;
  for (const file of packFiles) {
    const packId = file.replace('.json', ''); // e.g. "pack-0"
    const raw = readFileSync(resolve(packsDir, file), 'utf-8');
    const pack = JSON.parse(raw) as { title: string; items: { question: string; answer: string }[] };
    const packTitle = pack.title ?? packId;

    for (const item of pack.items ?? []) {
      const id = `${packId}-${globalIndex++}`;
      riddles.set(id, {
        id,
        question: item.question,
        answer: item.answer,
        category: '脑筋急转弯',
        source: packTitle,
        createdAt: loadedAt,
        updatedAt: loadedAt,
      });
    }
  }
  console.log(`✓ Loaded ${riddles.size} riddles from ${packFiles.length} packs`);
} catch (err) {
  console.error('Failed to load riddle packs:', err);
}

