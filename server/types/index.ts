// ── Core domain types ─────────────────────────────────────────────────────────

export type Role = 'admin' | 'editor' | 'moderator' | 'user' | 'guest';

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
  createdAt: Date;
  updatedAt: Date;
  lastSeenAt?: Date;
  isActive: boolean;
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

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}
