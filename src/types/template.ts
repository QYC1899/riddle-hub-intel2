export interface TemplateField {
  name: string;
  required: boolean;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  pattern: string;
  fields: TemplateField[];
  isMultiLine: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ParsedRecord {
  lineNumber: number;
  data: Record<string, string>;
  errors: string[];
  isValid: boolean;
}

export interface ParseResult {
  records: ParsedRecord[];
  totalLines: number;
  successCount: number;
  failureCount: number;
  errors: Array<{ lineNumber: number; error: string }>;
  warnings: Array<{ lineNumber: number; warning: string }>;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  duplicates: {
    ids: string[];
    questions: string[];
  };
  missingFields: Array<{ lineNumber: number; field: string }>;
}

export interface ImportTemplate {
  template: Template;
  data: ParsedRecord[];
  validation: ValidationResult;
}
