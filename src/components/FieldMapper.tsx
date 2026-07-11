import { Plus, Trash2, ArrowRight, Check, X } from 'lucide-react';
import type { FieldMapping } from '../types/apiImporter';
import { getValueByPath } from '../utils/apiConnector';

interface FieldMapperProps {
  sampleData: any[];
  mappings: FieldMapping[];
  onChange: (mappings: FieldMapping[]) => void;
}

export function FieldMapper({ sampleData, mappings, onChange }: FieldMapperProps) {

  // Get all possible paths from sample data
  const getAllPaths = (obj: any, prefix = ''): string[] => {
    const paths: string[] = [];
    
    if (obj === null || typeof obj !== 'object') {
      return [prefix];
    }
    
    for (const key of Object.keys(obj)) {
      const newPrefix = prefix ? `${prefix}.${key}` : key;
      paths.push(newPrefix);
      if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
        paths.push(...getAllPaths(obj[key], newPrefix));
      }
    }
    
    return paths;
  };

  const allPaths = sampleData.length > 0 ? getAllPaths(sampleData[0]) : [];

  // Default target fields
  const defaultTargetFields = [
    { name: 'question', required: true, label: 'Question' },
    { name: 'answer', required: true, label: 'Answer' },
    { name: 'category', required: false, label: 'Category' },
    { name: 'difficulty', required: false, label: 'Difficulty' },
    { name: 'id', required: false, label: 'ID' },
    { name: 'hint', required: false, label: 'Hint' },
    { name: 'explanation', required: false, label: 'Explanation' },
    { name: 'tags', required: false, label: 'Tags' },
    { name: 'author', required: false, label: 'Author' },
    { name: 'source', required: false, label: 'Source' },
  ];

  const addMapping = () => {
    onChange([...mappings, { targetField: 'question', sourcePath: '', enabled: true }]);
  };

  const updateMapping = (index: number, updates: Partial<FieldMapping>) => {
    const newMappings = [...mappings];
    newMappings[index] = { ...newMappings[index], ...updates };
    onChange(newMappings);
  };

  const removeMapping = (index: number) => {
    onChange(mappings.filter((_, i) => i !== index));
  };

  const getPreviewValue = (path: string): string => {
    if (sampleData.length === 0) return '';
    const value = getValueByPath(sampleData[0], path);
    if (value === null || value === undefined) return '';
    if (typeof value === 'object') return '[Object]';
    return String(value).substring(0, 30);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Field Mapping</h3>
        <button
          type="button"
          onClick={addMapping}
          className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Mapping
        </button>
      </div>

      <div className="space-y-3">
        {mappings.map((mapping, index) => (
          <div key={index} className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
            <div className="flex-1">
              <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">Target Field</label>
              <select
                value={mapping.targetField}
                onChange={(e) => updateMapping(index, { targetField: e.target.value })}
                className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white"
              >
                {defaultTargetFields.map(field => (
                  <option key={field.name} value={field.name}>
                    {field.label} {field.required && '*'}
                  </option>
                ))}
              </select>
            </div>

            <ArrowRight className="w-5 h-5 text-gray-400 flex-shrink-0" />

            <div className="flex-1">
              <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">Source Path</label>
              <select
                value={mapping.sourcePath}
                onChange={(e) => updateMapping(index, { sourcePath: e.target.value })}
                className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white"
              >
                <option value="">Select field...</option>
                {allPaths.map(path => (
                  <option key={path} value={path}>
                    {path}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateMapping(index, { enabled: !mapping.enabled })}
                className={`p-2 rounded-lg transition-colors ${
                  mapping.enabled
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                    : 'bg-gray-200 dark:bg-gray-600 text-gray-500 dark:text-gray-400'
                }`}
              >
                {mapping.enabled ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => removeMapping(index)}
                className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}

        {mappings.length === 0 && (
          <div className="p-8 text-center border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl">
            <p className="text-sm text-gray-500 dark:text-gray-400">No field mappings configured</p>
            <button
              type="button"
              onClick={addMapping}
              className="mt-2 text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              Add your first mapping
            </button>
          </div>
        )}
      </div>

      {/* Preview */}
      {sampleData.length > 0 && mappings.length > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Preview</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-600">
                  <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">Field</th>
                  <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">Source Path</th>
                  <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">Sample Value</th>
                </tr>
              </thead>
              <tbody>
                {mappings
                  .filter(m => m.enabled)
                  .map((mapping, index) => (
                    <tr key={index} className="border-b border-gray-200 dark:border-gray-600">
                      <td className="px-3 py-2 text-gray-900 dark:text-white">{mapping.targetField}</td>
                      <td className="px-3 py-2 text-gray-600 dark:text-gray-400 font-mono text-xs">{mapping.sourcePath}</td>
                      <td className="px-3 py-2 text-gray-900 dark:text-white">{getPreviewValue(mapping.sourcePath)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
