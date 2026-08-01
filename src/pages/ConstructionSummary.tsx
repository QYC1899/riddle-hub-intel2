import { useState } from 'react';
import { Layout } from '../components/Layout';
import {
  BookOpen, Layers, FileJson, Database, Terminal, Cpu, Package, Settings, BarChart3,
  ChevronDown, ChevronRight, Shield, GitBranch
} from 'lucide-react';

/* ── Tree node ─────────────────────────────────────────────── */
function TreeNode({
  label, depth, meta, children
}: {
  label: string; depth: number; meta?: string; children?: React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = !!children;
  return (
    <div>
      <div
        className="flex items-center gap-1.5 py-0.5 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400"
        style={{ marginLeft: depth > 0 ? 24 : 0 }}
        onClick={() => hasChildren && setExpanded(!expanded)}
      >
        {hasChildren
          ? (expanded
              ? <ChevronDown className="w-3 h-3 flex-shrink-0" />
              : <ChevronRight className="w-3 h-3 flex-shrink-0" />)
          : <span className="w-3 flex-shrink-0" />}
        <span className={depth === 0 ? 'font-bold text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400'}>
          {label}
        </span>
        {meta && <span className="text-xs text-gray-400 dark:text-gray-500 ml-2">// {meta}</span>}
      </div>
      {hasChildren && expanded && <div>{children}</div>}
    </div>
  );
}

/* ── Section type ──────────────────────────────────────────── */
type SectionDef = {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  content: React.ReactNode;
};

/* ── Sections ──────────────────────────────────────────────── */
const sections: SectionDef[] = [
  {
    id: 'overview',
    title: '项目概览',
    icon: BookOpen,
    content: (
      <div className="space-y-4">
        <p className="text-gray-700 dark:text-gray-300">
          <strong>谜题大全 (Riddle Hub)</strong> 是一个基于 React + TypeScript 的全功能脑筋急转弯查询与管理平台。
          项目从 51费宝网 (51feibao.com) 爬取数据，经过整理后提供给用户浏览、搜索、收藏和答题挑战等功能。
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: '前端框架', value: 'React 18 + Vite 5' },
            { label: '语言', value: 'TypeScript 5.5' },
            { label: '路由', value: 'React Router v7' },
            { label: '样式', value: 'Tailwind CSS 3' },
            { label: '后端 (可选)', value: 'Express 5' },
            { label: '数据库', value: 'Supabase / JSON' },
            { label: '图表', value: 'Recharts' },
            { label: '动效', value: 'Framer Motion' },
          ].map((item) => (
            <div key={item.label} className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{item.label}</p>
              <p className="text-sm font-medium text-gray-900 dark:text-white">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'data',
    title: '数据统计',
    icon: BarChart3,
    content: (
      <div className="space-y-4">
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-5 text-center">
          <p className="text-4xl font-bold text-blue-600 dark:text-blue-400 mb-1">694,394</p>
          <p className="text-sm text-blue-600/70 dark:text-blue-400/70">道脑筋急转弯题目</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {[
            { range: '<200', packs: 448, questions: 40660, avg: 91, color: 'from-sky-400 to-blue-500' },
            { range: '600', packs: 203, questions: 121795, avg: 600, color: 'from-violet-400 to-purple-500' },
            { range: '700', packs: 246, questions: 178955, avg: 727, color: 'from-cyan-400 to-blue-500' },
            { range: '1000', packs: 55, questions: 54997, avg: 1000, color: 'from-emerald-400 to-teal-500' },
            { range: '2000', packs: 84, questions: 167993, avg: 2000, color: 'from-orange-400 to-amber-500' },
            { range: '5000', packs: 26, questions: 129994, avg: 5000, color: 'from-rose-400 to-pink-500' },
          ].map((cat) => (
            <div key={cat.range} className={`p-4 rounded-xl bg-gradient-to-br ${cat.color} text-white`}>
              <p className="text-lg font-bold">{cat.range}题系列</p>
              <p className="text-sm opacity-90">{cat.packs} 册</p>
              <p className="text-sm opacity-90">{cat.questions.toLocaleString()} 题</p>
              <p className="text-xs opacity-75 mt-1">平均 {cat.avg} 题/册</p>
            </div>
          ))}
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <p className="font-semibold mb-2 text-gray-900 dark:text-white">数据增长</p>
          <div className="space-y-2">
            {[
              { date: '2026-07-01', riddles: 515439, packs: 816 },
              { date: '2026-07-05', riddles: 540000, packs: 850 },
              { date: '2026-07-10', riddles: 580000, packs: 900 },
              { date: '2026-07-15', riddles: 620000, packs: 950 },
              { date: '2026-07-20', riddles: 680000, packs: 1000 },
              { date: '2026-07-21', riddles: 694394, packs: 1062 },
            ].map((row) => (
              <div key={row.date} className="flex items-center gap-3 text-sm">
                <span className="text-gray-500 dark:text-gray-400 w-24 flex-shrink-0">{row.date}</span>
                <div className="flex-1 bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${(row.riddles / 694394) * 100}%` }} />
                </div>
                <span className="text-gray-700 dark:text-gray-300 font-medium w-28 text-right">{row.riddles.toLocaleString()}</span>
                <span className="text-gray-500 dark:text-gray-400 w-16 text-right">{row.packs}册</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'architecture',
    title: '项目架构',
    icon: Layers,
    content: (
      <div className="space-y-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="p-4 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
            <p className="font-semibold font-mono text-sm text-gray-900 dark:text-white">riddle-hub-intel2/</p>
          </div>
          <div className="p-4 font-mono text-sm">
            <TreeNode label="public/" depth={0} meta="静态资源">
              <TreeNode label="packs-metadata.json" depth={1} meta="全量元数据 (1062条)" />
              <TreeNode label="packs/" depth={1} meta="1062个题目包文件" />
              <TreeNode label="questions.json" depth={1} meta="旧版问题 (已弃用)" />
              <TreeNode label="pack-browser.html" depth={1} meta="独立数据浏览工具" />
            </TreeNode>
            <TreeNode label="src/" depth={0}>
              <TreeNode label="App.tsx" depth={1} meta="路由配置" />
              <TreeNode label="pages/" depth={1} meta="23个页面组件" />
              <TreeNode label="components/" depth={1} meta="通用UI组件" />
              <TreeNode label="context/" depth={1} meta="7个Context Provider" />
              <TreeNode label="data/" depth={1} meta="数据加载层" />
              <TreeNode label="lib/" depth={1} meta="API封装 + Supabase" />
              <TreeNode label="types/" depth={1} meta="TypeScript类型" />
              <TreeNode label="hooks/" depth={1} meta="自定义Hooks" />
              <TreeNode label="utils/" depth={1} meta="工具函数" />
            </TreeNode>
            <TreeNode label="server/" depth={0} meta="Express后端 (可选)" />
            <TreeNode label="fetch-51feibao.js" depth={0} meta="爬虫脚本" />
            <TreeNode label="regenerate-metadata.js" depth={0} meta="元数据重建" />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
          <p className="font-semibold mb-3 text-gray-900 dark:text-white">数据流架构</p>
          <div className="flex items-center gap-2 flex-wrap text-sm">
            <span className="px-3 py-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg">51费宝网</span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="px-3 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-lg">fetch-51feibao.js</span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="px-3 py-1.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg">public/packs/*.json</span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="px-3 py-1.5 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-lg">jsonLoader.ts</span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg">React UI</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'routes',
    title: '路由系统',
    icon: GitBranch,
    content: (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              <th className="text-left py-2 px-3 font-medium text-gray-500 dark:text-gray-400">路由</th>
              <th className="text-left py-2 px-3 font-medium text-gray-500 dark:text-gray-400">页面组件</th>
              <th className="text-left py-2 px-3 font-medium text-gray-500 dark:text-gray-400">权限</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {([
              ['/ (HashRouter)', 'HomePage', '公开'],
              ['/packs', 'PacksPage', '公开'],
              ['/pack/:packId', 'PackDetailPage', '公开'],
              ['/riddle/:riddleId', 'RiddleDetailPage', '公开'],
              ['/favorites', 'FavoritesPage', '公开'],
              ['/progress', 'ProgressPage', '公开'],
              ['/search', 'SearchPage', '公开'],
              ['/random', 'RandomChallengePage', '公开'],
              ['/quiz', 'QuizPage', '公开'],
              ['/achievements', 'AchievementsPage', '公开'],
              ['/stats', 'StatsPage', '公开'],
              ['/settings', 'SettingsPage', '公开'],
              ['/api-docs', 'ApiDocsPage', '公开'],
              ['/api-export', 'ApiExportPage', '公开'],
              ['/login', 'LoginPage', '公开'],
              ['/register', 'RegisterPage', '公开'],
              ['/changelog', 'ChangelogPage', '公开'],
              ['/dashboard', 'DashboardPage', '公开'],
              ['/construction-summary', 'ConstructionSummary (this)', '公开'],
              ['/terms', 'TermsPage', '公开'],
              ['/privacy', 'PrivacyPage', '公开'],
              ['/admin', 'AdminPage', 'Admin/Moderator'],
              ['/profile', 'ProfilePage', '需登录'],
            ] as const).map(([route, page, auth]) => (
              <tr key={route} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                <td className="py-2 px-3 font-mono text-blue-600 dark:text-blue-400">{route}</td>
                <td className="py-2 px-3 text-gray-700 dark:text-gray-300">{page}</td>
                <td className="py-2 px-3">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                    auth === '公开'
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                      : auth === 'Admin/Moderator'
                        ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                        : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300'
                  }`}>{auth}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ),
  },
  {
    id: 'providers',
    title: 'Context Providers',
    icon: Settings,
    content: (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {[
          { name: 'ThemeContext', desc: '主题切换 (亮/暗/Apple)' },
          { name: 'AuthContext', desc: '用户认证状态' },
          { name: 'ProgressContext', desc: '学习进度追踪' },
          { name: 'SearchContext', desc: '全局搜索' },
          { name: 'StatsContext', desc: '数据统计' },
          { name: 'AchievementsContext', desc: '成就系统' },
        ].map((ctx) => (
          <div key={ctx.name} className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <p className="font-mono text-sm font-medium text-blue-600 dark:text-blue-400">{ctx.name}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{ctx.desc}</p>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'api',
    title: 'API 层',
    icon: Terminal,
    content: (
      <div className="space-y-3">
        <p className="text-gray-700 dark:text-gray-300">
          位于 <code className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-sm">src/lib/api.ts</code>，封装了以下功能：
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {[
            'getBooks() - 获取所有包',
            'getQuestions() - 分页加载题目',
            'search() - 全文搜索',
            'getStats() - 统计数据',
            'CRUD 用户管理',
            'CRUD 文章管理',
            '评论系统',
            '通知系统',
            '文件上传 (模拟)',
            'AI 摘要/标签 (模拟)',
            'API Key 管理',
            '速率限制 (100/h, 1000/d)',
          ].map((item) => (
            <div key={item} className="bg-white dark:bg-gray-800 rounded-lg p-2.5 border border-gray-200 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300">{item}</div>
          ))}
        </div>
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3 text-sm text-yellow-700 dark:text-yellow-300">
          <strong>注意：</strong> 目前使用 localStorage 作为后端存储的模拟层，生产环境应替换为真实后端 (Supabase/Express)。
        </div>
      </div>
    ),
  },
  {
    id: 'scripts',
    title: '核心脚本',
    icon: FileJson,
    content: (
      <div className="space-y-3">
        {[
          {
            name: 'fetch-51feibao.js',
            desc: '爬虫脚本 — 从 51费宝网 爬取脑筋急转弯数据',
            details: [
              '支持 GBK/GB2312 编码自动检测',
              '正则解析 HTML 提取谜面/谜底',
              '自动保存到 public/packs/ 和更新元数据',
              '支持断点续传 (从指定 packId 开始)',
              '请求间隔 1s 避免被封',
            ],
            usage: 'node fetch-51feibao.js',
          },
          {
            name: 'regenerate-metadata.js',
            desc: '元数据重建 — 从 pack 文件重新生成 packs-metadata.json',
            details: [
              '扫描 public/packs/ 目录',
              '读取每个 JSON 文件统计数量',
              '按范围分组统计总数',
              '同时写入 public/ 和 dist/',
            ],
            usage: 'node regenerate-metadata.js',
          },
        ].map((script) => (
          <div key={script.name} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
              <div className="flex items-center justify-between">
                <p className="font-mono font-semibold text-blue-600 dark:text-blue-400">{script.name}</p>
                <code className="px-2 py-0.5 bg-gray-200 dark:bg-gray-700 rounded text-xs text-gray-600 dark:text-gray-300">{script.usage}</code>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{script.desc}</p>
            </div>
            <div className="p-4 space-y-1">
              {script.details.map((detail, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <span className="text-blue-500 mt-1 flex-shrink-0">&bull;</span>
                  <span>{detail}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'deps',
    title: '依赖清单',
    icon: Package,
    content: (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {[
          { name: 'react', ver: '^18.3.1', type: 'runtime' },
          { name: 'react-dom', ver: '^18.3.1', type: 'runtime' },
          { name: 'react-router-dom', ver: '^7.18.0', type: 'runtime' },
          { name: 'lucide-react', ver: '^0.344.0', type: 'runtime' },
          { name: 'framer-motion', ver: '^12.42.2', type: 'runtime' },
          { name: 'recharts', ver: '^3.10.0', type: 'runtime' },
          { name: '@supabase/supabase-js', ver: '^2.57.4', type: 'runtime' },
          { name: 'express', ver: '^5.2.1', type: 'runtime' },
          { name: 'vite', ver: '^5.4.2', type: 'dev' },
          { name: 'typescript', ver: '^5.5.3', type: 'dev' },
          { name: 'tailwindcss', ver: '^3.4.1', type: 'dev' },
          { name: 'concurrently', ver: '^8.2.2', type: 'dev' },
        ].map((dep) => (
          <div key={dep.name} className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <p className="font-mono text-sm font-medium text-gray-900 dark:text-white">{dep.name}</p>
              <span className={`px-2 py-0.5 rounded text-xs ${dep.type === 'runtime' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'}`}>{dep.type}</span>
            </div>
            <p className="text-xs text-gray-400 mt-1">{dep.ver}</p>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'data-files',
    title: '数据文件结构',
    icon: Database,
    content: (
      <div className="space-y-3">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="p-4 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
            <p className="font-mono font-semibold text-gray-900 dark:text-white">packs-metadata.json</p>
            <p className="text-sm text-gray-500">元数据文件 (173,580 bytes)</p>
          </div>
          <div className="p-4">
            <pre className="bg-gray-900 text-gray-100 rounded-lg p-3 text-xs overflow-x-auto">{`{
  "id": "pack-0",
  "url": "https://www.51feibao.com/view/...",
  "title": "脑筋急转弯的题目全集120个",
  "range": "<200",
  "count": 86
}`}</pre>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="p-4 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
            <p className="font-mono font-semibold text-gray-900 dark:text-white">public/packs/pack-n.json</p>
            <p className="text-sm text-gray-500">完整题目文件 (共 1,062 个)</p>
          </div>
          <div className="p-4">
            <pre className="bg-gray-900 text-gray-100 rounded-lg p-3 text-xs overflow-x-auto">{`{
  "url": "https://...",
  "title": "脑筋急转弯...",
  "range": "<200",
  "count": 86,
  "items": [
    { "question": "...", "answer": "..." }
  ]
}`}</pre>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'npm-scripts',
    title: 'NPM 脚本',
    icon: Terminal,
    content: (
      <div className="space-y-2">
        {[
          { script: 'npm run dev', desc: '启动 Vite 开发服务器' },
          { script: 'npm run build', desc: '生产构建' },
          { script: 'npm run preview', desc: '预览构建结果' },
          { script: 'npm run dev:server', desc: '启动 Express 后端' },
          { script: 'npm run dev:all', desc: '前后端同时启动' },
          { script: 'npm run lint', desc: 'ESLint 检查' },
          { script: 'npm run typecheck', desc: 'TS 类型检查' },
        ].map((cmd) => (
          <div key={cmd.script} className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <code className="text-sm font-mono text-blue-600 dark:text-blue-400">{cmd.script}</code>
            <span className="text-xs text-gray-500 dark:text-gray-400">{cmd.desc}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'pages-list',
    title: '页面组件清单',
    icon: FileJson,
    content: (
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        {[
          'HomePage', 'PacksPage', 'PackDetailPage', 'RiddleDetailPage',
          'FavoritesPage', 'ProgressPage', 'AdminPage', 'CategoryPage',
          'SearchPage', 'RandomChallengePage', 'QuizPage', 'AchievementsPage',
          'StatsPage', 'SettingsPage', 'ApiDocsPage', 'ApiExportPage',
          'LoginPage', 'RegisterPage', 'ProfilePage', 'UnauthorizedPage',
          'ChangelogPage', 'DashboardPage', 'ConstructionSummary (this)',
          'TermsPage', 'PrivacyPage',
        ].map((page) => (
          <div key={page} className="bg-white dark:bg-gray-800 rounded-lg px-3 py-2 border border-gray-200 dark:border-gray-700 text-sm font-mono text-gray-700 dark:text-gray-300">{page}.tsx</div>
        ))}
      </div>
    ),
  },
  {
    id: 'services-tools',
    title: '服务 / 工具',
    icon: Cpu,
    content: (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {[
          { name: 'lib/supabase.ts', desc: 'Supabase 客户端配置' },
          { name: 'lib/api.ts', desc: 'API 封装层 (含缓存)' },
          { name: 'data/jsonLoader.ts', desc: 'JSON 数据加载器' },
          { name: 'data/packs.ts', desc: '动态 Pack 加载' },
          { name: 'data/riddles.ts', desc: 'Riddle 加载与搜索' },
          { name: 'data/statistics.ts', desc: '统计数据常量' },
          { name: 'utils/templateParser.ts', desc: '导入模板解析器' },
          { name: 'utils/riddleParser.ts', desc: 'Markdown 谜题解析' },
          { name: 'hooks/useDebounce.ts', desc: '防抖 Hook' },
          { name: 'hooks/usePagination.ts', desc: '分页 Hook' },
        ].map((svc) => (
          <div key={svc.name} className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <p className="font-mono text-sm font-medium text-blue-600 dark:text-blue-400">{svc.name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{svc.desc}</p>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'dashboard-comps',
    title: '仪表盘组件',
    icon: BarChart3,
    content: (
      <div className="space-y-2">
        {[
          { name: 'AnimatedCounter', desc: '数字滚动动画' },
          { name: 'CategoryChart', desc: '分类分布图 (Recharts)' },
          { name: 'DatabaseHealth', desc: '数据库健康面板' },
          { name: 'DifficultyChart', desc: '难度分布图' },
          { name: 'GrowthChart', desc: '增长趋势图' },
          { name: 'ScraperMonitor', desc: '爬虫监控面板' },
          { name: 'StatisticsCard', desc: '统计指标卡片' },
        ].map((comp) => (
          <div key={comp.name} className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <div>
              <p className="font-mono text-sm font-medium text-gray-900 dark:text-white">{comp.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{comp.desc}</p>
            </div>
            <span className="text-xs px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded">dashboard/</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'note',
    title: '注意事项',
    icon: Shield,
    content: (
      <div className="space-y-3">
        {[
          { type: 'warning', text: '数据文件很大：pack-789~815 每个约 5MB+，生产环境需要注意加载优化' },
          { type: 'info', text: '使用 localStorage 作为后端模拟，登录/注册数据存储在浏览器中' },
          { type: 'warning', text: '搜索功能默认只搜索前 50 个 pack，全量搜索需服务端支持' },
          { type: 'info', text: '爬虫脚本写入 public/packs/，需通过 regenerate-metadata.js 同步元数据' },
          { type: 'info', text: '路由使用 HashRouter，URL 格式为 http://localhost:5174/#/packs' },
          { type: 'warning', text: 'packs-metadata.json 需要与 public/packs/ 目录保持一致性' },
        ].map((note, i) => (
          <div key={i} className={`flex items-start gap-2 p-3 rounded-lg text-sm ${
            note.type === 'warning'
              ? 'bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-300'
              : 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
          }`}>
            <span className="font-bold flex-shrink-0">{note.type === 'warning' ? '⚠️' : 'ℹ️'}</span>
            <span>{note.text}</span>
          </div>
        ))}
      </div>
    ),
  },
];

/* ── Sidebar nav items ──────────────────────────────────────── */
const navItems = sections.map((s) => ({
  id: s.id,
  label: s.title,
  icon: s.icon,
}));

/* ── Main page component ────────────────────────────────────── */
export function ConstructionSummary() {
  const [activeSection, setActiveSection] = useState(navItems[0].id);
  const activeData = sections.find((s) => s.id === activeSection);

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            📋 项目构建总结
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            谜题大全 (Riddle Hub) 项目的完整技术文档、数据统计与架构说明
          </p>
        </div>

        {/* Mobile section selector */}
        <div className="md:hidden mb-4">
          <select
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
            value={activeSection}
            onChange={(e) => setActiveSection(e.target.value)}
          >
            {navItems.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-6">
          {/* Desktop sidebar */}
          <nav className="hidden md:block w-56 flex-shrink-0 sticky top-4 self-start">
            <div className="space-y-0.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-left text-sm transition-colors ${
                      isActive
                        ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-medium'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Content area */}
          <main className="flex-1 min-w-0">
            {activeData && (
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
                  {(() => {
                    const Icon = activeData.icon;
                    return <Icon className="w-5 h-5 text-blue-500" />;
                  })()}
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{activeData.title}</h2>
                </div>
                {activeData.content}
              </div>
            )}
          </main>
        </div>
      </div>
    </Layout>
  );
}
