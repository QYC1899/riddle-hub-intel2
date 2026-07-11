import { useState } from 'react';
import { Layout } from '../components/Layout';
import {
  BookOpen, Globe, Key, Search, Code, Zap, Shield,
  AlertTriangle, CheckCircle, Copy, Play, ChevronDown,
  Terminal, Database, Clock, FileText,
  Download, Moon, Sun, Menu, X
} from 'lucide-react';

type Section = 'introduction' | 'quickstart' | 'auth' | 'explorer' | 'endpoints' | 'models' | 'pagination' | 'filtering' | 'searching' | 'sorting' | 'errors' | 'ratelimit' | 'sdk' | 'changelog' | 'openapi' | 'status' | 'dashboard';


const sections: { id: Section; title: string; icon: React.ElementType }[] = [
  { id: 'introduction', title: '简介', icon: BookOpen },
  { id: 'quickstart', title: '快速开始', icon: Zap },
  { id: 'auth', title: '认证', icon: Key },
  { id: 'explorer', title: 'API 浏览器', icon: Play },
  { id: 'endpoints', title: '端点参考', icon: Globe },
  { id: 'models', title: '数据模型', icon: Database },
  { id: 'pagination', title: '分页', icon: FileText },
  { id: 'filtering', title: '过滤', icon: Filter },
  { id: 'searching', title: '搜索', icon: Search },
  { id: 'sorting', title: '排序', icon: Sort },
  { id: 'errors', title: '错误参考', icon: AlertTriangle },
  { id: 'ratelimit', title: '速率限制', icon: Clock },
  { id: 'sdk', title: 'SDK 示例', icon: Code },
  { id: 'changelog', title: '更新日志', icon: FileText },
  { id: 'openapi', title: 'OpenAPI', icon: Download },
  { id: 'status', title: 'API 状态', icon: CheckCircle },
  { id: 'dashboard', title: '开发者仪表板', icon: Shield },
];

interface EndpointParam {
  name: string;
  type: string;
  required: boolean;
  description: string;
  default?: number | string;
}

interface Endpoint {
  method: string;
  path: string;
  description: string;
  auth: boolean;
  params: EndpointParam[];
  response: any;
}

