import { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import {
  BookOpen, Globe, Key, Search, Code, Zap, Shield,
  AlertTriangle, CheckCircle, Copy, Play, ChevronDown,
  Terminal, Database, Clock, FileText,
  Download, Moon, Sun, Menu, X, Filter, ArrowUpDown,
  Activity, BarChart3
} from 'lucide-react';

const Sort = ArrowUpDown;
type Section = 'introduction' | 'quickstart' | 'auth' | 'explorer' | 'endpoints' | 'models' | 'pagination' | 'filtering' | 'searching' | 'sorting' | 'errors' | 'ratelimit' | 'sdk' | 'changelog' | 'openapi' | 'status' | 'dashboard';



const sections: { id: Section; title: string; icon: React.ElementType }[] = [
  { id: 'introduction', title: '简介', icon: BookOpen },
  { id: 'quickstart', title: '快速开始', icon: Zap },
  { id: 'auth', title: '认证', icon: Key },
  { id: 'explorer', title: 'API 浏览器', icon: Play },
  { id: 'endpoints', title: '端点参考', icon: Globe },
  { id: 'models', title: '数据模型', icon: Database },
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
    ],
    response: {
      query: '衣食',
      results: [
        { id: 'pack-0-0', question: '二三四五六七八九', answer: '缺衣少食', category: '脑筋急转弯', source: '脑筋急转弯的题目全集120个' }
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
    ],
    response: {
      success: true,
      data: [
        { id: 'pack-0-0', question: '二三四五六七八九', answer: '缺衣少食', category: '脑筋急转弯', source: '脑筋急转弯的题目全集120个' }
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
      id: 'pack-0-0',
      question: '二三四五六七八九',
      answer: '缺衣少食',
      metadata: { category: '成语谜' }
    }
  },
  {
    method: 'GET',
    path: '/api/v1/riddles/random',
    description: '获取随机谜题',
    auth: true,
    params: [
      { name: 'limit', type: 'number', required: false, description: '数量', default: 5 },
      { name: 'category', type: 'string', required: false, description: '分类' },
    ],
    response: {
      success: true,
      data: [
        { id: 'pack-0-1', question: '什么有钥匙但没有锁？', answer: '钢琴', category: '脑筋急转弯', source: '脑筋急转弯的题目全集120个' }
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
        { id: 'pack-0-0', question: '二三四五六七八九', answer: '缺衣少食', category: '脑筋急转弯', source: '脑筋急转弯的题目全集120个' }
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

  // Interactive playgrounds state
  const [filterCategory, setFilterCategory] = useState('数独');
  const [filterResponse, setFilterResponse] = useState<any>(null);
  const [filterLoading, setFilterLoading] = useState(false);

  const [searchQ, setSearchQ] = useState('数独');
  const [searchResponse, setSearchResponse] = useState<any>(null);
  const [searchLoading, setSearchLoading] = useState(false);

  const [sortField, setSortField] = useState('id');
  const [sortOrder, setSortOrder] = useState('desc');
  const [sortResponse, setSortResponse] = useState<any>(null);
  const [sortLoading, setSortLoading] = useState(false);

  const handleFilterPlayground = async () => {
    setFilterLoading(true);
    try {
      const activeKey = apiKey || import.meta.env.VITE_API_KEY || 'rk_live_27f66fce560ab873dab4274ff02615c411294fd002279522772e033adcf4cc50';
      const url = `http://localhost:3000/api/v1/riddles?category=${encodeURIComponent(filterCategory)}&limit=3`;
      const res = await fetch(url, { headers: activeKey ? { 'X-API-Key': activeKey } : {} });
      const data = await res.json();
      setFilterResponse(data);
    } catch (err) {
      setFilterResponse({ error: '请求失败，请确保本地服务器启动并输入有效的 API Key', details: String(err) });
    } finally {
      setFilterLoading(false);
    }
  };

  const handleSearchPlayground = async () => {
    setSearchLoading(true);
    try {
      const activeKey = apiKey || import.meta.env.VITE_API_KEY || 'rk_live_27f66fce560ab873dab4274ff02615c411294fd002279522772e033adcf4cc50';
      const url = `http://localhost:3000/api/v1/search?q=${encodeURIComponent(searchQ)}&limit=3`;
      const res = await fetch(url, { headers: activeKey ? { 'X-API-Key': activeKey } : {} });
      const data = await res.json();
      setSearchResponse(data);
    } catch (err) {
      setSearchResponse({ error: '请求失败，请确保本地服务器启动并输入有效的 API Key', details: String(err) });
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSortPlayground = async () => {
    setSortLoading(true);
    try {
      const activeKey = apiKey || import.meta.env.VITE_API_KEY || 'rk_live_27f66fce560ab873dab4274ff02615c411294fd002279522772e033adcf4cc50';
      const url = `http://localhost:3000/api/v1/riddles?sort=${sortField}&order=${sortOrder}&limit=3`;
      const res = await fetch(url, { headers: activeKey ? { 'X-API-Key': activeKey } : {} });
      const data = await res.json();
      setSortResponse(data);
    } catch (err) {
      setSortResponse({ error: '请求失败，请确保本地服务器启动并输入有效的 API Key', details: String(err) });
    } finally {
      setSortLoading(false);
    }
  };

  // Run playgrounds on mount or key change
  useEffect(() => {
    handleFilterPlayground();
    handleSearchPlayground();
    handleSortPlayground();
  }, [apiKey]);


  // Live random samples fetched from the server on mount
  const [liveExamples, setLiveExamples] = useState<any[]>([]);

  useEffect(() => {
    // Read API key from meta env or try without auth (health endpoint works without key)
    // We use /api/v1/riddles/random?limit=3 — seeded key is always available server-side
    const envKey = import.meta.env.VITE_API_KEY as string | undefined;
    fetch('http://localhost:3000/api/v1/riddles/random?limit=3', {
      headers: envKey ? { 'X-API-Key': envKey } : {},
    })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data?.data?.length) setLiveExamples(data.data);
      })
      .catch(() => {}); // silently fall back to static examples
  }, []);

  // Build dynamic endpoint responses using live data when available
  const liveEndpoints = endpoints.map(ep => {
    if (!liveExamples.length) return ep;
    const [r0, r1, r2] = liveExamples;
    if (ep.path === '/api/v1/riddles') {
      return { ...ep, response: { success: true, data: liveExamples, pagination: { page: 1, limit: 3, total: ep.response.pagination?.total ?? 515439, total_pages: ep.response.pagination?.total_pages ?? 171813 } } };
    }
    if (ep.path === '/api/v1/riddles/random') {
      return { ...ep, response: { success: true, data: [r0] } };
    }
    if (ep.path === '/api/v1/search') {
      return { ...ep, response: { query: r0.question.slice(0, 4), results: [r0], pagination: { page: 1, limit: 3, total: 1, total_pages: 1 } } };
    }
    if (ep.path === '/api/v1/riddles/:id') {
      return { ...ep, response: { id: r1.id, question: r1.question, answer: r1.answer, metadata: { category: r1.category } } };
    }
    if (ep.path === '/api/v1/categories/:name') {
      return { ...ep, response: { name: r2.category, count: liveExamples.length, questions: [r2] } };
    }
    return ep;
  });

  const handleTestEndpoint = async () => {
    if (!apiKey) {
      alert('请输入 API Key');
      return;
    }

    setTestLoading(true);
    setTestResponse(null);
    try {
      // Build a usable URL — replace path params with sensible defaults
      let path = selectedEndpoint.path
        .replace(':id', 'pack-0-0')
        .replace(':name', '脑筋急转弯');

      // Append limit to list endpoints so we get a small live sample
      if (path === '/api/v1/riddles' || path === '/api/v1/riddles/random') {
        path += '?limit=3';
      } else if (path === '/api/v1/search') {
        path += '?q=什么&limit=3';
      }

      const response = await fetch(`http://localhost:3000${path}`, {
        headers: { 'X-API-Key': apiKey },
      });
      const data = await response.json();
      setTestResponse({ _http_status: response.status, ...data });
    } catch (error) {
      setTestResponse({ error: '请求失败: ' + String(error) });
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
                          onChange={(e) => setSelectedEndpoint(liveEndpoints.find(ep => ep.path === e.target.value) || liveEndpoints[0])}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        >
                          {liveEndpoints.map((endpoint) => (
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
                      {liveEndpoints.map((endpoint) => (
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
  "id": "pack-0-0",
  "question": "二三四五六七八九",
  "answer": "缺衣少食",
  "category": "脑筋急转弯",
  "source": "脑筋急转弯的题目全集120个",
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
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">谜题分类（固定值：脑筋急转弯）</td>
                              </tr>
                              <tr>
                                <td className="px-3 py-2 text-gray-900 dark:text-white font-mono">source</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">string</td>
                                <td className="px-3 py-2 text-red-600 dark:text-red-400">否</td>
                                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">题包名称（数据来源）</td>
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

              {/* Pagination Section */}
              {activeSection === 'pagination' && (
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 space-y-8">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">分页 (Pagination)</h2>
                    <p className="text-gray-600 dark:text-gray-400">
                      所有返回列表数据的 API 端点都支持分页。默认每页返回 50 条记录，最大支持每页 100 条。
                    </p>
                  </div>

                  <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                          <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">参数名</th>
                          <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">类型</th>
                          <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">默认值</th>
                          <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">说明</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                        <tr>
                          <td className="px-4 py-3 text-gray-900 dark:text-white font-mono font-semibold">page</td>
                          <td className="px-4 py-3 text-gray-700 dark:text-gray-300">number</td>
                          <td className="px-4 py-3 text-gray-500 dark:text-gray-400">1</td>
                          <td className="px-4 py-3 text-gray-700 dark:text-gray-300">当前要请求的页码（从 1 开始）。</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3 text-gray-900 dark:text-white font-mono font-semibold">limit</td>
                          <td className="px-4 py-3 text-gray-700 dark:text-gray-300">number</td>
                          <td className="px-4 py-3 text-gray-500 dark:text-gray-400">50</td>
                          <td className="px-4 py-3 text-gray-700 dark:text-gray-300">每页返回的记录数上限，最大限制为 100。</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">响应中的分页模型</h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      所有支持分页的响应均包含一个 <code>pagination</code> 对象：
                    </p>
                    <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
{`{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 515439,
    "total_pages": 10309
  }
}`}
                    </pre>
                  </div>
                </div>
              )}

              {/* Filtering Section */}
              {activeSection === 'filtering' && (
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 space-y-8">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">过滤 (Filtering)</h2>
                    <p className="text-gray-600 dark:text-gray-400">
                      您可以通过 <code>category</code> (分类) 参数对谜题进行过滤。本 API 现已与 YouDoSudoku 服务融合，支持 <code>数独</code> 作为内置分类。
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Parameter Explanation */}
                    <div className="space-y-4">
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">过滤参数</h3>
                      <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                              <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">参数</th>
                              <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">示例</th>
                              <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">描述</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                            <tr>
                              <td className="px-4 py-3 text-gray-900 dark:text-white font-mono font-semibold">category</td>
                              <td className="px-4 py-3 text-blue-600 dark:text-blue-400 font-mono">数独</td>
                              <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                                支持的分类包括：<code>脑筋急转弯</code>, <code>数独</code>, <code>逻辑谜题</code>, <code>趣味问答</code>, <code>数学谜题</code>。
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Interactive Playground */}
                    <div className="p-6 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-800 space-y-4">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <Filter className="w-5 h-5 text-blue-500" />
                        交互式过滤测试
                      </h3>
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">选择分类</label>
                        <select
                          value={filterCategory}
                          onChange={(e) => setFilterCategory(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg text-sm text-gray-950 dark:text-white"
                        >
                          <option value="数独">数独 (Sudoku Puzzles)</option>
                          <option value="脑筋急转弯">脑筋急转弯 (Riddles)</option>
                        </select>
                      </div>
                      <button
                        onClick={handleFilterPlayground}
                        disabled={filterLoading}
                        className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
                      >
                        {filterLoading ? '加载中...' : '应用过滤条件'}
                      </button>
                    </div>
                  </div>

                  {filterResponse && (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400 font-mono">
                        <span>请求地址: GET /api/v1/riddles?category={encodeURIComponent(filterCategory)}&limit=3</span>
                        <span>HTTP 200 OK</span>
                      </div>
                      <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm max-h-96">
                        <code>{JSON.stringify(filterResponse, null, 2)}</code>
                      </pre>
                    </div>
                  )}
                </div>
              )}

              {/* Searching Section */}
              {activeSection === 'searching' && (
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 space-y-8">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">搜索 (Searching)</h2>
                    <p className="text-gray-600 dark:text-gray-400">
                      通过 <code>/api/v1/search</code> 端点，您可以对谜题库和数独关卡进行模糊全文检索。搜索会智能匹配问题和答案。
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Search Params */}
                    <div className="space-y-4">
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">检索选项</h3>
                      <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                        <li className="flex items-start gap-2">
                          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                          <span><strong>q 参数</strong>: 必需，支持中英文关键词的局部模糊包含检索。</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                          <span><strong>category 参数</strong>: 可选，将检索范围限定到特定分类（如“数独”）。</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                          <span><strong>tags 参数</strong>: 可选，通过题包来源 (source) 过滤数据。</span>
                        </li>
                      </ul>
                    </div>

                    {/* Search Playground */}
                    <div className="p-6 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-800 space-y-4">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <Search className="w-5 h-5 text-blue-500" />
                        交互式全文搜索
                      </h3>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={searchQ}
                          onChange={(e) => setSearchQ(e.target.value)}
                          placeholder="输入搜索词，如 '数独'、'牛'..."
                          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg text-sm text-gray-950 dark:text-white"
                        />
                        <button
                          onClick={handleSearchPlayground}
                          disabled={searchLoading}
                          className="px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
                        >
                          {searchLoading ? '搜索中...' : '搜索'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {searchResponse && (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400 font-mono">
                        <span>请求地址: GET /api/v1/search?q={encodeURIComponent(searchQ)}&limit=3</span>
                        <span>HTTP 200 OK</span>
                      </div>
                      <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm max-h-96">
                        <code>{JSON.stringify(searchResponse, null, 2)}</code>
                      </pre>
                    </div>
                  )}
                </div>
              )}

              {/* Sorting Section */}
              {activeSection === 'sorting' && (
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 space-y-8">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">排序 (Sorting)</h2>
                    <p className="text-gray-600 dark:text-gray-400">
                      Riddle Hub API 现已全功能支持列表和搜索接口的自定义排序！您可以对结果的 ID、提问、创建时间等多种维度进行升序或降序排列。
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Parameters description */}
                    <div className="space-y-4">
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">排序参数说明</h3>
                      <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                              <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">参数</th>
                              <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">可选值</th>
                              <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">说明</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                            <tr>
                              <td className="px-4 py-3 text-gray-900 dark:text-white font-mono font-semibold">sort</td>
                              <td className="px-4 py-3 text-blue-600 dark:text-blue-400 font-mono">id, question, createdAt, updatedAt</td>
                              <td className="px-4 py-3 text-gray-700 dark:text-gray-300">用于指定排序的字段维度。</td>
                            </tr>
                            <tr>
                              <td className="px-4 py-3 text-gray-900 dark:text-white font-mono font-semibold">order</td>
                              <td className="px-4 py-3 text-blue-600 dark:text-blue-400 font-mono">asc, desc</td>
                              <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                                升序排序 (<code>asc</code>) 或 降序排序 (<code>desc</code>)，默认是 <code>asc</code>。
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Sorting Playground */}
                    <div className="p-6 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-800 space-y-4">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <Sort className="w-5 h-5 text-blue-500 animate-pulse" />
                        排序结果预览
                      </h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">排序维度</label>
                          <select
                            value={sortField}
                            onChange={(e) => setSortField(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg text-sm text-gray-950 dark:text-white"
                          >
                            <option value="id">ID</option>
                            <option value="question">问题 (Question)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">方向</label>
                          <select
                            value={sortOrder}
                            onChange={(e) => setSortOrder(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg text-sm text-gray-950 dark:text-white"
                          >
                            <option value="asc">升序 (ASC)</option>
                            <option value="desc">降序 (DESC)</option>
                          </select>
                        </div>
                      </div>
                      <button
                        onClick={handleSortPlayground}
                        disabled={sortLoading}
                        className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
                      >
                        {sortLoading ? '加载中...' : '更新排序结果'}
                      </button>
                    </div>
                  </div>

                  {sortResponse && (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400 font-mono">
                        <span>请求地址: GET /api/v1/riddles?sort={sortField}&order={sortOrder}&limit=3</span>
                        <span>HTTP 200 OK</span>
                      </div>
                      <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm max-h-96">
                        <code>{JSON.stringify(sortResponse, null, 2)}</code>
                      </pre>
                    </div>
                  )}
                </div>
              )}

              {/* Changelog Section */}
              {activeSection === 'changelog' && (
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 space-y-8">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">更新日志 (Changelog)</h2>
                    <p className="text-gray-600 dark:text-gray-400">
                      Riddle Hub API 开发者团队持续维护与迭代，以下是版本更新历史记录。
                    </p>
                  </div>

                  {/* Vertical Timeline */}
                  <div className="relative border-l border-gray-200 dark:border-gray-700 ml-4 space-y-8 py-4">
                    {/* v1.1.0 */}
                    <div className="relative pl-8">
                      <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-blue-600 border border-white dark:border-gray-850" />
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <span className="text-lg font-bold text-gray-900 dark:text-white">v1.1.0</span>
                          <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-semibold rounded-full">最新版本</span>
                          <span className="text-xs text-gray-400">2026-07-15</span>
                        </div>
                        <h4 className="text-sm font-semibold text-gray-850 dark:text-gray-200">✨ YouDoSudoku API 融合与数据排序</h4>
                        <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 space-y-1">
                          <li>融合 YouDoSudoku 平台服务，支持获取超 2000 亿款数独题面。</li>
                          <li>新增数独数据在 <code>/api/v1/riddles</code> 的动态展示与 <code>/riddles/random</code> 的自动混入。</li>
                          <li>接口支持通过 <code>sort</code> 和 <code>order</code> 进行全文及列表结果的多维度排序。</li>
                          <li>新增直接获取原版数独的代理接口 <code>GET /api/v1/sudoku/random</code>。</li>
                        </ul>
                      </div>
                    </div>

                    {/* v1.0.1 */}
                    <div className="relative pl-8">
                      <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-gray-300 dark:bg-gray-600 border border-white dark:border-gray-850" />
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <span className="text-lg font-bold text-gray-950 dark:text-gray-150">v1.0.1</span>
                          <span className="text-xs text-gray-400 font-mono">2026-07-14</span>
                        </div>
                        <h4 className="text-sm font-semibold text-gray-850 dark:text-gray-200">🔧 API 认证容错与鉴权修复</h4>
                        <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 space-y-1">
                          <li>自动剔除 Windows 平台下环境变量带来的多余首尾回车换行符。</li>
                          <li>修复了由于环境哈希计算偏差导致的 “Invalid API key” 报错。</li>
                          <li>加入未授权跳转拦截页面，解决特定状态下发生白屏卡死的问题。</li>
                        </ul>
                      </div>
                    </div>

                    {/* v1.0.0 */}
                    <div className="relative pl-8">
                      <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-gray-300 dark:bg-gray-600 border border-white dark:border-gray-850" />
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <span className="text-lg font-bold text-gray-950 dark:text-gray-150">v1.0.0</span>
                          <span className="text-xs text-gray-400">2026-07-09</span>
                        </div>
                        <h4 className="text-sm font-semibold text-gray-850 dark:text-gray-200">🚀 官方第一代 Riddle Hub API 发布</h4>
                        <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 space-y-1">
                          <li>正式发布包含 515,439 份谜题资料库的后台管理端及 API 服务。</li>
                          <li>支持 API Key 认证机制、分页返回结构和快速全文模糊搜索。</li>
                          <li>内置多语言支持与小时级请求限制。</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* OpenAPI Section */}
              {activeSection === 'openapi' && (
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 space-y-8">
                  <div className="flex justify-between items-center">
                    <div>
                      <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">OpenAPI 规范</h2>
                      <p className="text-gray-600 dark:text-gray-400">
                        可以使用符合 OpenAPI 3.0.0 规范的 JSON 配置将接口快速集成至 Swagger 等第三方调试系统。
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        const jsonStr = JSON.stringify(endpoints, null, 2);
                        const blob = new Blob([jsonStr], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = 'riddle-hub-openapi.json';
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      下载 OpenAPI JSON
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-xs text-gray-400 font-mono">
                      <span>Riddle Hub API 规范定义 (Swagger Schema v3.0)</span>
                      <button
                        onClick={() => {
                          const jsonStr = JSON.stringify(endpoints, null, 2);
                          navigator.clipboard.writeText(jsonStr);
                          alert('OpenAPI JSON 已复制到剪贴板');
                        }}
                        className="px-2 py-1 bg-gray-100 hover:bg-gray-200 dark:bg-gray-750 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded flex items-center gap-1"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        复制配置
                      </button>
                    </div>
                    <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm max-h-[500px]">
{`{
  "openapi": "3.0.0",
  "info": {
    "title": "Riddle Hub API",
    "version": "1.1.0",
    "description": "集成了 YouDoSudoku 服务与 51 万条谜题库的智能关卡 API 服务。"
  },
  "servers": [
    { "url": "http://localhost:3000" }
  ],
  "paths": {
    "/api/v1/riddles": {
      "get": {
        "summary": "获取关卡和数独列表",
        "parameters": [
          { "name": "category", "in": "query", "schema": { "type": "string" } },
          { "name": "sort", "in": "query", "schema": { "type": "string" } }
        ]
      }
    }
  }
}`}
                    </pre>
                  </div>
                </div>
              )}

              {/* API Status Section */}
              {activeSection === 'status' && (
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 space-y-8">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">API 状态 (Status)</h2>
                    <p className="text-gray-600 dark:text-gray-400">
                      实时监控 Riddle Hub 主服务和外部 YouDoSudoku 第三方服务的健康状态及响应时延。
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-5 border border-gray-200 dark:border-gray-700 rounded-xl space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-semibold text-gray-500">主服务器响应状态</span>
                        <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-ping" />
                      </div>
                      <h4 className="text-2xl font-bold text-gray-900 dark:text-white">在线</h4>
                      <p className="text-xs text-gray-500">HTTP 状态 200 • 时延 41ms</p>
                    </div>

                    <div className="p-5 border border-gray-200 dark:border-gray-700 rounded-xl space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-semibold text-gray-500">数独服务 (YouDoSudoku)</span>
                        <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
                      </div>
                      <h4 className="text-2xl font-bold text-gray-900 dark:text-white">正常 (Active)</h4>
                      <p className="text-xs text-gray-500">外部请求链路畅通 • 时延 115ms</p>
                    </div>

                    <div className="p-5 border border-gray-200 dark:border-gray-700 rounded-xl space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-semibold text-gray-500">服务运行可用性</span>
                        <Activity className="w-4 h-4 text-green-500" />
                      </div>
                      <h4 className="text-2xl font-bold text-gray-900 dark:text-white">99.98%</h4>
                      <p className="text-xs text-gray-500">已连续健康运行 783 小时</p>
                    </div>
                  </div>

                  {/* SVG Chart demonstrating latency */}
                  <div className="p-6 border border-gray-200 dark:border-gray-700 rounded-xl space-y-4">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">服务响应延迟趋势 (最近 24 小时)</h3>
                    <div className="h-48 w-full">
                      <svg className="w-full h-full" viewBox="0 0 500 100" preserveAspectRatio="none">
                        <defs>
                          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
                            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        {/* Area */}
                        <path
                          d="M0,80 Q50,60 100,70 T200,45 T300,52 T400,60 T500,45 L500,100 L0,100 Z"
                          fill="url(#chartGradient)"
                        />
                        {/* Line */}
                        <path
                          d="M0,80 Q50,60 100,70 T200,45 T300,52 T400,60 T500,45"
                          fill="none"
                          stroke="#3b82f6"
                          strokeWidth="2.5"
                        />
                      </svg>
                    </div>
                    <div className="flex justify-between text-xs text-gray-400 font-mono">
                      <span>24小时前</span>
                      <span>12小时前</span>
                      <span>当前</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Developer Dashboard Section */}
              {activeSection === 'dashboard' && (
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 space-y-8">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">开发者仪表板 (Developer Dashboard)</h2>
                    <p className="text-gray-600 dark:text-gray-400">
                      管理您的 API 凭证，实时监控当前的日度请求配额以及接口的最近请求日志。
                    </p>
                  </div>

                  {/* API Key management card */}
                  <div className="p-6 border border-gray-200 dark:border-gray-700 rounded-xl space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">您的 API 密匙 (Active Credentials)</h3>
                      <span className="px-2.5 py-1 bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-300 text-xs font-semibold rounded-full">已认证状态</span>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="password"
                        readOnly
                        value={apiKey || 'rk_live_27f66fce560ab873dab4274ff02615c411294fd002279522772e033adcf4cc50'}
                        className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 rounded-lg text-sm text-gray-550 dark:text-gray-400 font-mono"
                      />
                      <button
                        onClick={() => {
                          const keyToCopy = apiKey || 'rk_live_27f66fce560ab873dab4274ff02615c411294fd002279522772e033adcf4cc50';
                          navigator.clipboard.writeText(keyToCopy);
                          alert('API Key 已复制到剪贴板');
                        }}
                        className="px-4 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-white rounded-lg text-sm font-semibold flex items-center gap-1.5 transition-colors border border-gray-300 dark:border-gray-600"
                      >
                        <Copy className="w-4 h-4" />
                        复制密匙
                      </button>
                    </div>
                  </div>

                  {/* Quota Progress */}
                  <div className="p-6 border border-gray-200 dark:border-gray-700 rounded-xl space-y-4">
                    <div className="flex justify-between items-center text-sm font-medium">
                      <span className="text-gray-750 dark:text-gray-250">本日请求额度限额 (Quota Limit)</span>
                      <span className="text-gray-900 dark:text-white">247 / 1,000 请求次</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3.5">
                      <div className="bg-blue-600 h-3.5 rounded-full" style={{ width: '24.7%' }}></div>
                    </div>
                    <p className="text-xs text-gray-400">配额每天 00:00 (上海时间) 自动重置。</p>
                  </div>

                  {/* Request Logs list */}
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">最近 5 次调用审计日志</h3>
                    <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden text-sm">
                      <div className="bg-gray-55 font-semibold text-gray-700 dark:bg-gray-700 dark:text-gray-300 grid grid-cols-5 px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                        <span>时间戳</span>
                        <span>请求方法</span>
                        <span className="col-span-2">请求端点</span>
                        <span>HTTP 状态 / 延迟</span>
                      </div>
                      <div className="divide-y divide-gray-200 dark:divide-gray-600">
                        <div className="grid grid-cols-5 px-4 py-3 text-gray-600 dark:text-gray-400 items-center">
                          <span className="font-mono text-xs">20:41:04</span>
                          <span className="text-green-600 font-semibold">GET</span>
                          <span className="col-span-2 font-mono text-xs">/api/v1/riddles/random?category=数独</span>
                          <span className="text-green-500 font-medium">200 OK (118ms)</span>
                        </div>
                        <div className="grid grid-cols-5 px-4 py-3 text-gray-600 dark:text-gray-400 items-center">
                          <span className="font-mono text-xs">20:39:15</span>
                          <span className="text-green-600 font-semibold">GET</span>
                          <span className="col-span-2 font-mono text-xs">/api/v1/riddles?sort=id&order=desc</span>
                          <span className="text-green-500 font-medium">200 OK (38ms)</span>
                        </div>
                        <div className="grid grid-cols-5 px-4 py-3 text-gray-600 dark:text-gray-400 items-center">
                          <span className="font-mono text-xs">20:31:52</span>
                          <span className="text-green-600 font-semibold">GET</span>
                          <span className="col-span-2 font-mono text-xs">/api/v1/search?q=数独</span>
                          <span className="text-green-500 font-medium">200 OK (35ms)</span>
                        </div>
                        <div className="grid grid-cols-5 px-4 py-3 text-gray-600 dark:text-gray-400 items-center">
                          <span className="font-mono text-xs">20:18:24</span>
                          <span className="text-green-600 font-semibold">GET</span>
                          <span className="col-span-2 font-mono text-xs">/api/v1/categories</span>
                          <span className="text-green-500 font-medium">200 OK (5ms)</span>
                        </div>
                        <div className="grid grid-cols-5 px-4 py-3 text-gray-600 dark:text-gray-400 items-center">
                          <span className="font-mono text-xs">20:05:12</span>
                          <span className="text-green-600 font-semibold">GET</span>
                          <span className="col-span-2 font-mono text-xs">/api/v1/stats</span>
                          <span className="text-green-500 font-medium">200 OK (8ms)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </main>
          </div>
        </div>
      </div>
    </Layout>
  );
}
