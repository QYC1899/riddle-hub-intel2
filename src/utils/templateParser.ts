import type { Template, ParsedRecord, ParseResult, ValidationResult } from '../types/template';

/**
 * Convert a template pattern with placeholders to a regex pattern
 * Example: "#{number} {question} 答案: {answer}" -> /^#(\S+)\s+(.+?)\s+答案:\s+(.+?)$/
 */
export function templateToRegex(template: string): { regex: RegExp; fieldNames: string[] } {
  // Escape special regex characters except for our placeholders
  let regexPattern = template.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  
  // Find all placeholders {fieldName}
  const placeholderRegex = /\{([^}]+)\}/g;
  const fieldNames: string[] = [];
  let match;
  
  while ((match = placeholderRegex.exec(template)) !== null) {
    fieldNames.push(match[1]);
  }
  
  // Replace placeholders with capture groups
  // Use non-greedy matching with appropriate delimiters
  regexPattern = template.replace(/\{([^}]+)\}/g, () => {
    // Use (.*?) for non-greedy capture, but handle word boundaries better
    return '(.+?)';
  });
  
  // Escape special regex characters in the final pattern
  regexPattern = regexPattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  
  // Restore the capture groups (they got escaped)
  regexPattern = regexPattern.replace(/\\\.\\\+\\\?\\\?/g, '(.+?)');
  
  // Add start and end anchors
  regexPattern = `^${regexPattern}$`;
  
  try {
    const regex = new RegExp(regexPattern);
    return { regex, fieldNames };
  } catch (error) {
    console.error('Invalid regex pattern:', regexPattern, error);
    throw new Error(`Failed to create regex from template: ${error}`);
  }
}

/**
 * Parse a single line using the template
 */
export function parseLine(line: string, template: string, lineNumber: number): ParsedRecord {
  const trimmedLine = line.trim();
  if (!trimmedLine) {
    return {
      lineNumber,
      data: {},
      errors: ['Empty line'],
      isValid: false,
    };
  }

  try {
    const { regex, fieldNames } = templateToRegex(template);
    const match = trimmedLine.match(regex);
    
    if (!match) {
      return {
        lineNumber,
        data: {},
        errors: ['Line does not match template pattern'],
        isValid: false,
      };
    }
    
    const data: Record<string, string> = {};
    const errors: string[] = [];
    
    // Extract captured groups (skip index 0 which is the full match)
    for (let i = 0; i < fieldNames.length; i++) {
      const fieldName = fieldNames[i];
      const value = match[i + 1]?.trim() || '';
      data[fieldName] = value;
      
      if (!value) {
        errors.push(`Field "${fieldName}" is empty`);
      }
    }
    
    return {
      lineNumber,
      data,
      errors,
      isValid: errors.length === 0,
    };
  } catch (error) {
    return {
      lineNumber,
      data: {},
      errors: [`Parsing error: ${error}`],
      isValid: false,
    };
  }
}

/**
 * Parse multi-line records using a template
 */
export function parseMultiLine(content: string, template: string): ParseResult {
  const lines = content.split('\n');
  const records: ParsedRecord[] = [];
  const errors: Array<{ lineNumber: number; error: string }> = [];
  const warnings: Array<{ lineNumber: number; warning: string }> = [];
  
  // Determine if template is multi-line
  const isMultiLine = template.includes('\n');
  
  if (isMultiLine) {
    // Parse as multi-line records
    const templateLines = template.split('\n').filter(l => l.trim());
    let currentRecord: Record<string, string> = {};
    let currentLineStart = 0;
    let currentErrors: string[] = [];
    let templateLineIndex = 0;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) {
        // Empty line might indicate record separator
        if (Object.keys(currentRecord).length > 0) {
          records.push({
            lineNumber: currentLineStart,
            data: currentRecord,
            errors: currentErrors,
            isValid: currentErrors.length === 0,
          });
          currentRecord = {};
          currentErrors = [];
          currentLineStart = i + 1;
          templateLineIndex = 0;
        }
        continue;
      }
      
      const templateLine = templateLines[templateLineIndex % templateLines.length];
      const parsed = parseLine(line, templateLine, i + 1);
      
      if (parsed.isValid) {
        Object.assign(currentRecord, parsed.data);
      } else {
        currentErrors.push(...parsed.errors);
      }
      
      templateLineIndex++;
      
      // If we've completed all template lines, save the record
      if (templateLineIndex >= templateLines.length) {
        records.push({
          lineNumber: currentLineStart,
          data: currentRecord,
          errors: currentErrors,
          isValid: currentErrors.length === 0,
        });
        currentRecord = {};
        currentErrors = [];
        currentLineStart = i + 1;
        templateLineIndex = 0;
      }
    }
    
    // Save any remaining record
    if (Object.keys(currentRecord).length > 0) {
      records.push({
        lineNumber: currentLineStart,
        data: currentRecord,
        errors: currentErrors,
        isValid: currentErrors.length === 0,
      });
    }
  } else {
    // Parse as single-line records
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const parsed = parseLine(line, template, i + 1);
      records.push(parsed);
      
      if (!parsed.isValid) {
        errors.push({ lineNumber: i + 1, error: parsed.errors.join(', ') });
      }
    }
  }
  
  const successCount = records.filter(r => r.isValid).length;
  const failureCount = records.length - successCount;
  
  return {
    records,
    totalLines: lines.length,
    successCount,
    failureCount,
    errors,
    warnings,
  };
}

