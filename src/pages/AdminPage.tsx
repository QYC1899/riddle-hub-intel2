import { useState, useEffect, useRef } from 'react';
import { Layout } from '../components/Layout';
import { TemplateImporter } from '../components/TemplateImporter';
import { api } from '../lib/api';
import { loadRiddlesFromJSON } from '../data/jsonLoader';
import {
  Download, Upload, FileJson, FileText, FileSpreadsheet, FileDown,
  Settings, Database, Loader2, AlertCircle, CheckCircle, AlertTriangle,
} from 'lucide-react';
import type { Riddle } from '../types';
import type { ParsedRecord } from '../types/template';

interface ImportResult {
  packId: string;
  title: string;
  total: number;
  duplicates: number;
  errors: string[];
  status: 'ok' | 'warn' | 'error';
}

export function AdminPage() {
  const [selectedPack, setSelectedPack] = useState<string>('all');
  const [includeAnswers, setIncludeAnswers] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState({ current: 0, total: 0, message: '' });
  const [packs, setPacks] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [importResults, setImportResults] = useState<ImportResult[]>([]);
  const [importing, setImporting] = useState(false);
  const [showTemplateImporter, setShowTemplateImporter] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.getBooks().then(setPacks);
    api.getStats().then(setStats);
  }, []);

  const totalRiddles = stats?.totalQuestions || 0;

  type ExportFormat = 'json' | 'csv' | 'md' | 'html' | 'xlsx' | 'docx' | 'pdf';

  const handleExport = async (format: ExportFormat) => {
    setIsExporting(true);
    setExportProgress({ current: 0, total: 0, message: '准备导出...' });
    try {
      let riddles: Riddle[] = [];
      if (selectedPack === 'all') {
        const packsToExport = packs.slice(0, 50);
        setExportProgress({ current: 0, total: packsToExport.length, message: '加载题库数据...' });
        const allRiddles: Riddle[][] = [];
        for (let i = 0; i < packsToExport.length; i++) {
          setExportProgress({ current: i + 1, total: packsToExport.length, message: `加载第 ${i + 1}/${packsToExport.length} 册...` });
          const packRiddles = await loadRiddlesFromJSON(packsToExport[i].id);
          allRiddles.push(packRiddles);
        }
        riddles = allRiddles.flat();
        setExportProgress({ current: packsToExport.length, total: packsToExport.length, message: '生成文件...' });
      } else {
        setExportProgress({ current: 1, total: 1, message: '加载题库数据...' });
        riddles = await loadRiddlesFromJSON(selectedPack);
        setExportProgress({ current: 1, total: 1, message: '生成文件...' });
      }

      const downloadBlob = (content: string, filename: string, mime: string) => {
        const blob = new Blob([content], { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = filename;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        URL.revokeObjectURL(url);
      };

      if (format === 'json') {
        downloadBlob(JSON.stringify(riddles.map(r => ({ question: r.question, answer: includeAnswers ? r.answer : '' })), null, 2), `riddles-${selectedPack}.json`, 'application/json');
      } else if (format === 'csv') {
        const rows = riddles.map(r => [`"${r.question.replace(/"/g, '""')}"`, includeAnswers ? `"${r.answer.replace(/"/g, '""')}"` : ''].join(','));
        downloadBlob(['问题,答案', ...rows].join('\n'), `riddles-${selectedPack}.csv`, 'text/csv');
      } else if (format === 'md') {
        downloadBlob(riddles.map(r => `**问题：** ${r.question}\n\n${includeAnswers ? `**答案：** ${r.answer}\n\n` : ''}---\n`).join('\n'), `riddles-${selectedPack}.md`, 'text/markdown');
      } else if (format === 'html') {
        downloadBlob(`<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><title>谜题导出</title><style>body{font-family:system-ui;max-width:800px;margin:0 auto;padding:2rem}.r{border:1px solid #ddd;padding:1rem;margin-bottom:1rem;border-radius:8px}.q{font-weight:600}.a{color:#059669}</style></head><body><h1>谜题合集</h1>${riddles.map(r => `<div class="r"><div class="q">${r.question}</div>${includeAnswers ? `<div class="a">答案：${r.answer}</div>` : ''}</div>`).join('')}</body></html>`, `riddles-${selectedPack}.html`, 'text/html');
      } else if (format === 'xlsx') {
        const XLSX = await import('xlsx');
        const ws = XLSX.utils.json_to_sheet(riddles.map(r => ({ 问题: r.question, 答案: includeAnswers ? r.answer : '', 题库: r.packName })));
        const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, '谜题'); XLSX.writeFile(wb, `riddles-${selectedPack}.xlsx`);
      }
    } catch (err) { console.error(err); alert('导出失败，请重试。'); }
    finally { setIsExporting(false); }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const packs = Array.isArray(json) ? json : [json];
      const results: ImportResult[] = [];
      for (const pack of packs) {
        const items = pack.items || pack.questions || [];
        const questions = items.map((i: any) => i.question || '');
        const duplicates = questions.length - new Set(questions).size;
        const errors: string[] = [];
        if (!pack.title) errors.push('缺少title字段');
        if (!items.length) errors.push('items为空');
        results.push({
          packId: pack.packId || pack.id || '未知',
          title: pack.title || '未命名',
          total: items.length,
          duplicates,
          errors,
          status: errors.length > 0 ? 'error' : duplicates > 0 ? 'warn' : 'ok',
        });
      }
      setImportResults(results);
    } catch (err) {
      alert('解析JSON失败，请检查文件格式');
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleTemplateImport = (records: ParsedRecord[]) => {
    console.log('Imported records:', records);
    alert(`Successfully imported ${records.length} questions!`);
    setShowTemplateImporter(false);
  };

  const exportFormats: { format: ExportFormat; label: string; icon: React.ElementType; description: string }[] = [
    { format: 'json', label: 'JSON', icon: FileJson, description: '结构化数据' },
    { format: 'csv', label: 'CSV', icon: FileSpreadsheet, description: '表格格式' },
    { format: 'xlsx', label: 'Excel', icon: FileSpreadsheet, description: 'Excel表格' },
    { format: 'md', label: 'Markdown', icon: FileText, description: '文档格式' },
    { format: 'html', label: 'HTML', icon: FileDown, description: '网页格式' },
  ];

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
            <Settings className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">管理后台</h1>
        </div>

        {/* Stats */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Database className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">数据库统计</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: '总谜题数', value: totalRiddles.toLocaleString() },
              { label: '题库数量', value: packs.length },
              { label: '<200题系列', value: stats?.categories?.['<200'] || 0 },
              { label: '600题系列', value: stats?.categories?.['600'] || 0 },
            ].map(s => (
              <div key={s.label} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Export */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Download className="w-5 h-5 text-emerald-600" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">导出谜题</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">选择题库</label>
              <select value={selectedPack} onChange={e => setSelectedPack(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white">
                <option value="all">全部题库（前50册）</option>
                {Object.entries(stats?.categories || {}).sort().map(([range, count]) => (
                  <optgroup key={range} label={`${range}题系列 (${count}册)`}>
                    {packs.filter((p: any) => p.range === range).slice(0, 20).map((pack: any) => (
                      <option key={pack.id} value={pack.id}>{pack.name}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">选项</label>
              <label className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-xl cursor-pointer">
                <input type="checkbox" checked={includeAnswers} onChange={e => setIncludeAnswers(e.target.checked)} className="w-4 h-4" />
                <span className="text-sm text-gray-700 dark:text-gray-300">包含答案</span>
              </label>
            </div>
          </div>
          {isExporting && (
            <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
              <div className="flex items-center gap-3 mb-2">
                <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                <span className="text-sm font-medium text-blue-900 dark:text-blue-100">{exportProgress.message}</span>
              </div>
              {exportProgress.total > 0 && (
                <div className="h-2 bg-blue-200 dark:bg-blue-800 rounded-full">
                  <div className="h-2 bg-blue-600 rounded-full transition-all" style={{ width: `${(exportProgress.current / exportProgress.total) * 100}%` }} />
                </div>
              )}
            </div>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {exportFormats.map(({ format, label, icon: Icon, description }) => (
              <button key={format} type="button" onClick={() => handleExport(format)} disabled={isExporting}
                className="p-4 border border-gray-200 dark:border-gray-600 rounded-xl hover:border-blue-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 text-left">
                {isExporting ? <Loader2 className="w-5 h-5 text-gray-400 animate-spin mb-2" /> : <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-2" />}
                <p className="font-medium text-gray-900 dark:text-white text-sm">{label}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Import & Validation */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center gap-3 mb-4">
            <Upload className="w-5 h-5 text-amber-600" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">导入验证</h2>
          </div>
          <div className="flex gap-3 mb-4">
            <button
              onClick={() => setShowTemplateImporter(!showTemplateImporter)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 rounded-xl text-sm font-medium hover:bg-blue-100 transition-colors"
            >
              <Upload className="w-4 h-4" />
              Template Importer
            </button>
            <p className="text-sm text-gray-500 dark:text-gray-400 self-center">Or upload JSON file to detect format and duplicates</p>
          </div>
          
          {showTemplateImporter ? (
            <TemplateImporter onImport={handleTemplateImport} onCancel={() => setShowTemplateImporter(false)} />
          ) : (
            <>
              <input ref={fileInputRef} type="file" accept=".json" onChange={handleImportFile} className="hidden" />
              <button type="button" onClick={() => fileInputRef.current?.click()} disabled={importing}
                className="inline-flex items-center gap-2 px-4 py-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 rounded-xl text-sm font-medium hover:bg-amber-100 disabled:opacity-50 transition-colors">
                {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                {importing ? '分析中...' : '选择JSON文件'}
              </button>
            </>
          )}

          {importResults.length > 0 && (
            <div className="mt-4 space-y-3">
              {importResults.map((r, i) => (
                <div key={i} className={`p-4 rounded-xl border ${
                  r.status === 'ok' ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' :
                  r.status === 'warn' ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800' :
                  'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                }`}>
                  <div className="flex items-start gap-3">
                    {r.status === 'ok' ? <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" /> :
                     r.status === 'warn' ? <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" /> :
                     <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />}
                    <div>
                      <p className="font-medium text-sm text-gray-900 dark:text-white">{r.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">ID: {r.packId} · 题目数: {r.total}</p>
                      {r.duplicates > 0 && <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">⚠ 发现 {r.duplicates} 道重复题目</p>}
                      {r.errors.map((e, j) => <p key={j} className="text-xs text-red-600 dark:text-red-400 mt-1">✕ {e}</p>)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
