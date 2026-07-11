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
  createdAt: string; // ISO format string
  expiresAt: string | null;
  lastUsed: string | null;
  requestCount: number;
  status: ApiKeyStatus;
}

export interface ApiKeyLog {
  id: string;
  apiKeyId: string;
  keyName: string;
  endpoint: string;
  method: string;
  timestamp: string; // ISO format string
  ip: string;
  status: number;
  latency?: number; // in ms
  responseSize?: number; // in bytes
}

export interface ApiKeyCreationForm {
  name: string;
  description: string;
  permissions: ApiKeyPermission[];
  expiration: 'never' | '30' | '90' | 'custom';
  customExpirationDate?: string;
  environment: 'live' | 'test';
}