const endpoints: Endpoint[] = [
  {
    method: 'GET',
    path: '/health',
    description: '健康检查',
    auth: false,
    params: [] as EndpointParam[],
    response: {
      status: 'healthy',
      version: '1.0.0',
      database: 'connected',
      timestamp: '2026-07-09T12:00:00Z'
    }
  },
  {
    method: 'GET',
    path: '/',
    description: 'API 信息',
    auth: false,
    params: [] as EndpointParam[],
    response: {
      name: 'Riddle Hub API',
      version: '1.0.0',
      authentication: 'API Key',
      endpoints: {
        search: '/api/v1/search',
        riddles: '/api/v1/riddles',
        categories: '/api/v1/categories'
      }
    }
  },
  {
    method: 'GET',
    path: '/api/v1/search',
    description: '搜索谜题',
    auth: true,
    params: [
      { name: 'q', type: 'string', required: true, description: '搜索关键词' },
      { name: 'page', type: 'number', required: false, description: '页码', default: 1 },
      { name: 'limit', type: 'number', required: false, description: '每页数量', default: 20 },
      { name: 'category', type: 'string', required: false, description: '分类过滤' },
      { name: 'difficulty', type: 'string', required: false, description: '难度过滤' },
      { name: 'tags', type: 'string', required: false, description: '标签过滤（逗号分隔）' },
    ],
    response: {
      query: '衣食',
      results: [
        { id: '0001', question: '二三四五六七八九', answer: '缺衣少食', category: '成语谜' }
      ],
      pagination: { page: 1, limit: 20, total: 100, total_pages: 5 }
    }
  },
  {
    method: 'GET',
    path: '/api/v1/riddles',
    description: '获取谜题列表',
    auth: true,
    params: [
      { name: 'page', type: 'number', required: false, description: '页码', default: 1 },
      { name: 'limit', type: 'number', required: false, description: '每页数量', default: 50 },
      { name: 'category', type: 'string', required: false, description: '分类过滤' },
      { name: 'difficulty', type: 'string', required: false, description: '难度过滤' },
    ],
    response: {
      success: true,
      data: [
        { id: '0001', question: '二三四五六七八九', answer: '缺衣少食', category: '成语谜' }
      ],
      pagination: { page: 1, limit: 50, total: 5000, total_pages: 100 }
    }
  },
  {
    method: 'GET',
    path: '/api/v1/riddles/:id',
    description: '获取单个谜题',
    auth: true,
    params: [
      { name: 'id', type: 'string', required: true, description: '谜题 ID' },
    ],
    response: {
      id: '0001',
      question: '二三四五六七八九',
      answer: '缺衣少食',
      metadata: { category: '成语谜', difficulty: 'Easy' }
    }
  },
  {
    method: 'GET',
    path: '/api/v1/riddles/random',
    description: '获取随机谜题',
    auth: true,
    params: [
      { name: 'limit', type: 'number', required: false, description: '数量', default: 1 },
      { name: 'category', type: 'string', required: false, description: '分类' },
      { name: 'difficulty', type: 'string', required: false, description: '难度' },
    ],
    response: {
      success: true,
      data: [
        { id: '0002', question: '什么有钥匙但没有锁？', answer: '钢琴', category: '脑筋急转弯' }
      ]
    }
  },
  {
    method: 'GET',
    path: '/api/v1/categories',
    description: '获取分类列表',
    auth: true,
    params: [] as EndpointParam[],
    response: {
      data: [
        { name: '成语谜', count: 2500 },
        { name: '脑筋急转弯', count: 15000 }
      ]
    }
  },
  {
    method: 'GET',
    path: '/api/v1/categories/:name',
    description: '获取分类详情',
    auth: true,
    params: [
      { name: 'name', type: 'string', required: true, description: '分类名称' },
      { name: 'page', type: 'number', required: false, description: '页码', default: 1 },
      { name: 'limit', type: 'number', required: false, description: '每页数量', default: 20 },
    ],
    response: {
      name: '成语谜',
      count: 2500,
      questions: [
        { id: '0001', question: '二三四五六七八九', answer: '缺衣少食' }
      ]
    }
  },
  {
    method: 'GET',
    path: '/api/v1/stats',
    description: '获取统计数据',
    auth: true,
    params: [] as EndpointParam[],
    response: {
      total_questions: 25000,
      categories: 20,
      languages: ['中文'],
      last_updated: '2026-07-09'
    }
  },
];

const errorCodes = [
  { code: '400', name: 'Bad Request', description: '请求参数无效或格式错误', solution: '检查请求参数格式和类型' },
  { code: '401', name: 'Unauthorized', description: '未提供 API Key 或 Key 无效', solution: '提供有效的 API Key' },
  { code: '403', name: 'Forbidden', description: 'API Key 权限不足或已禁用', solution: '检查 API Key 权限和状态' },
  { code: '404', name: 'Not Found', description: '请求的资源不存在', solution: '检查端点路径和参数' },
  { code: '429', name: 'Too Many Requests', description: '超过速率限制', solution: '等待后重试或升级计划' },
  { code: '500', name: 'Internal Server Error', description: '服务器内部错误', solution: '稍后重试或联系支持' },
];

const sdkExamples = {
  ENV: `// Environment Variables (API Key)
  API_KEY=rk_live_xxxxxxxxx`,

  javascript: `// JavaScript (fetch)
const apiKey = process.env.API_KEY;

fetch('http://localhost:3000/api/v1/riddles?limit=5', {
  headers: {
    'X-API-Key': apiKey
  }
})
  .then(response => response.json())
  .then(data => console.log(data));`,

  python: `# Python (requests)
import requests

api_key = 'rk_live_xxxxxxxxx'
headers = {'X-API-Key': api_key}

response = requests.get(
    'http://localhost:3000/api/v1/riddles?limit=5',
    headers=headers
)

print(response.json())`,

  curl: `# cURL
curl -X GET \\
  'http://localhost:3000/api/v1/riddles?limit=5' \\
  -H 'X-API-Key: rk_live_xxxxxxxxx'`,

  typescript: `// TypeScript
interface Riddle {
  id: string;
  question: string;
  answer: string;
  category: string;
}

async function getRiddles(apiKey: string): Promise<Riddle[]> {
  const response = await fetch('http://localhost:3000/api/v1/riddles?limit=5', {
    headers: { 'X-API-Key': apiKey }
  });
  const data = await response.json();
  return data.data;
}`,
};

