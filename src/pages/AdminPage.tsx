import { useState, useEffect, useRef } from 'react';
import { Layout } from '../components/Layout';
import { TemplateImporter } from '../components/TemplateImporter';
import { ApiImporter } from '../components/ApiImporter';
import { api } from '../lib/api';
import { loadRiddlesFromJSON } from '../data/jsonLoader';
import {
  Download, Upload, FileJson, FileText, FileSpreadsheet, FileDown,
  Settings, Database, Loader2, AlertCircle, CheckCircle, AlertTriangle,
  Key, Plus, Trash2, Copy,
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
  const [showApiImporter, setShowApiImporter] = useState(false);
  const [showApiKeys, setShowApiKeys] = useState(false);
  const [apiKeys, setApiKeys] = useState<any[]>([]);
  const [showCreateKeyModal, setShowCreateKeyModal] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyDescription, setNewKeyDescription] = useState('');
  const [newKeyEnvironment, setNewKeyEnvironment] = useState<'live' | 'test'>('test');
  const [newKeyExpiration, setNewKeyExpiration] = useState<number | null>(null);
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [apiStats, setApiStats] = useState<any>(null);
  const [showApiDashboard, setShowApiDashboard] = useState(false);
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
        downloadBlob(`<!DOCTYPE html><html lang="zh-CN"><head><link rel="icon" type="image/x-icon" href="public\images\light_bulb.png"<meta charset="UTF-8"><title>谜题导出</title><style>body{font-family:system-ui;max-width:800px;margin:0 auto;padding:2rem}.r{border:1px solid #ddd;padding:1rem;margin-bottom:1rem;border-radius:8px}.q{font-weight:600}.a{color:#059669}</style></head><body><h1>谜题合集</h1>${riddles.map(r => `<div class="r"><div class="q">${r.question}</div>${includeAnswers ? `<div class="a">答案：${r.answer}</div>` : ''}</div>`).join('')}</body></html>`, `riddles-${selectedPack}.html`, 'text/html');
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
    alert(`成功导入 ${records.length} 道题目！`);
    setShowTemplateImporter(false);
  };

  const handleCreateApiKey = async () => {
    if (!newKeyName.trim()) {
      alert('请输入 API Key 名称');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/api/api-keys', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newKeyName,
          description: newKeyDescription,
          environment: newKeyEnvironment,
          expirationDays: newKeyExpiration,
          permissions: ['read:questions', 'read:categories'],
        }),
      });

      const data = await response.json();
      if (data.success) {
        setCreatedKey(data.data.rawKey);
        setNewKeyName('');
        setNewKeyDescription('');
        setNewKeyExpiration(null);
        loadApiKeys();
      } else {
        alert('创建失败: ' + data.error);
      }
    } catch (error) {
      alert('创建失败，请检查网络连接');
    }
  };

  const handleDeleteApiKey = async (keyId: string) => {
    if (!confirm('确定要删除这个 API Key 吗？')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:3000/api/api-keys/${keyId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (data.success) {
        loadApiKeys();
      } else {
        alert('删除失败: ' + data.error);
      }
    } catch (error) {
      alert('删除失败，请检查网络连接');
    }
  };

  const loadApiKeys = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/api/api-keys', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (data.success) {
        setApiKeys(data.data);
      }
    } catch (error) {
      console.error('加载 API Keys 失败:', error);
    }
  };

  const loadApiStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/api/api-keys/logs', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (data.success) {
        setApiStats(data.data);
      }
    } catch (error) {
      console.error('加载 API 统计失败:', error);
    }
  };

  useEffect(() => {
    if (showApiKeys) {
      loadApiKeys();
    }
  }, [showApiKeys]);

  useEffect(() => {
    if (showApiDashboard) {
      loadApiStats();
    }
  }, [showApiDashboard]);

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
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Upload className="w-5 h-5 text-amber-600" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">导入验证</h2>
          </div>
          <div className="flex gap-3 mb-4">
            <button
              onClick={() => { setShowTemplateImporter(!showTemplateImporter); setShowApiImporter(false); setShowApiKeys(false); }}
              className={`inline-flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-medium transition-colors ${showTemplateImporter
                  ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                  : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
                }`}
            >
              <Upload className="w-4 h-4" />
              模板导入器
            </button>
            <button
              onClick={() => { setShowApiImporter(!showApiImporter); setShowTemplateImporter(false); setShowApiKeys(false); }}
              className={`inline-flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-medium transition-colors ${showApiImporter
                  ? 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300'
                  : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
                }`}
            >
              <Upload className="w-4 h-4" />
              API导入器
            </button>
            <p className="text-sm text-gray-500 dark:text-gray-400 self-center">或上传JSON文件以检测格式和重复</p>
          </div>

          {showTemplateImporter ? (
            <TemplateImporter onImport={handleTemplateImport} onCancel={() => setShowTemplateImporter(false)} />
          ) : showApiImporter ? (
            <ApiImporter onCancel={() => setShowApiImporter(false)} />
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
                <div key={i} className={`p-4 rounded-xl border ${r.status === 'ok' ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' :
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

        {/* API Key Management */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Key className="w-5 h-5 text-purple-600" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">API 密钥管理</h2>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => { setShowApiDashboard(!showApiDashboard); setShowTemplateImporter(false); setShowApiImporter(false); setShowApiKeys(false); }}
                className={`inline-flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-medium transition-colors ${showApiDashboard
                    ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                    : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
                  }`}
              >
                {showApiDashboard ? '隐藏统计' : '查看统计'}
              </button>
              <button
                onClick={() => { setShowApiKeys(!showApiKeys); setShowTemplateImporter(false); setShowApiImporter(false); setShowApiDashboard(false); }}
                className={`inline-flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-medium transition-colors ${showApiKeys
                    ? 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300'
                    : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
                  }`}
              >
                {showApiKeys ? '隐藏' : '管理'}
              </button>
            </div>
          </div>

          {showApiDashboard && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{apiStats?.length || 0}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">总请求数</p>
                </div>
                <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {apiStats?.filter((log: any) => log.status === 200).length || 0}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">成功请求</p>
                </div>
                <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {apiStats?.filter((log: any) => log.status >= 400).length || 0}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">失败请求</p>
                </div>
                <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
                  <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                    {apiStats?.length > 0 ? Math.round(apiStats.reduce((sum: number, log: any) => sum + (log.latency || 0), 0) / apiStats.length) : 0}ms
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">平均响应时间</p>
                </div>
              </div>

              {apiStats && apiStats.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">最近请求</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                          <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">端点</th>
                          <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">方法</th>
                          <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">状态</th>
                          <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">延迟</th>
                          <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">时间</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                        {apiStats.slice(0, 10).map((log: any, index: number) => (
                          <tr key={index} className="bg-white dark:bg-gray-800">
                            <td className="px-3 py-2 text-gray-900 dark:text-white max-w-xs truncate">{log.endpoint}</td>
                            <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{log.method}</td>
                            <td className="px-3 py-2">
                              <span className={`px-2 py-0.5 rounded text-xs font-medium ${log.status === 200
                                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                  : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                }`}>
                                {log.status}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{log.latency}ms</td>
                            <td className="px-3 py-2 text-gray-500 dark:text-gray-400 text-xs">
                              {new Date(log.timestamp).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {showApiKeys && (
            <div className="space-y-4">
              <button
                onClick={() => setShowCreateKeyModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 rounded-xl text-sm font-medium hover:bg-purple-100 transition-colors"
              >
                <Plus className="w-4 h-4" />
                创建新密钥
              </button>

              {apiKeys.length === 0 ? (
                <div className="p-8 text-center border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl">
                  <p className="text-sm text-gray-500 dark:text-gray-400">没有 API 密钥</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">创建一个 API 密钥以开始使用 API</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {apiKeys.map((key) => (
                    <div key={key.id} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <p className="font-medium text-gray-900 dark:text-white">{key.name}</p>
                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${key.environment === 'live'
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                              }`}>
                              {key.environment === 'live' ? '生产环境' : '测试环境'}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${key.status === 'active'
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                              }`}>
                              {key.status === 'active' ? '活跃' : '禁用'}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{key.description || '无描述'}</p>
                          <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                            <span>前缀: {key.prefix}</span>
                            <span>请求次数: {key.requestCount}</span>
                            {key.lastUsed && <span>最后使用: {new Date(key.lastUsed).toLocaleDateString()}</span>}
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteApiKey(key.id)}
                          className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                          title="删除"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Create API Key Modal */}
        {showCreateKeyModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">创建 API 密钥</h3>
                <button
                  onClick={() => setShowCreateKeyModal(false)}
                  className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <Trash2 className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {createdKey ? (
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
                    <p className="text-sm font-medium text-green-800 dark:text-green-200 mb-2">API 密钥已创建</p>
                    <p className="text-xs text-green-700 dark:text-green-300 mb-3">请立即复制此密钥，您将无法再次看到它。</p>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 p-2 bg-white dark:bg-gray-800 rounded text-xs font-mono text-gray-900 dark:text-white break-all">
                        {createdKey}
                      </code>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(createdKey);
                          alert('已复制到剪贴板');
                        }}
                        className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors"
                      >
                        <Copy className="w-4 h-4 text-green-600 dark:text-green-400" />
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => { setShowCreateKeyModal(false); setCreatedKey(null); }}
                    className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                  >
                    关闭
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">名称</label>
                    <input
                      type="text"
                      value={newKeyName}
                      onChange={(e) => setNewKeyName(e.target.value)}
                      placeholder="例如：移动应用 API"
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">描述（可选）</label>
                    <input
                      type="text"
                      value={newKeyDescription}
                      onChange={(e) => setNewKeyDescription(e.target.value)}
                      placeholder="密钥用途说明"
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">环境</label>
                    <select
                      value={newKeyEnvironment}
                      onChange={(e) => setNewKeyEnvironment(e.target.value as 'live' | 'test')}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white"
                    >
                      <option value="test">测试环境</option>
                      <option value="live">生产环境</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">过期天数（可选）</label>
                    <input
                      type="number"
                      value={newKeyExpiration || ''}
                      onChange={(e) => setNewKeyExpiration(e.target.value ? parseInt(e.target.value) : null)}
                      placeholder="留空表示永不过期"
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white"
                    />
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => setShowCreateKeyModal(false)}
                      className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                    >
                      取消
                    </button>
                    <button
                      onClick={handleCreateApiKey}
                      className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-medium transition-colors"
                    >
                      创建
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
