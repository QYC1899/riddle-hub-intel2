import { useState } from 'react';
import { Layout } from '../components/Layout';
import { packs } from '../data/packs';
import { loadRiddles } from '../data/riddles';
import { Download, Upload, FileJson, FileText, FileSpreadsheet, FileDown, Settings, Database, Loader2 } from 'lucide-react';
import type { ExportFormat, Riddle } from '../types';

export function AdminPage() {
  const [selectedPack, setSelectedPack] = useState<string>('all');
  const [includeAnswers, setIncludeAnswers] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const totalRiddles = packs.reduce((s, p) => s + p.riddleCount, 0);

  const handleExport = async (format: ExportFormat) => {
    setIsExporting(true);
    try {
      let riddles: Riddle[] = [];
      if (selectedPack === 'all') {
        riddles = (await Promise.all(packs.map(p => loadRiddles(p.id)))).flat();
      } else {
        riddles = await loadRiddles(selectedPack);
      }

      let content: string;
      let filename: string;
      let mimeType: string;

      switch (format) {
        case 'json':
          content = JSON.stringify(riddles, null, 2);
          filename = `riddles-${selectedPack}.json`;
          mimeType = 'application/json';
          break;
        case 'csv': {
          const headers = ['id', 'question', 'answer', 'category', 'difficulty', 'tags', 'packId'].join(',');
          const rows = riddles.map(r => [
            r.id,
            `"${r.question.replace(/"/g, '""')}"`,
            includeAnswers ? `"${r.answer.replace(/"/g, '""')}"` : '',
            r.category,
            r.difficulty,
            r.tags.join(';'),
            r.packId,
          ].join(','));
          content = [headers, ...rows].join('\n');
          filename = `riddles-${selectedPack}.csv`;
          mimeType = 'text/csv';
          break;
        }
        case 'md':
          content = riddles.map(r =>
            `## ${r.title}\n\n**问题：** ${r.question}\n\n${
              includeAnswers ? `**答案：** ${r.answer}\n\n` : ''
            }**分类：** ${r.category}  **难度：** ${r.difficulty}  **标签：** ${r.tags.join(', ')}\n`
          ).join('\n---\n\n');
          filename = `riddles-${selectedPack}.md`;
          mimeType = 'text/markdown';
          break;
        case 'html':
          content = `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="UTF-8">
<title>谜题导出</title>
<style>body{font-family:system-ui,sans-serif;max-width:800px;margin:0 auto;padding:2rem}
.r{border:1px solid #ddd;padding:1rem;margin-bottom:1rem;border-radius:8px}
.q{font-weight:600}.a{color:#059669;margin-top:.5rem}.m{font-size:.875rem;color:#666;margin-top:.5rem}
</style></head><body>
<h1>谜题合集</h1><p>共 ${riddles.length} 道谜题</p>
${riddles.map(r => `<div class="r">
<div class="q">${r.question}</div>
${includeAnswers ? `<div class="a">答案：${r.answer}</div>` : ''}
<div class="m">${r.category} · ${r.difficulty} · ${r.tags.join(', ')}</div>
</div>`).join('')}
</body></html>`;
          filename = `riddles-${selectedPack}.html`;
          mimeType = 'text/html';
          break;
        default:
          throw new Error(`Format ${format} not supported`);
      }

      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click();
      document.body.removeChild(a); URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('导出失败，请重试。');
    } finally {
      setIsExporting(false);
    }
  };

  const exportFormats: { format: ExportFormat; label: string; icon: React.ElementType; description: string }[] = [
    { format: 'json', label: 'JSON', icon: FileJson, description: '结构化数据格式' },
    { format: 'csv', label: 'CSV', icon: FileSpreadsheet, description: '表格格式' },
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
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Database className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">数据库统计</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: '总谜题数', value: totalRiddles.toLocaleString() },
              { label: '题库数量', value: packs.length },
              { label: '2000题系列', value: '25 册' },
              { label: '5000题系列', value: '6 册' },
            ].map(s => (
              <div key={s.label} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Export */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Download className="w-5 h-5 text-emerald-600" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">导出谜题</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">选择题库</label>
              <select
                value={selectedPack}
                onChange={e => setSelectedPack(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white text-sm"
              >
                <option value="all">全部题库（{totalRiddles.toLocaleString()} 题）</option>
                <optgroup label="2000题系列">
                  {packs.filter(p => p.id.startsWith('2k-')).map(pack => (
                    <option key={pack.id} value={pack.id}>{pack.name}</option>
                  ))}
                </optgroup>
                <optgroup label="5000题系列">
                  {packs.filter(p => p.id.startsWith('5k-')).map(pack => (
                    <option key={pack.id} value={pack.id}>{pack.name}</option>
                  ))}
                </optgroup>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">选项</label>
              <label className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-700 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeAnswers}
                  onChange={e => setIncludeAnswers(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">包含答案</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {exportFormats.map(({ format, label, icon: Icon, description }) => (
              <button
                key={format}
                type="button"
                onClick={() => handleExport(format)}
                disabled={isExporting}
                className="p-4 border border-gray-200 dark:border-gray-600 rounded-xl hover:border-blue-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-left"
              >
                {isExporting
                  ? <Loader2 className="w-6 h-6 text-gray-400 animate-spin mb-2" />
                  : <Icon className="w-6 h-6 text-blue-600 dark:text-blue-400 mb-2" />
                }
                <p className="font-medium text-gray-900 dark:text-white text-sm">{label}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{description}</p>
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-gray-400">导出全部题库会先加载所有文件，可能需要几秒钟。</p>
        </div>

        {/* Import */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center gap-3 mb-4">
            <Upload className="w-5 h-5 text-amber-600" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">添加新谜题</h2>
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">
            在 <code className="bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded text-xs font-mono">riddles/</code> 目录下放置 .md 文件，应用会自动加载。
          </p>
          <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 text-sm font-mono text-gray-700 dark:text-gray-300 space-y-1">
            <p className="text-gray-500 dark:text-gray-500"># 支持的命名格式</p>
            <p>脑筋急转弯2000题（<span className="text-blue-600">N</span>）.md  → 2000题系列第N册</p>
            <p>脑筋急转弯5000题（<span className="text-amber-600">N</span>）.md  → 5000题系列第N册</p>
            <p className="text-gray-500 dark:text-gray-500 mt-2"># 每行格式</p>
            <p>1、谜面：...题目... ——  谜底：...答案...</p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