export function ApiDocsPage() {
  const [activeSection, setActiveSection] = useState<Section>('introduction');
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [selectedEndpoint, setSelectedEndpoint] = useState(endpoints[2]);
  const [testResponse, setTestResponse] = useState<any>(null);
  const [testLoading, setTestLoading] = useState(false);

  const handleTestEndpoint = async () => {
    if (!apiKey) {
      alert('请输入 API Key');
      return;
    }

    setTestLoading(true);
    try {
      const response = await fetch(`http://localhost:3000${selectedEndpoint.path}`, {
        headers: {
          'X-API-Key': apiKey,
        },
      });
      const data = await response.json();
      setTestResponse(data);
    } catch (error) {
      setTestResponse({ error: '请求失败: ' + error });
    } finally {
      setTestLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('已复制到剪贴板');
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-3">
                <Globe className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                <div>
                  <h1 className="text-xl font-bold text-gray-900 dark:text-white">Riddle Hub API</h1>
                  <p className="text-xs text-gray-500 dark:text-gray-400">v1.0.0</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  {darkMode ? <Sun className="w-5 h-5 text-gray-600 dark:text-gray-400" /> : <Moon className="w-5 h-5 text-gray-600 dark:text-gray-400" />}
                </button>
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex gap-8">
            {/* Sidebar Navigation */}
            <aside className={`${mobileMenuOpen ? 'block' : 'hidden'} md:block w-64 flex-shrink-0`}>
              <nav className="sticky top-24 space-y-1">
                {sections.map((section) => {
                  const Icon = section.icon;
                  return (
                    <button
                      key={section.id}
                      onClick={() => { setActiveSection(section.id); setMobileMenuOpen(false); }}
                      className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeSection === section.id
                        ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                    >
                      <Icon className="w-4 h-4" />
                      {section.title}
                    </button>
                  );
                })}
              </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 min-w-0">
              {/* Introduction Section */}
              {activeSection === 'introduction' && (
                <div className="space-y-8">
                  <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8">
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">欢迎使用 Riddle Hub API</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                      Riddle Hub API 允许开发者搜索、检索、过滤和集成谜题数据集到应用程序、游戏、教育平台、AI 系统和研究工具中。
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                      <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">基础 URL</h3>
                        <code className="text-sm text-blue-700 dark:text-blue-300">http://localhost:3000</code>
                      </div>
                      <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <h3 className="font-semibold text-green-900 dark:text-green-100 mb-2">API 版本</h3>
                        <code className="text-sm text-green-700 dark:text-green-300">v1.0.0</code>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">主要特性</h3>
                      <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                        <li className="flex items-start gap-2">
                          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>RESTful API 设计，易于集成</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>API Key 认证，安全可靠</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>强大的搜索和过滤功能</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>分页支持，高效处理大数据集</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>速率限制和配额管理</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800 p-6">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-semibold text-amber-900 dark:text-amber-100 mb-2">配额限制</h3>
                        <p className="text-sm text-amber-800 dark:text-amber-200">
                          免费计划：每小时 100 次请求，每天 1000 次请求。每次查询消耗 1 个配额。
                          超出限制后，请求将被拒绝，直到配额重置。
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Quick Start Section */}
              {activeSection === 'quickstart' && (
                <div className="space-y-8">
                  <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8">
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">快速开始</h2>

                    <div className="space-y-6">
                      <div className="flex gap-4">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">1</div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">创建 API Key</h3>
                          <p className="text-gray-600 dark:text-gray-400 mb-3">在管理后台创建一个 API Key</p>
                          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors">
                            前往管理后台
                          </button>
                        </div>
                      </div>

                      <div className="flex gap-4">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">2</div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">发送请求</h3>
                          <p className="text-gray-600 dark:text-gray-400 mb-3">使用您的 API Key 发送请求</p>
                          <div className="relative">
                            <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                              <code>curl -X GET 'http://localhost:3000/api/v1/riddles?limit=5' -H 'X-API-Key: rk_live_xxxxxxxxx'</code>
                            </pre>
                            <button
                              onClick={() => copyToClipboard("curl -X GET 'http://localhost:3000/api/v1/riddles?limit=5' -H 'X-API-Key: rk_live_xxxxxxxxx'")}
                              className="absolute top-2 right-2 p-2 bg-gray-700 hover:bg-gray-600 rounded"
                            >
                              <Copy className="w-4 h-4 text-gray-300" />
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-4">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">3</div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">接收响应</h3>
                          <p className="text-gray-600 dark:text-gray-400 mb-3">API 返回 JSON 格式的数据</p>
                          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                            {`{
  "success": true,
  "data": [
    {
      "id": "0001",
      "question": "二三四五六七八九",
      "answer": "缺衣少食",
      "category": "成语谜"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 5,
    "total": 25000,
    "total_pages": 5000
  }
}`}
                          </pre>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Authentication Section */}
              {activeSection === 'auth' && (
                <div className="space-y-8">
                  <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8">
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">认证</h2>

                    <div className="space-y-6">
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">API Key 认证</h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-4">
                          所有 API 端点（除了健康检查和 API 信息）都需要 API Key 认证。
                        </p>

                        <div className="space-y-4">
                          <div>
                            <h4 className="font-medium text-gray-900 dark:text-white mb-2">方法 1: X-API-Key Header</h4>
                            <div className="relative">
                              <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                                <code>X-API-Key: rk_live_xxxxxxxxx</code>
                              </pre>
                              <button
                                onClick={() => copyToClipboard('X-API-Key: rk_live_xxxxxxxxx')}
                                className="absolute top-2 right-2 p-2 bg-gray-700 hover:bg-gray-600 rounded"
                              >
                                <Copy className="w-4 h-4 text-gray-300" />
                              </button>
                            </div>
                          </div>

                          <div>
                            <h4 className="font-medium text-gray-900 dark:text-white mb-2">方法 2: Authorization Bearer Token</h4>
                            <div className="relative">
                              <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                                <code>Authorization: Bearer rk_live_xxxxxxxxx</code>
                              </pre>
                              <button
                                onClick={() => copyToClipboard('Authorization: Bearer rk_live_xxxxxxxxx')}
                                className="absolute top-2 right-2 p-2 bg-gray-700 hover:bg-gray-600 rounded"
                              >
                                <Copy className="w-4 h-4 text-gray-300" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">代码示例</h3>

                        <div className="space-y-4">
                          <div>
                            <h4 className="font-medium text-gray-900 dark:text-white mb-2">ENV</h4>
                            <div className="relative">
                              <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                                <code>{sdkExamples.ENV}</code>
                              </pre>
                              <button
                                onClick={() => copyToClipboard(sdkExamples.ENV)}
                                className="absolute top-2 right-2 p-2 bg-gray-700 hover:bg-gray-600 rounded"
                              >
                                <Copy className="w-4 h-4 text-gray-300" />
                              </button>
                            </div>
                          </div>

                          <div>
                            <h4 className="font-medium text-gray-900 dark:text-white mb-2">JavaScript</h4>
                            <div className="relative">
                              <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                                <code>{sdkExamples.javascript}</code>
                              </pre>
                              <button
                                onClick={() => copyToClipboard(sdkExamples.javascript)}
                                className="absolute top-2 right-2 p-2 bg-gray-700 hover:bg-gray-600 rounded"
                              >
                                <Copy className="w-4 h-4 text-gray-300" />
                              </button>
                            </div>
                          </div>

                          <div>
                            <h4 className="font-medium text-gray-900 dark:text-white mb-2">Python</h4>
                            <div className="relative">
                              <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                                <code>{sdkExamples.python}</code>
                              </pre>
                              <button
                                onClick={() => copyToClipboard(sdkExamples.python)}
                                className="absolute top-2 right-2 p-2 bg-gray-700 hover:bg-gray-600 rounded"
                              >
                                <Copy className="w-4 h-4 text-gray-300" />
                              </button>
                            </div>
                          </div>

                          <div>
                            <h4 className="font-medium text-gray-900 dark:text-white mb-2">cURL</h4>
                            <div className="relative">
                              <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                                <code>{sdkExamples.curl}</code>
                              </pre>
                              <button
                                onClick={() => copyToClipboard(sdkExamples.curl)}
                                className="absolute top-2 right-2 p-2 bg-gray-700 hover:bg-gray-600 rounded"
                              >
                                <Copy className="w-4 h-4 text-gray-300" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* API Explorer Section */}
              {activeSection === 'explorer' && (
                <div className="space-y-8">
                  <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8">
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">API 浏览器</h2>

                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">API Key</label>
                        <input
                          type="text"
                          value={apiKey}
                          onChange={(e) => setApiKey(e.target.value)}
                          placeholder="输入您的 API Key"
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">选择端点</label>
                        <select
                          value={selectedEndpoint.path}
                          onChange={(e) => setSelectedEndpoint(endpoints.find(ep => ep.path === e.target.value) || endpoints[0])}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        >
                          {endpoints.map((endpoint) => (
                            <option key={endpoint.path} value={endpoint.path}>
                              {endpoint.method} {endpoint.path} - {endpoint.description}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex gap-4">
                        <button
                          onClick={handleTestEndpoint}
                          disabled={testLoading}
                          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                        >
                          {testLoading ? <Terminal className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                          {testLoading ? '测试中...' : '发送请求'}
                        </button>
                      </div>

                      {testResponse && (
                        <div>
                          <h3 className="font-medium text-gray-900 dark:text-white mb-2">响应</h3>
                          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                            <code>{JSON.stringify(testResponse, null, 2)}</code>
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Endpoints Section */}
              {activeSection === 'endpoints' && (
                <div className="space-y-8">
                  <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8">
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">端点参考</h2>

                    <div className="space-y-6">
                      {endpoints.map((endpoint) => (
                        <div key={endpoint.path} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                          <div className="flex items-center gap-3 mb-4">
                            <span className={`px-3 py-1 rounded text-xs font-semibold ${endpoint.method === 'GET' ? 'bg-green-100 text-green-700' :
                              endpoint.method === 'POST' ? 'bg-blue-100 text-blue-700' :
                                'bg-gray-100 text-gray-700'
                              }`}>
                              {endpoint.method}
                            </span>
                            <code className="text-sm text-gray-900 dark:text-white">{endpoint.path}</code>
                            {endpoint.auth ? (
                              <span title="需要认证">
                                <Key className="w-4 h-4 text-amber-500" />
                              </span>
                            ) : (
                              <span title="无需认证">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                              </span>
                            )}
                          </div>

                          <p className="text-gray-600 dark:text-gray-400 mb-4">{endpoint.description}</p>

                          {endpoint.params.length > 0 && (
                            <div className="mb-4">
                              <h4 className="font-medium text-gray-900 dark:text-white mb-2">参数</h4>
                              <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                  <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                      <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">名称</th>
                                      <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">类型</th>
                                      <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">必需</th>
                                      <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">描述</th>
                                      <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">默认值</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                                    {endpoint.params.map((param) => (
                                      <tr key={param.name}>
                                        <td className="px-3 py-2 text-gray-900 dark:text-white font-mono">{param.name}</td>
                                        <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{param.type}</td>
                                        <td className="px-3 py-2">
                                          {param.required ? (
                                            <span className="text-red-600 dark:text-red-400">是</span>
                                          ) : (
                                            <span className="text-green-600 dark:text-green-400">否</span>
                                          )}
                                        </td>
                                        <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{param.description}</td>
                                        <td className="px-3 py-2 text-gray-500 dark:text-gray-400">{param.default ?? '-'}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}

                          <div>
                            <h4 className="font-medium text-gray-900 dark:text-white mb-2">示例响应</h4>
                            <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                              <code>{JSON.stringify(endpoint.response, null, 2)}</code>
                            </pre>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Data Models Section */}
              {activeSection === 'models' && (
                <div className="space-y-8">
                  <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8">
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">数据模型</h2>

                    <div className="space-y-6">
                      <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Riddle（谜题）</h3>
                        <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm mb-4">
                          {`{
  "id": "0001",
  "question": "二三四五六七八九",
  "answer": "缺衣少食",
  "category": "成语谜",
  "difficulty": "easy",
  "tags": ["成语", "文字谜"],
  "source": "系统导入",
  "createdAt": "2026-07-09T12:00:00Z",
  "updatedAt": "2026-07-09T12:00:00Z"
}`}
                        </pre>

                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead className="bg-gray-50 dark:bg-gray-700">
                              <tr>
                                <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">字段</th>
                                <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">类型</th>
                                <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">可空</th>
                                <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">描述</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                              <tr>
                                <td className="px-3 py-2 text-gray-900 dark:text-white font-mono">id</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">string</td>
                                <td className="px-3 py-2 text-red-600 dark:text-red-400">否</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">谜题唯一标识符</td>
                              </tr>
                              <tr>
                                <td className="px-3 py-2 text-gray-900 dark:text-white font-mono">question</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">string</td>
                                <td className="px-3 py-2 text-red-600 dark:text-red-400">否</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">谜题问题</td>
                              </tr>
                              <tr>
                                <td className="px-3 py-2 text-gray-900 dark:text-white font-mono">answer</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">string</td>
                                <td className="px-3 py-2 text-red-600 dark:text-red-400">否</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">谜题答案</td>
                              </tr>
                              <tr>
                                <td className="px-3 py-2 text-gray-900 dark:text-white font-mono">category</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">string</td>
                                <td className="px-3 py-2 text-red-600 dark:text-red-400">否</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">谜题分类</td>
                              </tr>
                              <tr>
                                <td className="px-3 py-2 text-gray-900 dark:text-white font-mono">difficulty</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">string</td>
                                <td className="px-3 py-2 text-red-600 dark:text-red-400">否</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">难度等级 (easy/medium/hard)</td>
                              </tr>
                              <tr>
                                <td className="px-3 py-2 text-gray-900 dark:text-white font-mono">tags</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">string[]</td>
                                <td className="px-3 py-2 text-green-600 dark:text-green-400">是</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">标签数组</td>
                              </tr>
                              <tr>
                                <td className="px-3 py-2 text-gray-900 dark:text-white font-mono">source</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">string</td>
                                <td className="px-3 py-2 text-green-600 dark:text-green-400">是</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">数据来源</td>
                              </tr>
                              <tr>
                                <td className="px-3 py-2 text-gray-900 dark:text-white font-mono">createdAt</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">string</td>
                                <td className="px-3 py-2 text-red-600 dark:text-red-400">否</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">创建时间 (ISO 8601)</td>
                              </tr>
                              <tr>
                                <td className="px-3 py-2 text-gray-900 dark:text-white font-mono">updatedAt</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">string</td>
                                <td className="px-3 py-2 text-red-600 dark:text-red-400">否</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">更新时间 (ISO 8601)</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Pagination（分页）</h3>
                        <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm mb-4">
                          {`{
  "page": 1,
  "limit": 20,
  "total": 10000,
  "total_pages": 500
}`}
                        </pre>

                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead className="bg-gray-50 dark:bg-gray-700">
                              <tr>
                                <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">字段</th>
                                <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">类型</th>
                                <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">描述</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                              <tr>
                                <td className="px-3 py-2 text-gray-900 dark:text-white font-mono">page</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">number</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">当前页码</td>
                              </tr>
                              <tr>
                                <td className="px-3 py-2 text-gray-900 dark:text-white font-mono">limit</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">number</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">每页数量</td>
                              </tr>
                              <tr>
                                <td className="px-3 py-2 text-gray-900 dark:text-white font-mono">total</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">number</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">总记录数</td>
                              </tr>
                              <tr>
                                <td className="px-3 py-2 text-gray-900 dark:text-white font-mono">total_pages</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">number</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">总页数</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Error Reference Section */}
              {activeSection === 'errors' && (
                <div className="space-y-8">
                  <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8">
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">错误参考</h2>

                    <div className="space-y-4">
                      {errorCodes.map((error) => (
                        <div key={error.code} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                          <div className="flex items-start gap-4">
                            <div className={`px-3 py-1 rounded text-xs font-semibold ${error.code.startsWith('4') ? 'bg-amber-100 text-amber-700' :
                              error.code.startsWith('5') ? 'bg-red-100 text-red-700' :
                                'bg-gray-100 text-gray-700'
                              }`}>
                              {error.code}
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{error.name}</h3>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">{error.description}</p>
                              <p className="text-sm text-blue-600 dark:text-blue-400">解决方案: {error.solution}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Rate Limit Section */}
              {activeSection === 'ratelimit' && (
                <div className="space-y-8">
                  <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8">
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">速率限制</h2>

                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="p-6 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                          <h3 className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-2">100</h3>
                          <p className="text-gray-700 dark:text-gray-300">每小时请求</p>
                        </div>
                        <div className="p-6 bg-green-50 dark:bg-green-900/20 rounded-lg">
                          <h3 className="text-2xl font-bold text-green-600 dark:text-green-400 mb-2">1000</h3>
                          <p className="text-gray-700 dark:text-gray-300">每天请求</p>
                        </div>
                      </div>

                      <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">响应头</h3>
                        <div className="space-y-2">
                          <div className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                            <code className="text-sm text-gray-900 dark:text-white font-mono">X-RateLimit-Limit</code>
                            <span className="text-gray-600 dark:text-gray-400">配额限制</span>
                          </div>
                          <div className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                            <code className="text-sm text-gray-900 dark:text-white font-mono">X-RateLimit-Remaining</code>
                            <span className="text-gray-600 dark:text-gray-400">剩余配额</span>
                          </div>
                          <div className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                            <code className="text-sm text-gray-900 dark:text-white font-mono">X-RateLimit-Reset</code>
                            <span className="text-gray-600 dark:text-gray-400">配额重置时间（Unix 时间戳）</span>
                          </div>
                        </div>
                      </div>

                      <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">配额消耗</h3>
                        <p className="text-gray-600 dark:text-gray-400">
                          每次查询消耗 1 个配额。配额每小时和每天重置。超出限制后，API 将返回 429 错误。
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SDK Examples Section */}
              {activeSection === 'sdk' && (
                <div className="space-y-8">
                  <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8">
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">SDK 示例</h2>

                    <div className="space-y-6">
                      {Object.entries(sdkExamples).map(([language, code]) => (
                        <div key={language}>
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white capitalize">{language}</h3>
                            <button
                              onClick={() => copyToClipboard(code)}
                              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                            >
                              <Copy className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                            </button>
                          </div>
                          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                            <code>{code}</code>
                          </pre>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Other sections placeholder */}
              {['pagination', 'filtering', 'searching', 'sorting', 'changelog', 'openapi', 'status', 'dashboard'].includes(activeSection) && (
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8">
                  <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
                    {sections.find(s => s.id === activeSection)?.title}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    此部分正在开发中，敬请期待。
                  </p>
                </div>
              )}
            </main>
          </div>
        </div>
      </div>
    </Layout>
  );
}

// Add missing imports
function Filter(props: any) { return <Search {...props} />; }
function Sort(props: any) { return <ChevronDown {...props} />; }
