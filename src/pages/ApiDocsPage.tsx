import { Layout } from '../components/Layout';
import { BookOpen, Users, Search, Upload, MessageSquare, BarChart3, Bell, History, Sparkles, Globe } from 'lucide-react';

const apiSections = [
  {
    name: '用户 API',
    icon: Users,
    color: 'blue',
    description: '管理用户资料、身份验证和角色',
    routes: [
      { method: 'GET', path: '/api/users', description: '获取所有用户' },
      { method: 'GET', path: '/api/users/:id', description: '获取单个用户' },
      { method: 'PUT', path: '/api/users/:id', description: '更新用户' },
      { method: 'DELETE', path: '/api/users/:id', description: '删除用户' },
    ],
  },
  {
    name: '内容 API',
    icon: BookOpen,
    color: 'green',
    description: '用于百科文章、谜题、博客文章等',
    routes: [
      { method: 'GET', path: '/api/articles', description: '获取所有文章' },
      { method: 'GET', path: '/api/articles/:slug', description: '获取单个文章' },
      { method: 'POST', path: '/api/articles', description: '创建新文章' },
      { method: 'PUT', path: '/api/articles/:id', description: '更新文章' },
      { method: 'DELETE', path: '/api/articles/:id', description: '删除文章' },
    ],
  },
  {
    name: '搜索 API',
    icon: Search,
    color: 'purple',
    description: '全文搜索、模糊搜索、自动补全',
    routes: [
      { method: 'GET', path: '/api/search?q=xxx', description: '搜索内容' },
      { method: 'GET', path: '/api/search?q=xxx&tags=xxx', description: '按标签搜索' },
      { method: 'GET', path: '/api/autocomplete?q=xxx', description: '自动补全建议' },
    ],
  },
  {
    name: '媒体上传 API',
    icon: Upload,
    color: 'orange',
    description: '图片上传、文件上传、OCR 处理',
    routes: [
      { method: 'POST', path: '/api/upload', description: '上传文件' },
      { method: 'DELETE', path: '/api/upload/:id', description: '删除上传' },
    ],
  },
  {
    name: '评论 API',
    icon: MessageSquare,
    color: 'pink',
    description: '讨论、回复、审核',
    routes: [
      { method: 'GET', path: '/api/comments/:articleId', description: '获取评论' },
      { method: 'POST', path: '/api/comments', description: '创建评论' },
      { method: 'DELETE', path: '/api/comments/:id', description: '删除评论' },
    ],
  },
  {
    name: '分析 API',
    icon: BarChart3,
    color: 'cyan',
    description: '页面浏览量、用户活动、热门内容',
    routes: [
      { method: 'GET', path: '/api/stats/views', description: '获取分析数据' },
      { method: 'GET', path: '/api/stats/popular', description: '获取热门内容' },
    ],
  },
  {
    name: '通知 API',
    icon: Bell,
    color: 'yellow',
    description: '新评论、百科更新、公告',
    routes: [
      { method: 'GET', path: '/api/notifications', description: '获取通知' },
      { method: 'POST', path: '/api/notifications/read', description: '标记为已读' },
    ],
  },
  {
    name: '版本历史 API',
    icon: History,
    color: 'gray',
    description: '跟踪每次编辑、比较版本、回滚',
    routes: [
      { method: 'GET', path: '/api/revisions/:pageId', description: '获取版本历史' },
      { method: 'POST', path: '/api/revert/:revisionId', description: '回滚到指定版本' },
    ],
  },
  {
    name: 'AI API',
    icon: Sparkles,
    color: 'indigo',
    description: '摘要生成、标签建议、重复检测',
    routes: [
      { method: 'POST', path: '/api/ai/generate-summary', description: '生成摘要' },
      { method: 'POST', path: '/api/ai/suggest-tags', description: '建议标签' },
      { method: 'POST', path: '/api/ai/duplicate-detection', description: '检测重复' },
    ],
  },
  {
    name: '公共开发者 API',
    icon: Globe,
    color: 'emerald',
    description: '公共访问谜题、分类、随机',
    routes: [
      { method: 'GET', path: '/api/v1/riddles', description: '获取公共谜题' },
      { method: 'GET', path: '/api/v1/categories', description: '获取分类' },
      { method: 'GET', path: '/api/v1/random', description: '获取随机谜题' },
    ],
  },
];

const methodColors: Record<string, string> = {
  GET: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  POST: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  PUT: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  DELETE: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const colorClasses: Record<string, string> = {
  blue: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
  green: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
  purple: 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800',
  orange: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800',
  pink: 'bg-pink-50 dark:bg-pink-900/20 border-pink-200 dark:border-pink-800',
  cyan: 'bg-cyan-50 dark:bg-cyan-900/20 border-cyan-200 dark:border-cyan-800',
  yellow: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
  gray: 'bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800',
  indigo: 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800',
  emerald: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800',
};

export function ApiDocsPage() {
  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">API 文档</h1>
          <p className="text-gray-500 dark:text-gray-400">
            脑筋急转弯大全平台的完整 API 参考
          </p>
        </div>

        <div className="space-y-8">
          {apiSections.map((section) => {
            const Icon = section.icon;
            return (
              <div
                key={section.name}
                className={`rounded-xl border p-6 ${colorClasses[section.color]}`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 rounded-lg bg-white dark:bg-gray-800 flex items-center justify-center shadow-sm`}>
                    <Icon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">{section.name}</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{section.description}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  {section.routes.map((route, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-4 p-3 bg-white dark:bg-gray-800 rounded-lg"
                    >
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${methodColors[route.method]}`}>
                        {route.method}
                      </span>
                      <code className="flex-1 text-sm text-gray-700 dark:text-gray-300 font-mono">
                        {route.path}
                      </code>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {route.description}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 p-6 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
          <h3 className="text-lg font-semibold text-amber-800 dark:text-amber-200 mb-2">注意</h3>
          <p className="text-sm text-amber-700 dark:text-amber-300">
            所有 API 目前在前端模拟。在生产环境中，这些将作为实际后端端点实现，
            并具有适当的身份验证、速率限制和错误处理。
          </p>
        </div>
      </div>
    </Layout>
  );
}