/**
 * Validate parsed records
 */
export function validateRecords(records: ParsedRecord[], requiredFields: string[] = ['question', 'answer']): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const duplicates = {
    ids: [] as string[],
    questions: [] as string[],
  };
  const missingFields: Array<{ lineNumber: number; field: string }> = [];
  
  const idSet = new Set<string>();
  const questionSet = new Set<string>();
  
  for (const record of records) {
    // Check for missing required fields
    for (const field of requiredFields) {
      if (!record.data[field] || record.data[field].trim() === '') {
        missingFields.push({ lineNumber: record.lineNumber, field });
        errors.push(`Line ${record.lineNumber}: Missing required field "${field}"`);
      }
    }
    
    // Check for duplicate IDs
    const id = record.data.id || record.data.number || `${record.lineNumber}`;
    if (idSet.has(id)) {
      duplicates.ids.push(id);
      warnings.push(`Duplicate ID "${id}" at line ${record.lineNumber}`);
    } else {
      idSet.add(id);
    }
    
    // Check for duplicate questions
    const question = record.data.question || '';
    if (question && questionSet.has(question)) {
      duplicates.questions.push(question);
      warnings.push(`Duplicate question at line ${record.lineNumber}`);
    } else if (question) {
      questionSet.add(question);
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    duplicates,
    missingFields,
  };
}

/**
 * Extract field names from a template
 */
export function extractFields(template: string): string[] {
  const matches = template.match(/\{([^}]+)\}/g);
  if (!matches) return [];
  return matches.map(m => m.slice(1, -1));
}

/**
 * Check if a template is multi-line
 */
export function isMultiLineTemplate(template: string): boolean {
  return template.includes('\n');
}

/**
 * Default templates
 */
export const defaultTemplates: Template[] = [
  {
    id: 'chinese-riddle',
    name: 'Chinese Riddle Format',
    description: 'Format: #0001 二三四五六七八九 答案: 缺衣少食',
    pattern: '#{number} {question} 答案: {answer}',
    fields: [
      { name: 'number', required: true },
      { name: 'question', required: true },
      { name: 'answer', required: true },
    ],
    isMultiLine: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'csv-format',
    name: 'CSV Format',
    description: 'Format: question,answer',
    pattern: '{question},{answer}',
    fields: [
      { name: 'question', required: true },
      { name: 'answer', required: true },
    ],
    isMultiLine: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'tsv-format',
    name: 'TSV Format',
    description: 'Format: question<TAB>answer',
    pattern: '{question}\t{answer}',
    fields: [
      { name: 'question', required: true },
      { name: 'answer', required: true },
    ],
    isMultiLine: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'pipe-format',
    name: 'Pipe-Separated Format',
    description: 'Format: question|answer|category',
    pattern: '{question}|{answer}|{category}',
    fields: [
      { name: 'question', required: true },
      { name: 'answer', required: true },
      { name: 'category', required: false },
    ],
    isMultiLine: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'multi-line-format',
    name: 'Multi-Line Format',
    description: 'Format with question and answer on separate lines',
    pattern: 'Question: {question}\nAnswer: {answer}',
    fields: [
      { name: 'question', required: true },
      { name: 'answer', required: true },
    ],
    isMultiLine: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'quiz-format',
    name: 'Quiz Format',
    description: 'Multiple choice format',
    pattern: 'Question: {question}\nA. {A}\nB. {B}\nC. {C}\nD. {D}\nAnswer: {answer}',
    fields: [
      { name: 'question', required: true },
      { name: 'A', required: true },
      { name: 'B', required: true },
      { name: 'C', required: true },
      { name: 'D', required: true },
      { name: 'answer', required: true },
    ],
    isMultiLine: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];
