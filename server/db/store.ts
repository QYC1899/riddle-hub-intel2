/**
 * In-memory data store.
 * All collections are plain Maps — swap each for a Supabase/Postgres
 * call in the corresponding repository without touching the route layer.
 */
import { v4 as uuid } from 'uuid';
import bcrypt from 'bcryptjs';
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

// ── Riddles for API v1 ──────────────────────────────────────────────────────────
export const riddles = new Map<string, Riddle>();

// Seed sample riddles for API v1
const sampleRiddles = [
  { id: '0001', question: '二三四五六七八九', answer: '缺衣少食', category: '成语谜', difficulty: 'easy' as const, tags: ['成语', '文字谜'], source: '系统导入' },
  { id: '0002', question: '什么有钥匙但没有锁？', answer: '钢琴', category: '脑筋急转弯', difficulty: 'easy' as const, tags: ['趣味', '日常'], source: '系统导入' },
  { id: '0003', question: '什么东西越洗越脏？', answer: '水', category: '脑筋急转弯', difficulty: 'easy' as const, tags: ['趣味', '日常'], source: '系统导入' },
  { id: '0004', question: '什么字大家看了都说没用？', answer: '没用', category: '文字谜', difficulty: 'medium' as const, tags: ['文字', '趣味'], source: '系统导入' },
  { id: '0005', question: '什么树在冬天不会落叶？', answer: '常青树', category: '自然谜', difficulty: 'easy' as const, tags: ['自然', '植物'], source: '系统导入' },
  { id: '0006', question: '什么门人人都不想进去？', answer: '鬼门关', category: '成语谜', difficulty: 'medium' as const, tags: ['成语', '传说'], source: '系统导入' },
  { id: '0007', question: '什么东西有头没有尾？', answer: '砖头', category: '脑筋急转弯', difficulty: 'medium' as const, tags: ['趣味', '物品'], source: '系统导入' },
  { id: '0008', question: '什么东西有脚不能走？', answer: '桌子', category: '脑筋急转弯', difficulty: 'easy' as const, tags: ['趣味', '家具'], source: '系统导入' },
  { id: '0009', question: '什么东西有牙不能咬？', answer: '梳子', category: '脑筋急转弯', difficulty: 'easy' as const, tags: ['趣味', '日常'], source: '系统导入' },
  { id: '0010', question: '什么东西有眼看不见？', answer: '针', category: '脑筋急转弯', difficulty: 'medium' as const, tags: ['趣味', '物品'], source: '系统导入' },
];

sampleRiddles.forEach(riddle => {
  riddles.set(riddle.id, {
    ...riddle,
    packId: 'default',
    packName: '默认题包',
    viewCount: 0,
    likeCount: 0,
    createdAt: new Date(),
  });
});

