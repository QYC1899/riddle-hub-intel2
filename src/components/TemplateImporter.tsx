import { useState, useEffect, useRef } from 'react';
import {
  Upload, FileText, CheckCircle, AlertCircle, AlertTriangle,
  Download, Save, Trash2, Edit, Eye, Loader2,
} from 'lucide-react';
import {
  parseMultiLine, validateRecords, extractFields, isMultiLineTemplate,
  defaultTemplates,
} from '../utils/templateParser';
import type { Template, ParsedRecord, ParseResult, ValidationResult } from '../types/template';

interface TemplateImporterProps {
  onImport?: (records: ParsedRecord[]) => void;
  onCancel?: () => void;
}

export function TemplateImporter({ onImport, onCancel }: TemplateImporterProps) {
  const [fileContent, setFileContent] = useState('');
  const [fileName, setFileName] = useState('');
  const [template, setTemplate] = useState(defaultTemplates[0].pattern);
  const [selectedTemplateId, setSelectedTemplateId] = useState(defaultTemplates[0].id);
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [savedTemplates, setSavedTemplates] = useState<Template[]>(defaultTemplates);
  const [showTemplateManager, setShowTemplateManager] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Parse content when template or file content changes
  useEffect(() => {
    if (fileContent && template) {
      setIsParsing(true);
      const timer = setTimeout(() => {
        try {
          const result = parseMultiLine(fileContent, template);
          setParseResult(result);
          
          const requiredFields = extractFields(template).filter(f => 
            ['question', 'answer'].includes(f)
          );
          const validationResult = validateRecords(result.records, requiredFields);
          setValidation(validationResult);
        } catch (error) {
          console.error('Parse error:', error);
          setParseResult(null);
          setValidation(null);
        } finally {
          setIsParsing(false);
        }
      }, 300);
      
      return () => clearTimeout(timer);
    }
  }, [fileContent, template]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setFileName(file.name);
    const content = await file.text();
    setFileContent(content);
  };

  const handleTemplateChange = (templateId: string) => {
    const selected = savedTemplates.find(t => t.id === templateId);
    if (selected) {
      setSelectedTemplateId(templateId);
      setTemplate(selected.pattern);
    }
  };

  const handleCustomTemplateChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTemplate(e.target.value);
    setSelectedTemplateId('custom');
  };

  const handleImport = () => {
    if (parseResult && onImport) {
      onImport(parseResult.records);
    }
  };

  const handleSaveTemplate = () => {
    const newTemplate: Template = {
      id: `custom-${Date.now()}`,
      name: 'Custom Template',
      description: 'User-defined template',
      pattern: template,
      fields: extractFields(template).map(name => ({
        name,
        required: ['question', 'answer'].includes(name),
      })),
      isMultiLine: isMultiLineTemplate(template),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    setSavedTemplates([...savedTemplates, newTemplate]);
    setSelectedTemplateId(newTemplate.id);
  };

  const handleDeleteTemplate = (templateId: string) => {
    if (templateId.startsWith('custom-')) {
      setSavedTemplates(savedTemplates.filter(t => t.id !== templateId));
      if (selectedTemplateId === templateId) {
        setSelectedTemplateId(defaultTemplates[0].id);
        setTemplate(defaultTemplates[0].pattern);
      }
    }
  };

  const handleExportTemplate = (templateToExport: Template) => {
    const blob = new Blob([JSON.stringify(templateToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${templateToExport.name.replace(/\s+/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportTemplate = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    try {
      const content = await file.text();
      const importedTemplate = JSON.parse(content) as Template;
      importedTemplate.id = `imported-${Date.now()}`;
      importedTemplate.createdAt = new Date();
      importedTemplate.updatedAt = new Date();
      
      setSavedTemplates([...savedTemplates, importedTemplate]);
      setSelectedTemplateId(importedTemplate.id);
      setTemplate(importedTemplate.pattern);
    } catch (error) {
      alert('Failed to import template');
    }
    
    if (e.target) {
      e.target.value = '';
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
            <Upload className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Template Importer</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Import questions using custom templates</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowTemplateManager(!showTemplateManager)}
            className="px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            {showTemplateManager ? 'Hide Templates' : 'Manage Templates'}
          </button>
          {onCancel && (
            <button
              onClick={onCancel}
              className="px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* Template Manager */}
      {showTemplateManager && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Saved Templates</h2>
            <div className="flex gap-2">
              <label className="inline-flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 rounded-xl text-sm font-medium hover:bg-blue-100 cursor-pointer transition-colors">
                <Upload className="w-4 h-4" />
                Import Template
                <input type="file" accept=".json" onChange={handleImportTemplate} className="hidden" />
              </label>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedTemplates.map((t: Template) => (
              <div
                key={t.id}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  selectedTemplateId === t.id
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                }`}
                onClick={() => handleTemplateChange(t.id)}
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-medium text-gray-900 dark:text-white">{t.name}</h3>
                  <div className="flex gap-1">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleExportTemplate(t); }}
                      className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                    >
                      <Download className="w-4 h-4 text-gray-500" />
                    </button>
                    {t.id.startsWith('custom-') && (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteTemplate(t.id); }}
                        className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{t.description}</p>
                <code className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded block overflow-hidden text-ellipsis whitespace-nowrap">
                  {t.pattern}
                </code>
                <div className="flex gap-1 mt-2 flex-wrap">
                  {t.fields.slice(0, 4).map((f: { name: string }) => (
                    <span key={f.name} className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded-full">
                      {f.name}
                    </span>
                  ))}
                  {t.fields.length > 4 && (
                    <span className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded-full">
                      +{t.fields.length - 4}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: File Upload & Template */}
        <div className="space-y-6">
          {/* File Upload */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center gap-3 mb-4">
              <FileText className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Upload File</h2>
            </div>
            <input ref={fileInputRef} type="file" accept=".txt,.csv,.tsv,.md,.json" onChange={handleFileUpload} className="hidden" />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full p-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl hover:border-blue-400 dark:hover:border-blue-500 transition-colors"
            >
              <div className="flex flex-col items-center gap-2">
                <Upload className="w-8 h-8 text-gray-400" />
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {fileName || 'Click to upload file'}
                </p>
                <p className="text-xs text-gray-400">Supports TXT, CSV, TSV, MD, JSON</p>
              </div>
            </button>
          </div>

          {/* Template Editor */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Edit className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Template</h2>
              </div>
              {selectedTemplateId === 'custom' && (
                <button
                  onClick={handleSaveTemplate}
                  className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors"
                >
                  <Save className="w-4 h-4" />
                  Save Template
                </button>
              )}
            </div>
            <div className="mb-4">
              <label className="text-xs text-gray-500 dark:text-gray-400 mb-2 block">
                Use placeholders like {'{question}'}, {'{answer}'}, {'{number}'}, etc.
              </label>
              <textarea
                value={template}
                onChange={handleCustomTemplateChange}
                className="w-full h-32 px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-mono text-gray-900 dark:text-white resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Example: #{number} {question} 答案: {answer}"
              />
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <span>Detected fields:</span>
              {extractFields(template).map(field => (
                <span key={field} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-600 rounded-full">
                  {field}
                </span>
              ))}
            </div>
            {isMultiLineTemplate(template) && (
              <div className="mt-2 flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400">
                <AlertTriangle className="w-4 h-4" />
                <span>Multi-line template detected</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Preview & Validation */}
        <div className="space-y-6">
          {/* Validation Summary */}
          {parseResult && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center gap-3 mb-4">
                {validation?.isValid ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-600" />
                )}
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Validation Summary</h2>
              </div>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{parseResult.records.length}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Total Records</p>
                </div>
                <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">{parseResult.successCount}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Success</p>
                </div>
                <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-xl">
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">{parseResult.failureCount}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Failed</p>
                </div>
              </div>
              {validation && (
                <div className="space-y-2">
                  {validation.errors.length > 0 && (
                    <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-xl">
                      <p className="text-sm font-medium text-red-700 dark:text-red-300 mb-1">Errors</p>
                      {validation.errors.slice(0, 3).map((error: string, i: number) => (
                        <p key={i} className="text-xs text-red-600 dark:text-red-400">{error}</p>
                      ))}
                      {validation.errors.length > 3 && (
                        <p className="text-xs text-red-600 dark:text-red-400">
                          +{validation.errors.length - 3} more errors
                        </p>
                      )}
                    </div>
                  )}
                  {validation.warnings.length > 0 && (
                    <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
                      <p className="text-sm font-medium text-amber-700 dark:text-amber-300 mb-1">Warnings</p>
                      {validation.warnings.slice(0, 3).map((warning: string, i: number) => (
                        <p key={i} className="text-xs text-amber-600 dark:text-amber-400">{warning}</p>
                      ))}
                      {validation.warnings.length > 3 && (
                        <p className="text-xs text-amber-600 dark:text-amber-400">
                          +{validation.warnings.length - 3} more warnings
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Preview Table */}
          {parseResult && parseResult.records.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Eye className="w-5 h-5 text-purple-600" />
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Preview</h2>
                </div>
                <button
                  onClick={() => setShowPreview(!showPreview)}
                  className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  {showPreview ? 'Hide' : 'Show'}
                </button>
              </div>
              {showPreview && (
                <div className="overflow-x-auto max-h-96 overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-gray-50 dark:bg-gray-700">
                      <tr>
                        <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">Line</th>
                        <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">Status</th>
                        {extractFields(template).slice(0, 5).map((field: string) => (
                          <th key={field} className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">
                            {field}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                      {parseResult.records.slice(0, 50).map((record) => (
                        <tr
                          key={record.lineNumber}
                          className={record.isValid ? 'bg-white dark:bg-gray-800' : 'bg-red-50 dark:bg-red-900/10'}
                        >
                          <td className="px-3 py-2 text-gray-600 dark:text-gray-400">{record.lineNumber}</td>
                          <td className="px-3 py-2">
                            {record.isValid ? (
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            ) : (
                              <AlertCircle className="w-4 h-4 text-red-500" />
                            )}
                          </td>
                          {extractFields(template).slice(0, 5).map((field: string) => (
                            <td key={field} className="px-3 py-2 text-gray-900 dark:text-white max-w-xs truncate">
                              {record.data[field] || '-'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {parseResult.records.length > 50 && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                      Showing 50 of {parseResult.records.length} records
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Import Button */}
          {parseResult && parseResult.successCount > 0 && (
            <button
              onClick={handleImport}
              disabled={isParsing}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
            >
              {isParsing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Parsing...
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  Import {parseResult.successCount} Questions
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
