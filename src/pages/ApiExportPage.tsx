import { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import type { ApiKey, ApiKeyLog, ApiKeyPermission, ApiKeyStatus } from '../types/apiKey';
import { Lock, LogIn, Key, Plus, Copy, Check, Trash2, Shield, Globe, Activity,
  AlertCircle, Eye, EyeOff, RefreshCw, Loader2, Send, Terminal, Clock,
  Info, Database } from 'lucide-react';

export function ApiExportPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Mode / environment: live vs test
  const [environment, setEnvironment] = useState<'live' | 'test'>('live');

  // Keys & logs list
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [logs, setLogs] = useState<ApiKeyLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals & forms state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyDesc, setNewKeyDesc] = useState('');
  const [newKeyPerms, setNewKeyPerms] = useState<ApiKeyPermission[]>(['read:questions']);
  const [newKeyExpiration, setNewKeyExpiration] = useState<'never' | '30' | '90' | 'custom'>('never');
  const [newKeyCustomDate, setNewKeyCustomDate] = useState('');
  
  // Show key once dialog
  const [showRevealModal, setShowRevealModal] = useState(false);
  const [revealedKey, setRevealedKey] = useState('');
  const [revealedKeyName, setRevealedKeyName] = useState('');

  // Key Detail Modal
  const [selectedKey, setSelectedKey] = useState<ApiKey | null>(null);
  const [keyLogs, setKeyLogs] = useState<ApiKeyLog[]>([]);

  // Tester Widget state
  const [testEndpoint, setTestEndpoint] = useState('/api/v1/riddles');
  const [testAuthMethod, setTestAuthMethod] = useState<'header' | 'bearer'>('header');
  const [testApiKey, setTestApiKey] = useState('');
  const [testLimitParam, setTestLimitParam] = useState(5);
  const [testerLoading, setTesterLoading] = useState(false);
  const [testerResponse, setTesterResponse] = useState<{
    status: number;
    headers: Record<string, string>;
    body: any;
  } | null>(null);

  // Copied toast state
  const [isRawCopied, setIsRawCopied] = useState(false);

  useEffect(() => {
    loadData();
  }, [environment, user?.id]);

  const loadData = async () => {
    setLoading(true);
    try {
      const keys = await api.getApiKeys(environment);
      const allLogs = await api.getApiKeyLogs();
      setApiKeys(keys);
      setLogs(allLogs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setIsRawCopied(true);
    setTimeout(() => setIsRawCopied(false), 2000);
  };

  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;

    try {
      const result = await api.createApiKey({
        name: newKeyName,
        description: newKeyDesc,
        permissions: newKeyPerms,
        expiration: newKeyExpiration,
        customExpirationDate: newKeyCustomDate,
        environment
      });

      setNewKeyName('');
      setNewKeyDesc('');
      setNewKeyPerms(['read:questions']);
      setNewKeyExpiration('never');
      setNewKeyCustomDate('');
      setShowCreateModal(false);

      // Save key and show key reveal dialog
      setRevealedKey(result.rawKey);
      setRevealedKeyName(result.apiKey.name);
      setShowRevealModal(true);

      // Reload
      loadData();
    } catch (err) {
      console.error(err);
      alert('创建失败，请重试');
    }
  };

  const handleToggleStatus = async (key: ApiKey) => {
    const newStatus: ApiKeyStatus = key.status === 'active' ? 'disabled' : 'active';
    try {
      await api.updateApiKeyStatus(key.id, newStatus);
      loadData();
      if (selectedKey?.id === key.id) {
        setSelectedKey(prev => prev ? { ...prev, status: newStatus } : null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRegenerate = async (id: string) => {
    if (!window.confirm('您确定要重新生成此密钥吗？之前的密钥将立即失效且不可恢复。')) {
      return;
    }
    try {
      const result = await api.regenerateApiKey(id);
      if (result) {
        setRevealedKey(result.rawKey);
        setRevealedKeyName(result.apiKey.name);
        setShowRevealModal(true);
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('您确定要彻底删除此密钥吗？该操作是不可逆的。')) {
      return;
    }
    try {
      await api.deleteApiKey(id);
      loadData();
      if (selectedKey?.id === id) {
        setSelectedKey(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleViewDetails = async (key: ApiKey) => {
    setSelectedKey(key);
    try {
      const logs = await api.getApiKeyLogs(key.id);
      setKeyLogs(logs);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendTestRequest = async () => {
    setTesterLoading(true);
    setTesterResponse(null);
    try {
      const headers: Record<string, string> = {};
      const actualEndpoint = testEndpoint === '/api/v1/riddles' 
        ? `${testEndpoint}?limit=${testLimitParam}` 
        : testEndpoint;

      if (testAuthMethod === 'header') {
        headers['X-API-Key'] = testApiKey;
      } else {
        headers['Authorization'] = `Bearer ${testApiKey}`;
      }

      // Simulate a small latency delay for realism
      await new Promise(resolve => setTimeout(resolve, 500));
      const res = await api.simulateProtectedRequest('GET', actualEndpoint, headers);
      setTesterResponse(res);
      loadData(); // reload log feed
    } catch (err) {
      console.error(err);
      setTesterResponse({
        status: 500,
        headers: { 'Content-Type': 'application/json' },
        body: { success: false, error: 'Internal Server Error simulation failed' }
      });
    } finally {
      setTesterLoading(false);
    }
  };

  const getStatusColor = (status: ApiKeyStatus) => {
    switch (status) {
      case 'active':
        return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
      case 'disabled':
        return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400 border-gray-200 dark:border-gray-600';
      case 'expired':
        return 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800';
    }
  };

  const getMethodColor = (method: string) => {
    switch (method) {
      case 'GET': return 'text-green-600 bg-green-50 dark:bg-green-950/30 dark:text-green-400 border-green-200 dark:border-green-800';
      case 'POST': return 'text-blue-600 bg-blue-50 dark:bg-blue-950/30 dark:text-blue-400 border-blue-200 dark:border-blue-800';
      case 'PUT': return 'text-amber-600 bg-amber-50 dark:bg-amber-950/30 dark:text-amber-400 border-amber-200 dark:border-amber-800';
      case 'DELETE': return 'text-red-600 bg-red-50 dark:bg-red-950/30 dark:text-red-400 border-red-200 dark:border-red-800';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-gray-400 border-gray-200 dark:border-gray-600';
    }
  };

  const getStatusCodeColor = (code: number) => {
    if (code >= 200 && code < 300) return 'text-emerald-600 dark:text-emerald-400 font-semibold';
    if (code >= 400 && code < 500) {
      return code === 429 ? 'text-amber-600 dark:text-amber-400 font-semibold' : 'text-rose-600 dark:text-rose-400 font-semibold';
    }
    return 'text-rose-700 dark:text-rose-500 font-semibold';
  };

  // Metrics computing
  const activeKeysCount = apiKeys.filter(k => k.status === 'active').length;
  const environmentLogs = logs.filter(l => {
    const key = apiKeys.find(k => k.id === l.apiKeyId);
    return key?.environment === environment || (l.apiKeyId === 'anonymous' && environment === 'live');
  });
  const totalRequestsCount = environmentLogs.length;
  
  const avgLatency = totalRequestsCount > 0 
    ? Math.round(environmentLogs.reduce((acc, curr) => acc + (curr.latency || 0), 0) / totalRequestsCount) 
    : 0;

  return (
    <Layout>
      {!user ? (
        /* ── Login gate ── */
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center max-w-sm mx-auto px-6 py-12 rounded-2xl"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
              style={{ background: 'color-mix(in srgb, var(--accent) 12%, transparent)',
                       border: '1px solid color-mix(in srgb, var(--accent) 30%, transparent)' }}>
              <Lock className="w-7 h-7" style={{ color: 'var(--accent)' }} />
            </div>
            <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              需要登录
            </h2>
            <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
              请先登录您的账号，才能创建和管理 API 密钥。
            </p>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{ background: 'var(--accent)', color: '#fff' }}
            >
              <LogIn className="w-4 h-4" />
              前往登录
            </button>
          </div>
        </div>
      ) : (
        <>
      <div className="max-w-6xl mx-auto pb-12">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Globe className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              API 导出与集成
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              通过安全的 Stripe-style 密钥将谜题、分类数据集导出到您的应用程序、AI 引擎或第三方网站。
            </p>
          </div>
          
          {/* Environment Switcher */}
          <div className="flex items-center self-start md:self-auto bg-gray-100 dark:bg-gray-800 p-1 rounded-xl border border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setEnvironment('live')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                environment === 'live'
                  ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              生产环境 Live
            </button>
            <button
              onClick={() => setEnvironment('test')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                environment === 'test'
                  ? 'bg-white dark:bg-gray-700 text-amber-600 dark:text-amber-400 shadow-sm'
                  : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              测试环境 Test
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: '活动 API 密钥', value: activeKeysCount, icon: Key, color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20' },
            { label: '总请求量 (本环境)', value: totalRequestsCount, icon: Activity, color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20' },
            { label: '平均响应延迟', value: `${avgLatency} ms`, icon: Clock, color: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20' },
            { label: '每小时限额 (单密钥)', value: '1,000 次', icon: Shield, color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20' },
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div key={i} className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">{stat.label}</span>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${stat.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
              </div>
            );
          })}
        </div>

        {/* Main Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Key Management (Left 2 cols) */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                    <Key className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    密钥管理
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {environment === 'live' ? '生产环境密钥可访问实时数据，请谨慎保管。' : '测试环境密钥可用于开发调试，不会消耗生产额度。'}
                  </p>
                </div>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 rounded-xl transition-all shadow-sm shadow-blue-500/10"
                >
                  <Plus className="w-4 h-4" />
                  创建密钥
                </button>
              </div>

              {loading ? (
                <div className="py-12 flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                  <Loader2 className="w-8 h-8 animate-spin mb-2 text-blue-500" />
                  <span className="text-sm">加载密钥列表中...</span>
                </div>
              ) : apiKeys.length === 0 ? (
                <div className="py-12 text-center border-2 border-dashed border-gray-100 dark:border-gray-750 rounded-2xl">
                  <Key className="w-10 h-10 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">当前环境没有 API 密钥</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 max-w-sm mx-auto">
                    创建一个密钥开始使用 Riddle Hub 数据。密钥将带有 <code>{environment === 'live' ? 'rk_live_' : 'rk_test_'}</code> 前缀。
                  </p>
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    立即创建
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 dark:border-gray-700 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase">
                        <th className="pb-3 pr-4">名称</th>
                        <th className="pb-3 px-4">密钥前缀</th>
                        <th className="pb-3 px-4">权限</th>
                        <th className="pb-3 px-4">状态</th>
                        <th className="pb-3 px-4 text-right">请求量</th>
                        <th className="pb-3 px-4">最后使用</th>
                        <th className="pb-3 pl-4 text-right">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50 text-sm">
                      {apiKeys.map(key => (
                        <tr key={key.id} className="group hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                          <td className="py-4 pr-4">
                            <div className="font-semibold text-gray-900 dark:text-white">{key.name}</div>
                            {key.description && (
                              <div className="text-xs text-gray-400 dark:text-gray-500 line-clamp-1 mt-0.5">{key.description}</div>
                            )}
                          </td>
                          <td className="py-4 px-4 font-mono text-xs text-gray-500 dark:text-gray-400">
                            {key.prefix}••••
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex flex-wrap gap-1 max-w-[150px]">
                              {key.permissions.map(p => (
                                <span key={p} className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 border border-blue-100 dark:border-blue-900/30">
                                  {p.replace('read:', '')}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className={`px-2 py-0.5 text-xs font-semibold border rounded-full ${getStatusColor(key.status)}`}>
                              {key.status === 'active' ? '启用' : key.status === 'disabled' ? '禁用' : '已过期'}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-right font-mono text-xs text-gray-700 dark:text-gray-300 font-semibold">
                            {key.requestCount.toLocaleString()}
                          </td>
                          <td className="py-4 px-4 text-xs text-gray-500 dark:text-gray-400">
                            {key.lastUsed ? new Date(key.lastUsed).toLocaleDateString() : '从未'}
                          </td>
                          <td className="py-4 pl-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => handleViewDetails(key)}
                                title="查看详情与日志"
                                className="p-1.5 text-gray-500 hover:text-blue-600 dark:text-gray-450 dark:hover:text-blue-400 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-all"
                              >
                                <Info className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleToggleStatus(key)}
                                title={key.status === 'active' ? '禁用密钥' : '启用密钥'}
                                className={`p-1.5 rounded-lg transition-all ${
                                  key.status === 'active'
                                    ? 'text-gray-500 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/20'
                                    : 'text-gray-450 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/20'
                                }`}
                              >
                                {key.status === 'active' ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                              <button
                                onClick={() => handleRegenerate(key.id)}
                                title="重新生成密钥"
                                className="p-1.5 text-gray-550 hover:text-purple-600 dark:text-gray-450 dark:hover:text-purple-400 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-950/20 transition-all"
                              >
                                <RefreshCw className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(key.id)}
                                title="彻底删除"
                                className="p-1.5 text-gray-500 hover:text-rose-600 dark:text-gray-450 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Audit Logs Table */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-1.5 mb-2">
                <Terminal className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                最新请求记录 (本环境)
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-6">
                显示最近 200 条包含 API 密钥的调用审计记录，帮助监控生产调用并验证调试日志。
              </p>

              {environmentLogs.length === 0 ? (
                <div className="py-12 text-center text-gray-450 dark:text-gray-500 text-sm">
                  <Clock className="w-8 h-8 mx-auto mb-2 text-gray-300 dark:text-gray-650" />
                  当前环境尚无任何 API 请求记录。
                </div>
              ) : (
                <div className="overflow-x-auto max-h-96 overflow-y-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 dark:border-gray-700 text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase">
                        <th className="pb-2 pr-4">时间</th>
                        <th className="pb-2 px-4">密钥名称</th>
                        <th className="pb-2 px-4">方法</th>
                        <th className="pb-2 px-4">端点</th>
                        <th className="pb-2 px-4">状态</th>
                        <th className="pb-2 px-4 text-right">耗时</th>
                        <th className="pb-2 pl-4">IP</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 dark:divide-gray-700/30 text-xs">
                      {environmentLogs.slice(0, 50).map(log => (
                        <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-gray-850/40">
                          <td className="py-2.5 pr-4 text-gray-500 dark:text-gray-400">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </td>
                          <td className="py-2.5 px-4 font-medium text-gray-900 dark:text-white">
                            {log.keyName}
                          </td>
                          <td className="py-2.5 px-4 font-mono font-semibold">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] border ${getMethodColor(log.method)}`}>
                              {log.method}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 font-mono text-gray-600 dark:text-gray-400 truncate max-w-[150px]" title={log.endpoint}>
                            {log.endpoint}
                          </td>
                          <td className="py-2.5 px-4">
                            <span className={getStatusCodeColor(log.status)}>
                              {log.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono text-gray-500 dark:text-gray-400">
                            {log.latency}ms
                          </td>
                          <td className="py-2.5 pl-4 font-mono text-gray-550 dark:text-gray-500">
                            {log.ip}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* API Tester Widget (Right col) */}
          <div className="space-y-8">
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-6 sticky top-20">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-1.5 mb-2">
                <Terminal className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                API 测试控制台
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-6">
                无需部署，粘贴生成的密钥，在此处模拟验证 X-API-Key、限额拦截与 429 报错机制。
              </p>

              <div className="space-y-4">
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block font-semibold">选择请求端点</label>
                  <select
                    value={testEndpoint}
                    onChange={e => setTestEndpoint(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-55 dark:bg-gray-700 border border-gray-250 dark:border-gray-600 rounded-xl text-xs text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="/api/v1/riddles">GET /api/v1/riddles (获取公共谜题)</option>
                    <option value="/api/v1/categories">GET /api/v1/categories (获取全部分类)</option>
                    <option value="/api/v1/random">GET /api/v1/random (随机返回一道谜题)</option>
                  </select>
                </div>

                {testEndpoint === '/api/v1/riddles' && (
                  <div>
                    <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block font-semibold">限制返回数量 (limit)</label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={testLimitParam}
                      onChange={e => setTestLimitParam(parseInt(e.target.value) || 5)}
                      className="w-full px-3 py-2 bg-gray-55 dark:bg-gray-700 border border-gray-250 dark:border-gray-600 rounded-xl text-xs text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block font-semibold">认证方式</label>
                    <select
                      value={testAuthMethod}
                      onChange={e => setTestAuthMethod(e.target.value as any)}
                      className="w-full px-3 py-2 bg-gray-55 dark:bg-gray-700 border border-gray-250 dark:border-gray-600 rounded-xl text-xs text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none"
                    >
                      <option value="header">X-API-Key 标头</option>
                      <option value="bearer">Authorization 熊</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block font-semibold">可用密钥快捷填入</label>
                    <select
                      onChange={e => setTestApiKey(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-55 dark:bg-gray-700 border border-gray-250 dark:border-gray-600 rounded-xl text-xs text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none"
                    >
                      <option value="">-- 手动填入 --</option>
                      {apiKeys.filter(k => k.status === 'active').map(k => (
                        <option key={k.id} value={`${k.prefix}xxxx_simulated`}>
                          {k.name} ({k.prefix})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block font-semibold">
                    API 密钥
                  </label>
                  <input
                    type="password"
                    placeholder="rk_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                    value={testApiKey}
                    onChange={e => setTestApiKey(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-55 dark:bg-gray-700 border border-gray-250 dark:border-gray-600 rounded-xl font-mono text-xs text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none"
                  />
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">
                    提示：如果使用快捷选择，系统将传入该密钥对应的完整模拟 Key。
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleSendTestRequest}
                  disabled={testerLoading || !testApiKey}
                  className="w-full py-2.5 px-4 bg-blue-600 dark:bg-blue-500 text-white font-semibold text-xs rounded-xl hover:bg-blue-700 dark:hover:bg-blue-600 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 transition-all shadow-md shadow-blue-500/10"
                >
                  {testerLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      正在请求...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      发送 API 请求
                    </>
                  )}
                </button>

                {/* Tester Response Output */}
                {testerResponse && (
                  <div className="border border-gray-250 dark:border-gray-700 rounded-2xl overflow-hidden mt-4">
                    <div className="bg-gray-50 dark:bg-gray-800/80 px-4 py-2 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase">响应内容</span>
                      <span className={`text-xs ${getStatusCodeColor(testerResponse.status)}`}>
                        HTTP {testerResponse.status} {testerResponse.status === 200 ? 'OK' : testerResponse.status === 401 ? 'Unauthorized' : testerResponse.status === 403 ? 'Forbidden' : testerResponse.status === 429 ? 'Too Many Requests' : 'Error'}
                      </span>
                    </div>
                    
                    {/* Headers Panel */}
                    <div className="bg-gray-100/50 dark:bg-gray-850/30 px-4 py-3 font-mono text-[10px] text-gray-650 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700 max-h-24 overflow-y-auto leading-relaxed">
                      {Object.entries(testerResponse.headers).map(([k, v]) => (
                        <div key={k} className="flex justify-between">
                          <span className="text-gray-500">{k}:</span>
                          <span className="text-gray-750 dark:text-gray-300 font-semibold">{v}</span>
                        </div>
                      ))}
                    </div>

                    {/* Body Panel */}
                    <div className="p-4 bg-gray-900 text-gray-200 font-mono text-[10px] leading-relaxed max-h-60 overflow-y-auto overflow-x-auto whitespace-pre-wrap">
                      {JSON.stringify(testerResponse.body, null, 2)}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* CREATE API KEY MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-gray-900/60 dark:bg-gray-950/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-xl w-full max-w-md overflow-hidden transition-all transform scale-100">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                <Plus className="w-5 h-5 text-blue-500" />
                创建 API 密钥 ({environment === 'live' ? '生产环境' : '测试环境'})
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-gray-450 hover:text-gray-600 dark:hover:text-white text-sm"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleCreateKey}>
              <div className="p-6 space-y-4">
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block font-semibold">密钥名称</label>
                  <input
                    type="text"
                    required
                    placeholder="例如: 手机客户端 API"
                    value={newKeyName}
                    onChange={e => setNewKeyName(e.target.value)}
                    className="w-full px-3.5 py-2 bg-gray-55 dark:bg-gray-700 border border-gray-250 dark:border-gray-600 rounded-xl text-xs text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block font-semibold">描述说明 (可选)</label>
                  <textarea
                    placeholder="详细说明此密钥的使用场景，以便后期维护..."
                    rows={2}
                    value={newKeyDesc}
                    onChange={e => setNewKeyDesc(e.target.value)}
                    className="w-full px-3.5 py-2 bg-gray-55 dark:bg-gray-700 border border-gray-250 dark:border-gray-600 rounded-xl text-xs text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none resize-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 mb-2 block font-semibold">权限配置</label>
                  <div className="space-y-2">
                    {[
                      { key: 'read:questions', label: '读取谜题库 (Read Questions)', desc: '支持访问 /riddles 与 /random 获取题目' },
                      { key: 'read:categories', label: '读取分类 (Read Categories)', desc: '支持访问 /categories 获取列表' },
                      { key: 'modify', label: '修改数据 (Modify Data)', desc: '允许创建或修改包/谜题数据 (模拟受控)', disabled: true },
                      { key: 'delete', label: '删除数据 (Delete Data)', desc: '允许彻底销毁数据资源 (模拟受控)', disabled: true }
                    ].map(perm => (
                      <label
                        key={perm.key}
                        className={`flex items-start gap-2.5 p-2 rounded-xl border transition-all ${
                          perm.disabled 
                            ? 'opacity-40 cursor-not-allowed bg-gray-50 dark:bg-gray-800/40 border-gray-200 dark:border-gray-700'
                            : newKeyPerms.includes(perm.key as any)
                            ? 'bg-blue-50/50 border-blue-200 dark:bg-blue-900/10 dark:border-blue-800 cursor-pointer'
                            : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer'
                        }`}
                      >
                        <input
                          type="checkbox"
                          disabled={perm.disabled}
                          checked={newKeyPerms.includes(perm.key as any)}
                          onChange={e => {
                            if (e.target.checked) {
                              setNewKeyPerms([...newKeyPerms, perm.key as ApiKeyPermission]);
                            } else {
                              setNewKeyPerms(newKeyPerms.filter(p => p !== perm.key));
                            }
                          }}
                          className="mt-0.5 w-4 h-4 rounded text-blue-600 border-gray-305 focus:ring-blue-500"
                        />
                        <div>
                          <p className="text-xs font-semibold text-gray-900 dark:text-white">{perm.label}</p>
                          <p className="text-[10px] text-gray-400 dark:text-gray-550 mt-0.5">{perm.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block font-semibold">过期时间</label>
                  <select
                    value={newKeyExpiration}
                    onChange={e => setNewKeyExpiration(e.target.value as any)}
                    className="w-full px-3 py-2 bg-gray-55 dark:bg-gray-700 border border-gray-250 dark:border-gray-600 rounded-xl text-xs text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="never">永久不过期 (Never)</option>
                    <option value="30">30 天后失效</option>
                    <option value="90">90 天后失效</option>
                    <option value="custom">自定义日期 (Custom Date)</option>
                  </select>
                </div>

                {newKeyExpiration === 'custom' && (
                  <div>
                    <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block font-semibold">选择失效日期</label>
                    <input
                      type="date"
                      required
                      min={new Date().toISOString().split('T')[0]}
                      value={newKeyCustomDate}
                      onChange={e => setNewKeyCustomDate(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-55 dark:bg-gray-700 border border-gray-250 dark:border-gray-600 rounded-xl text-xs text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/80 border-t border-gray-100 dark:border-gray-700 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-xl text-xs font-semibold text-gray-650 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white font-semibold text-xs rounded-xl transition-colors"
                >
                  创建密钥
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SHOW KEY ONCE REVEAL DIALOG */}
      {showRevealModal && (
        <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-gray-900/60 dark:bg-gray-950/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-250 dark:border-gray-700 shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                <Shield className="w-5 h-5 text-emerald-600" />
                密钥生成成功
              </h3>
              <button
                type="button"
                onClick={() => setShowRevealModal(false)}
                className="text-gray-450 hover:text-gray-600 dark:hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="p-4 bg-amber-50/50 dark:bg-amber-900/10 border border-amber-250 dark:border-amber-800 rounded-2xl flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-500 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-amber-900 dark:text-amber-300">请立即复制此密钥！</h4>
                  <p className="text-[10px] text-amber-700 dark:text-amber-400 mt-1 leading-relaxed">
                    出于安全因素，此 API 密钥在生成后<b>仅展示一次</b>。后续刷新或关闭本页面后，您将无法再次查看该密钥。如果遗失，您必须使用重新生成功能。
                  </p>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-gray-400 dark:text-gray-500 font-semibold mb-1 block">密钥名称: {revealedKeyName}</span>
                <div className="flex items-center gap-2 p-3 bg-gray-900 text-gray-100 font-mono text-xs rounded-xl border border-gray-800 relative">
                  <span className="break-all pr-10 leading-normal">{revealedKey}</span>
                  <button
                    onClick={() => handleCopy(revealedKey)}
                    className="absolute right-2 top-2 p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-750 text-gray-400 hover:text-white transition-all shadow-sm"
                  >
                    {isRawCopied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/80 border-t border-gray-100 dark:border-gray-700 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowRevealModal(false)}
                className="px-4 py-2 bg-emerald-600 dark:bg-emerald-500 hover:bg-emerald-700 dark:hover:bg-emerald-600 text-white font-semibold text-xs rounded-xl transition-colors"
              >
                我已经复制了，完成
              </button>
            </div>
          </div>
        </div>
      )}

      {/* KEY DETAILS & SPECIFIC LOGS MODAL */}
      {selectedKey && (
        <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-gray-900/60 dark:bg-gray-950/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-250 dark:border-gray-700 shadow-xl w-full max-w-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                <Info className="w-5 h-5 text-blue-500" />
                密钥详情: {selectedKey.name}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedKey(null)}
                className="text-gray-450 hover:text-gray-600 dark:hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Key metadata grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-gray-50 dark:bg-gray-850/40 rounded-2xl border border-gray-100 dark:border-gray-700/60">
                <div>
                  <span className="text-[10px] text-gray-400 dark:text-gray-500 block">ID 标志</span>
                  <span className="text-xs font-semibold text-gray-850 dark:text-gray-200">{selectedKey.id}</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 dark:text-gray-500 block">所属环境</span>
                  <span className={`text-xs font-semibold uppercase ${selectedKey.environment === 'live' ? 'text-blue-600 dark:text-blue-400' : 'text-amber-600 dark:text-amber-400'}`}>
                    {selectedKey.environment} Mode
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 dark:text-gray-500 block">创建日期</span>
                  <span className="text-xs font-semibold text-gray-850 dark:text-gray-200">
                    {new Date(selectedKey.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 dark:text-gray-500 block">到期时间</span>
                  <span className="text-xs font-semibold text-gray-850 dark:text-gray-200">
                    {selectedKey.expiresAt ? new Date(selectedKey.expiresAt).toLocaleDateString() : '永久有效'}
                  </span>
                </div>
              </div>

              {/* Specific log segment */}
              <div>
                <h4 className="text-xs font-bold text-gray-900 dark:text-white mb-3">此密钥的调用记录 ({keyLogs.length})</h4>
                
                {keyLogs.length === 0 ? (
                  <div className="py-8 text-center text-gray-400 dark:text-gray-500 border border-dashed border-gray-200 dark:border-gray-700 rounded-2xl text-xs">
                    该密钥尚未产生任何调用日志。
                  </div>
                ) : (
                  <div className="overflow-x-auto max-h-60 overflow-y-auto border border-gray-100 dark:border-gray-700 rounded-2xl">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50 dark:bg-gray-800/80 border-b border-gray-100 dark:border-gray-700 text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase">
                          <th className="py-2 px-4">请求时间</th>
                          <th className="py-2 px-4">方法</th>
                          <th className="py-2 px-4">端点</th>
                          <th className="py-2 px-4">状态</th>
                          <th className="py-2 px-4 text-right">耗时</th>
                          <th className="py-2 pl-4">IP</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50 dark:divide-gray-700/30 text-xs">
                        {keyLogs.map(log => (
                          <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-gray-850/40">
                            <td className="py-2 px-4 text-gray-500 dark:text-gray-400">
                              {new Date(log.timestamp).toLocaleString()}
                            </td>
                            <td className="py-2 px-4 font-mono font-semibold">
                              <span className={`px-1.5 py-0.5 rounded text-[9px] border ${getMethodColor(log.method)}`}>
                                {log.method}
                              </span>
                            </td>
                            <td className="py-2 px-4 font-mono text-gray-650 dark:text-gray-400 truncate max-w-[150px]" title={log.endpoint}>
                              {log.endpoint}
                            </td>
                            <td className="py-2 px-4">
                              <span className={getStatusCodeColor(log.status)}>
                                {log.status}
                              </span>
                            </td>
                            <td className="py-2 px-4 text-right font-mono text-gray-500 dark:text-gray-400">
                              {log.latency}ms
                            </td>
                            <td className="py-2 pl-4 font-mono text-gray-500">
                              {log.ip}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/80 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between gap-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => { handleToggleStatus(selectedKey); }}
                  className={`px-3 py-1.5 border rounded-xl text-xs font-semibold transition-all ${
                    selectedKey.status === 'active'
                      ? 'border-amber-200 text-amber-600 dark:border-amber-800/60 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/20'
                      : 'border-emerald-200 text-emerald-600 dark:border-emerald-800/60 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/20'
                  }`}
                >
                  {selectedKey.status === 'active' ? '禁用此密钥' : '启用此密钥'}
                </button>
                <button
                  type="button"
                  onClick={() => { handleDelete(selectedKey.id); }}
                  className="px-3 py-1.5 border border-rose-200 text-rose-600 dark:border-rose-800/60 dark:text-rose-450 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl text-xs font-semibold transition-all"
                >
                  彻底删除
                </button>
              </div>
              <button
                type="button"
                onClick={() => setSelectedKey(null)}
                className="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-semibold text-xs rounded-xl transition-colors"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      </>
      )}

    </Layout>
  );
}
