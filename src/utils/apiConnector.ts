import type {
  ApiRequestConfig,
  ApiFetchResult,
  ApiImportProgress,
  ApiImportResult,
  ParsedApiRecord,
  FieldMapping,
} from '../types/apiImporter';

/**
 * Build headers from config and auth
 */
function buildHeaders(config: ApiRequestConfig): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // Add custom headers
  config.headers
    .filter(h => h.enabled)
    .forEach(h => {
      headers[h.key] = h.value;
    });

  // Add auth headers
  switch (config.auth.type) {
    case 'apiKey':
      if (config.auth.apiKey) {
        headers[config.auth.apiKey.header] = config.auth.apiKey.value;
      }
      break;
    case 'bearer':
      if (config.auth.bearer) {
        headers['Authorization'] = `Bearer ${config.auth.bearer.token}`;
      }
      break;
    case 'basic':
      if (config.auth.basic) {
        const credentials = btoa(`${config.auth.basic.username}:${config.auth.basic.password}`);
        headers['Authorization'] = `Basic ${credentials}`;
      }
      break;
  }

  return headers;
}

/**
 * Build URL with query parameters
 */
function buildUrl(config: ApiRequestConfig, page?: number, limit?: number): string {
  let url = config.url;
  const params = new URLSearchParams();

  // Add query params
  config.queryParams
    .filter(q => q.enabled)
    .forEach(q => {
      params.append(q.key, q.value);
    });

  // Add pagination params
  if (config.pagination.enabled && page !== undefined) {
    switch (config.pagination.type) {
      case 'page':
        if (config.pagination.pageParam) {
          params.append(config.pagination.pageParam, page.toString());
        }
        if (config.pagination.limitParam && limit) {
          params.append(config.pagination.limitParam, limit.toString());
        }
        break;
      case 'limitOffset':
        if (config.pagination.limitParam && limit) {
          params.append(config.pagination.limitParam, limit.toString());
        }
        if (config.pagination.offsetParam) {
          const offset = (page - 1) * (limit || 10);
          params.append(config.pagination.offsetParam, offset.toString());
        }
        break;
    }
  }

  const queryString = params.toString();
  if (queryString) {
    url += (url.includes('?') ? '&' : '?') + queryString;
  }

  return url;
}

/**
 * Fetch data from API
 */
export async function fetchFromApi(
  config: ApiRequestConfig,
  page?: number,
  limit?: number,
  signal?: AbortSignal
): Promise<ApiFetchResult> {
  const startTime = performance.now();
  
  try {
    const url = buildUrl(config, page, limit);
    const headers = buildHeaders(config);
    
    const options: RequestInit = {
      method: config.method,
      headers,
      signal,
    };

    if (config.body && ['POST', 'PUT', 'PATCH'].includes(config.method)) {
      options.body = config.body;
    }

    const response = await fetch(url, options);
    const responseTime = performance.now() - startTime;
    
    let data: any;
    try {
      data = await response.json();
    } catch {
      data = await response.text();
    }

    // Try to extract array from response
    let records: any[] = [];
    if (Array.isArray(data)) {
      records = data;
    } else if (data.data && Array.isArray(data.data)) {
      records = data.data;
    } else if (data.items && Array.isArray(data.items)) {
      records = data.items;
    } else if (data.results && Array.isArray(data.results)) {
      records = data.results;
    }

    return {
      success: response.ok,
      status: response.status,
      statusText: response.statusText,
      responseTime: Math.round(responseTime),
      data,
      totalRecords: records.length,
      totalPages: data.totalPages || data.total_pages || undefined,
      currentPage: data.currentPage || data.current_page || page,
    };
  } catch (error) {
    const responseTime = performance.now() - startTime;
    return {
      success: false,
      status: 0,
      statusText: 'Network Error',
      responseTime: Math.round(responseTime),
      data: null,
      error: error instanceof Error ? error.message : 'Unknown error',
      totalRecords: 0,
    };
  }
}

/**
 * Extract value from nested object using dot notation
 */
export function getValueByPath(obj: any, path: string): any {
  if (!path) return obj;
  
  const keys = path.split('.');
  let current = obj;
  
  for (const key of keys) {
    if (current === null || current === undefined) {
      return undefined;
    }
    current = current[key];
  }
  
  return current;
}

/**
 * Map API fields to target schema
 */
export function mapFields(
  record: any,
  mappings: FieldMapping[]
): Record<string, any> {
  const result: Record<string, any> = {};
  
  mappings
    .filter(m => m.enabled)
    .forEach(mapping => {
      const value = getValueByPath(record, mapping.sourcePath);
      result[mapping.targetField] = value;
    });
  
  return result;
}

/**
 * Parse API record with field mapping
 */
export function parseApiRecord(
  record: any,
  mappings: FieldMapping[],
  requiredFields: string[] = ['question', 'answer']
): ParsedApiRecord {
  const mappedData = mapFields(record, mappings);
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // Check required fields
  for (const field of requiredFields) {
    if (!mappedData[field] || (typeof mappedData[field] === 'string' && mappedData[field].trim() === '')) {
      errors.push(`Missing required field: ${field}`);
    }
  }
  
  return {
    originalData: record,
    mappedData,
    errors,
    warnings,
    isValid: errors.length === 0,
  };
}

