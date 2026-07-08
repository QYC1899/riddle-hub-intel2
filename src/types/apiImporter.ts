export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type AuthType = 'none' | 'apiKey' | 'bearer' | 'basic';

export type PaginationType = 'none' | 'page' | 'limitOffset' | 'cursor' | 'nextToken';

export interface ApiHeader {
  key: string;
  value: string;
  enabled: boolean;
}

export interface ApiQueryParam {
  key: string;
  value: string;
  enabled: boolean;
}

export interface ApiAuthConfig {
  type: AuthType;
  apiKey?: {
    header: string;
    value: string;
  };
  bearer?: {
    token: string;
  };
  basic?: {
    username: string;
    password: string;
  };
}

export interface ApiPaginationConfig {
  type: PaginationType;
  enabled: boolean;
  pageParam?: string;
  limitParam?: string;
  offsetParam?: string;
  cursorParam?: string;
  nextTokenParam?: string;
  maxPages?: number;
  delayMs?: number;
}

export interface FieldMapping {
  targetField: string;
  sourcePath: string;
  enabled: boolean;
}

export interface ApiRequestConfig {
  id: string;
  name: string;
  url: string;
  method: HttpMethod;
  headers: ApiHeader[];
  queryParams: ApiQueryParam[];
  body?: string;
  auth: ApiAuthConfig;
  pagination: ApiPaginationConfig;
  fieldMappings: FieldMapping[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ApiFetchResult {
  success: boolean;
  status: number;
  statusText: string;
  responseTime: number;
  data: any;
  error?: string;
  totalRecords: number;
  totalPages?: number;
  currentPage?: number;
}

export interface ApiImportProgress {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  importedRecords: number;
  isFetching: boolean;
  isCancelled: boolean;
  error?: string;
}

export interface ParsedApiRecord {
  originalData: any;
  mappedData: Record<string, any>;
  errors: string[];
  warnings: string[];
  isValid: boolean;
}

export interface ApiImportResult {
  records: ParsedApiRecord[];
  totalFetched: number;
  totalImported: number;
  totalFailed: number;
  duplicates: {
    ids: string[];
    questions: string[];
  };
  errors: string[];
  warnings: string[];
  duration: number;
}
