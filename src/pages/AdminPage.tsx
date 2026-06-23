import { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { api } from '../lib/api';
import { loadRiddlesFromJSON } from '../data/jsonLoader';
import { Download, Upload, FileJson, FileText, FileSpreadsheet, FileDown, Settings, Database, Loader2 } from 'lucide-react';
import type { Riddle } from '../types';

export function AdminPage() {
  const [selectedPack, setSelectedPack] = useState<string>('all');
  const [includeAnswers, setIncludeAnswers] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState({ current: 0, total: 0, message: '' });
  const [packs, setPacks] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    api.getBooks().then(books => {
      setPacks(books);
    });
    api.getStats().then(statsData => {
      setStats(statsData);
    });
  }, []);

  const totalRiddles = stats?.totalQuestions || 0;

  const handleExport = async (format: ExportFormat) => {
    setIsExporting(true);
    setExportProgress({ current: 0, total: 0, message: '准备导出...' });
    try {
      let riddles: Riddle[] = [];
      if (selectedPack === 'all') {
        // Export first 50 packs only to avoid performance issues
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

      switch (format) {
        case 'json': {
          const content = JSON.stringify(riddles, null, 2);
          downloadBlob(content, `riddles-${selectedPack}.json`, 'application/json');
          break;
        }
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
          const content = [headers, ...rows].join('\n');
          downloadBlob(content, `riddles-${selectedPack}.csv`, 'text/csv');
          break;
        }
        case 'md': {
          const content = riddles.map(r =>
            `## ${r.title}\n\n**问题：** ${r.question}\n\n${
              includeAnswers ? `**答案：** ${r.answer}\n\n` : ''
            }**分类：** ${r.category}  **难度：** ${r.difficulty}  **标签：** ${r.tags.join(', ')}\n`
          ).join('\n---\n\n');
          downloadBlob(content, `riddles-${selectedPack}.md`, 'text/markdown');
          break;
        }
        case 'html': {
          const content = `<!DOCTYPE html>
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
          downloadBlob(content, `riddles-${selectedPack}.html`, 'text/html');
          break;
        }
        case 'xlsx': {
          const XLSX = await import('xlsx');
          const rows = riddles.map(r => ({
            ID: r.id,
            问题: r.question,
            答案: includeAnswers ? r.answer : '',
            分类: r.category,
            难度: r.difficulty,
            标签: r.tags.join('; '),
            题库: r.packName,
          }));
          const ws = XLSX.utils.json_to_sheet(rows);
          const wb = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(wb, ws, '谜题');
          XLSX.writeFile(wb, `riddles-${selectedPack}.xlsx`);
          break;
        }
        case 'docx': {
          const { Document, Packer, Paragraph, TextRun } = await import('docx');
          const children = riddles.flatMap(r => [
            new Paragraph({
              children: [new TextRun({ text: `问题：${r.question}`, bold: true })],
              spacing: { after: 200 },
            }),
            ...(includeAnswers
              ? [new Paragraph({
                  children: [new TextRun({ text: `答案：${r.answer}`, color: '16A34A' })],
                  spacing: { after: 100 },
                })]
              : []),
            new Paragraph({
              children: [new TextRun({ text: `分类：${r.category} | 难度：${r.difficulty}`, size: 20, color: '6B7280' })],
              spacing: { after: 400 },
            }),
          ]);
          const doc = new Document({
            sections: [{ properties: {}, children }],
          });
          const blob = await Packer.toBlob(doc);
          downloadUrl(URL.createObjectURL(blob), `riddles-${selectedPack}.docx`);
          break;
        }
        case 'pdf': {
          const { jsPDF } = await import('jspdf');
          const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4',
          });
          doc.setFont('helvetica');
          let y = 20;
          const pageHeight = doc.internal.pageSize.getHeight();
          const margin = 15;
          const lineHeight = 7;

          doc.setFontSize(16);
          doc.text('谜题合集', margin, y);
          y += 10;
          doc.setFontSize(10);
          doc.text(`共 ${riddles.length} 道谜题`, margin, y);
          y += 8;

          for (const r of riddles) {
            if (y > pageHeight - 30) {
              doc.addPage();
              y = 20;
            }
            doc.setFontSize(11);
            const qLines = doc.splitTextToSize(r.question, 180);
            doc.text(qLines, margin, y);
            y += qLines.length * lineHeight;

            if (includeAnswers) {
              doc.setTextColor(22, 163, 74);
              doc.setFontSize(10);
              const aLines = doc.splitTextToSize(`答案：${r.answer}`, 180);
              doc.text(aLines, margin, y);
              y += aLines.length * lineHeight;
              doc.setTextColor(0, 0, 0);
            }

            doc.setFontSize(8);
            doc.setTextColor(107, 114, 128);
            doc.text(`${r.category} · ${r.difficulty}`, margin, y);
            doc.setTextColor(0, 0, 0);
            y += lineHeight + 2;
          }
          doc.save(`riddles-${selectedPack}.pdf`);
          break;
        }
        default:
          throw new Error(`Format ${format} not supported`);
      }
    } catch (err) {
      console.error(err);
      alert('导出失败，请重试。');
    } finally {
      setIsExporting(false);
    }
  };

  const downloadBlob = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    downloadUrl(URL.createObjectURL(blob), filename);
  };

  const downloadUrl = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  type ExportFormat = 'json' | 'csv' | 'md' | 'html' | 'xlsx' | 'docx' | 'pdf';

  const exportFormats: { format: ExportFormat; label: string; icon: React.ElementType; description: string }[] = [
    { format: 'json', label: 'JSON', icon: FileJson, description: '结构化数据格式' },
    { format: 'csv', label: 'CSV', icon: FileSpreadsheet, description: '表格格式' },
    { format: 'xlsx', label: 'Excel', icon: FileSpreadsheet, description: 'Excel表格' },
    { format: 'md', label: 'Markdown', icon: FileText, description: '文档格式' },
    { format: 'html', label: 'HTML', icon: FileDown, description: '网页格式' },
    { format: 'docx', label: 'Word', icon: FileText, description: 'Word文档' },
    { format: 'pdf', label: 'PDF', icon: FileDown, description: 'PDF文档' },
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
              { label: '<200题系列', value: stats?.categories?.['<200'] || 0 },
              { label: '600题系列', value: stats?.categories?.['600'] || 0 },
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
                <option value="all">全部题库（前50册，共{totalRiddles.toLocaleString()} 题）</option>
                {Object.entries(stats?.categories || {}).sort().map(([range, count]) => (
                  <optgroup key={range} label={`${range}题系列 (${count} 册)`}>
                    {packs.filter((p: any) => p.range === range).slice(0, 20).map((pack: any) => (
                      <option key={pack.id} value={pack.id}>{pack.name}</option>
                    ))}
                  </optgroup>
                ))}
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
          
          {/* Progress Indicator */}
          {isExporting && (
            <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
              <div className="flex items-center gap-3 mb-2">
                <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                <span className="text-sm font-medium text-blue-900 dark:text-blue-100">导出中...</span>
              </div>
              <div className="mb-2">
                <div className="w-full bg-blue-200 dark:bg-blue-800 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${exportProgress.total > 0 ? (exportProgress.current / exportProgress.total) * 100 : 0}%` }}
                  />
                </div>
              </div>
              <p className="text-xs text-blue-700 dark:text-blue-300">
                {exportProgress.message}
                {exportProgress.total > 0 && ` (${exportProgress.current}/${exportProgress.total})`}
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {	exportFormats.map(({ format, label, icon: Icon, description }) => (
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
          <p className="mt-3 text-xs text-gray-400">导出全部题库会先加载前50册文件，可能需要几秒钟。</p>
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
