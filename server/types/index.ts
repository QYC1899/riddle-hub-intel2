// ── Core domain types ─────────────────────────────────────────────────────────

export type Role = 'admin' | 'editor' | 'moderator' | 'user' | 'guest';

export interface UserPreferences {
  theme: 'system' | 'light' | 'dark';
  language: string;
  timezone: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  role: Role;
  permissions: string[];
  emailVerified: boolean;
  status: 'active' | 'disabled' | 'locked';
  failedLoginAttempts: number;
  lockedUntil?: Date;
  createdAt: Date;
  updatedAt: Date;
  lastSeenAt?: Date;
  lastLoginAt?: Date;
  preferences: UserPreferences;
}

export type UserPublic = Omit<User, 'passwordHash' | 'email'>;

export interface Article {
  id: string;
  slug: string;
  title: string;
  content: string;
  excerpt?: string;
  category: string;
  tags: string[];
  authorId: string;
  coverImageUrl?: string;
  status: 'draft' | 'published' | 'archived';
  viewCount: number;
  likeCount: number;
  commentCount: number;
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
}

export interface Riddle {
  id: string;
  question: string;
  answer: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
  packId: string;
  packName: string;
  viewCount: number;
  likeCount: number;
  createdAt: Date;
}

export interface Comment {
  id: string;
  articleId: string;
  authorId: string;
  parentId?: string;
  content: string;
  likeCount: number;
  isDeleted: boolean;
  moderationStatus: 'approved' | 'pending' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

export interface MediaFile {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  ocrText?: string;
  uploadedBy: string;
  createdAt: Date;
}

export interface Revision {
  id: string;
  pageId: string;
  pageType: 'article' | 'riddle';
  editorId: string;
  summary: string;
  diff: string;
  snapshotContent: string;
  createdAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'comment' | 'wiki_update' | 'system' | 'mention' | 'like';
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: Date;
}

export interface AnalyticsEvent {
  id: string;
  type: 'page_view' | 'riddle_view' | 'search' | 'favorite' | 'complete';
  resourceId?: string;
  resourceType?: string;
  userId?: string;
  ip?: string;
  userAgent?: string;
  createdAt: Date;
}

// ── Request / Response helpers ────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export interface JwtPayload {
  userId: string;
  role: Role;
  iat?: number;
  exp?: number;
}

export type ApiKeyPermission = 'read:questions' | 'read:categories' | 'modify' | 'delete';
export type ApiKeyStatus = 'active' | 'disabled' | 'expired';

export interface ApiKey {
  id: string;
  name: string;
  description: string;
  keyHash: string; // sha256_hash_here
  prefix: string; // rk_live_xxxx or rk_test_xxxx
  permissions: ApiKeyPermission[];
  environment: 'live' | 'test';
  createdAt: Date;
  expiresAt: Date | null;
  lastUsed: Date | null;
  requestCount: number;
  status: ApiKeyStatus;
}

export interface ApiKeyLog {
  id: string;
  apiKeyId: string;
  keyName: string;
  endpoint: string;
  method: string;
  timestamp: Date;
  ip: string;
  status: number;
  latency?: number; // in ms
  responseSize?: number; // in bytes
}

// ── API v1 Types ────────────────────────────────────────────────────────────────

export interface ApiV1Riddle {
  id: string;
  question: string;
  answer: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
  source: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiV1RiddleMetadata {
  category: string;
  difficulty: string;
}

export interface ApiV1RiddleDetail {
  id: string;
  question: string;
  answer: string;
  metadata: ApiV1RiddleMetadata;
}

export interface ApiV1Category {
  name: string;
  count: number;
}

export interface ApiV1CategoryDetail {
  name: string;
  count: number;
  questions: ApiV1Riddle[];
}

export interface ApiV1Stats {
  total_questions: number;
  categories: number;
  languages: string[];
  last_updated: string;
}

export interface ApiV1Pagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface ApiV1SearchResponse {
  query: string;
  results: ApiV1Riddle[];
  pagination: ApiV1Pagination;
}

export interface ApiV1RiddlesResponse {
  success: boolean;
  data: ApiV1Riddle[];
  pagination: ApiV1Pagination;
}

export interface ApiV1CategoriesResponse {
  data: ApiV1Category[];
}

export interface ApiV1HealthResponse {
  status: string;
  version: string;
  database: string;
  timestamp: string;
}

export interface ApiV1InfoResponse {
  name: string;
  version: string;
  authentication: string;
  endpoints: {
    search: string;
    riddles: string;
    categories: string;
  };
}

export interface ApiV1ErrorResponse {
  error: {
    code: string;
    message: string;
  };
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
      apiKey?: ApiKey;
    }
  }
}