/**
 * Fetch all pages with pagination
 */
export async function fetchAllPages(
  config: ApiRequestConfig,
  onProgress?: (progress: ApiImportProgress) => void,
  signal?: AbortSignal
): Promise<ApiImportResult> {
  const startTime = performance.now();
  const allRecords: ParsedApiRecord[] = [];
  let currentPage = 1;
  let totalRecords = 0;
  let totalPages = 1;
  let hasMore = true;
  const errors: string[] = [];
  const warnings: string[] = [];
  const duplicates = { ids: [] as string[], questions: [] as string[] };
  const idSet = new Set<string>();
  const questionSet = new Set<string>();
  
  while (hasMore && !signal?.aborted) {
    // Update progress
    onProgress?.({
      currentPage,
      totalPages,
      totalRecords,
      importedRecords: allRecords.length,
      isFetching: true,
      isCancelled: false,
    });
    
    // Fetch current page
    const result = await fetchFromApi(config, currentPage, config.pagination.limitParam ? 50 : undefined, signal);
    
    if (!result.success) {
      errors.push(`Page ${currentPage} failed: ${result.error || result.statusText}`);
      hasMore = false;
      break;
    }
    
    // Update total pages if provided
    if (result.totalPages) {
      totalPages = result.totalPages;
    }
    
    // Extract records from response
    let records: any[] = [];
    if (Array.isArray(result.data)) {
      records = result.data;
    } else if (result.data?.data && Array.isArray(result.data.data)) {
      records = result.data.data;
    } else if (result.data?.items && Array.isArray(result.data.items)) {
      records = result.data.items;
    }
    
    if (records.length === 0) {
      hasMore = false;
      break;
    }
    
    // Parse records
    for (const record of records) {
      const parsed = parseApiRecord(record, config.fieldMappings);
      allRecords.push(parsed);
      
      // Check duplicates
      const id = parsed.mappedData.id || parsed.mappedData.number || `${currentPage}-${allRecords.length}`;
      const question = parsed.mappedData.question || '';
      
      if (idSet.has(id)) {
        duplicates.ids.push(id);
        warnings.push(`Duplicate ID: ${id}`);
      } else {
        idSet.add(id);
      }
      
      if (question && questionSet.has(question)) {
        duplicates.questions.push(question);
        warnings.push(`Duplicate question`);
      } else if (question) {
        questionSet.add(question);
      }
    }
    
    totalRecords += records.length;
    
    // Check if we should continue
    if (config.pagination.type === 'none') {
      hasMore = false;
    } else if (config.pagination.maxPages && currentPage >= config.pagination.maxPages) {
      hasMore = false;
    } else if (totalPages && currentPage >= totalPages) {
      hasMore = false;
    } else if (records.length === 0) {
      hasMore = false;
    } else {
      currentPage++;
      
      // Add delay if configured
      if (config.pagination.delayMs) {
        await new Promise(resolve => setTimeout(resolve, config.pagination.delayMs));
      }
    }
  }
  
  const duration = performance.now() - startTime;
  const totalImported = allRecords.filter(r => r.isValid).length;
  const totalFailed = allRecords.length - totalImported;
  
  // Final progress update
  onProgress?.({
    currentPage,
    totalPages,
    totalRecords,
    importedRecords: allRecords.length,
    isFetching: false,
    isCancelled: signal?.aborted || false,
  });
  
  return {
    records: allRecords,
    totalFetched: allRecords.length,
    totalImported,
    totalFailed,
    duplicates,
    errors,
    warnings,
    duration: Math.round(duration),
  };
}

/**
 * Auto-detect field mappings from sample data
 */
export function autoDetectMappings(sampleData: any[]): FieldMapping[] {
  if (!sampleData || sampleData.length === 0) {
    return [];
  }
  
  const sample = sampleData[0];
  const mappings: FieldMapping[] = [];
  
  // Common field name patterns
  const fieldPatterns: Record<string, RegExp[]> = {
    question: [/question/i, /q/i, /text/i, /prompt/i, /title/i],
    answer: [/answer/i, /a/i, /solution/i, /response/i, /correct/i],
    category: [/category/i, /cat/i, /type/i, /subject/i],
    difficulty: [/difficulty/i, /diff/i, /level/i, /hardness/i],
    id: [/id/i, /_id/i, /uuid/i, /key/i],
    hint: [/hint/i, /clue/i, /tip/i],
    explanation: [/explanation/i, /exp/i, /reason/i, /why/i],
    tags: [/tag/i, /label/i, /keyword/i],
    author: [/author/i, /creator/i, /by/i],
    source: [/source/i, /origin/i, /from/i],
  };
  
  // Get all keys from sample
  const keys = Object.keys(sample);
  
  // Match keys to target fields
  for (const [targetField, patterns] of Object.entries(fieldPatterns)) {
    for (const key of keys) {
      for (const pattern of patterns) {
        if (pattern.test(key)) {
          mappings.push({
            targetField,
            sourcePath: key,
            enabled: true,
          });
          break;
        }
      }
      if (mappings.some(m => m.targetField === targetField)) {
        break;
      }
    }
  }
  
  return mappings;
}
