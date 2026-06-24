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
  createdAt: new Date(),
  updatedAt: new Date(),
  isActive: true,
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
