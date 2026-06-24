import { Request } from 'express';
import type { PaginatedResponse } from '../types/index.js';

export function getPagination(req: Request): { page: number; pageSize: number; skip: number } {
  const page = Math.max(1, parseInt(String(req.query.page ?? '1'), 10));
  const pageSize = Math.min(100, Math.max(1, parseInt(String(req.query.pageSize ?? '20'), 10)));
  return { page, pageSize, skip: (page - 1) * pageSize };
}

export function paginate<T>(items: T[], page: number, pageSize: number): PaginatedResponse<T> {
  const total = items.length;
  const start = (page - 1) * pageSize;
  const data = items.slice(start, start + pageSize);
  return { data, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
}
