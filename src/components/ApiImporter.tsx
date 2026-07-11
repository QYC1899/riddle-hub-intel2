import { useState, useRef, useEffect } from 'react';
import {
  Upload, Globe, Key, Lock, Plus, Trash2, Play, Download,
  CheckCircle, AlertCircle, Loader2, ChevronDown, ChevronRight,
} from 'lucide-react';
import { FieldMapper } from './FieldMapper';
import {
  fetchFromApi,
  fetchAllPages,
  autoDetectMappings,
} from '../utils/apiConnector';
import type {
  ApiRequestConfig,
  ApiFetchResult,
  ApiImportResult,
  HttpMethod,
  AuthType,
  PaginationType,
} from '../types/apiImporter';

interface ApiImporterProps {
  onCancel?: () => void;
}

export function ApiImporter({ onCancel }: ApiImporterProps) {
  const [config, setConfig] = useState<ApiRequestConfig>({
    id: '',
    name: 'My API',
    url: '',
    method: 'GET',
    headers: [],
    queryParams: [],
    body: '',
    auth: { type: 'none' },
    pagination: {
      type: 'none',
      enabled: false,
      pageParam: 'page',
      limitParam: 'limit',
      offsetParam: 'offset',
      maxPages: 10,
      delayMs: 500,
    },
    fieldMappings: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const [savedProfiles, setSavedProfiles] = useState<ApiRequestConfig[]>([]);
  const [showProfileManager, setShowProfileManager] = useState(false);
  const [fetchResult, setFetchResult] = useState<ApiFetchResult | null>(null);
  const [importResult, setImportResult] = useState<ApiImportResult | null>(null);
  const [isFetching, setIsFetching] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [showJsonPreview, setShowJsonPreview] = useState(false);
  const [showFieldMapper, setShowFieldMapper] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Load saved profiles from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('api-profiles');
    if (saved) {
      try {
        setSavedProfiles(JSON.parse(saved));
      } catch {
        console.error('Failed to load API profiles');
      }
    }
  }, []);

  // Save profiles to localStorage
  const saveProfilesToStorage = (profiles: ApiRequestConfig[]) => {
    localStorage.setItem('api-profiles', JSON.stringify(profiles));
  };

  const saveProfile = () => {
    const newProfile: ApiRequestConfig = {
      ...config,
      id: `profile-${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const updatedProfiles = [...savedProfiles, newProfile];
    setSavedProfiles(updatedProfiles);
    saveProfilesToStorage(updatedProfiles);
    alert('配置保存成功！');
  };

  const loadProfile = (profile: ApiRequestConfig) => {
    setConfig({ ...profile, id: '', updatedAt: new Date() });
    setShowProfileManager(false);
  };

  const deleteProfile = (profileId: string) => {
    const updatedProfiles = savedProfiles.filter(p => p.id !== profileId);
    setSavedProfiles(updatedProfiles);
    saveProfilesToStorage(updatedProfiles);
  };

  const exportProfile = (profile: ApiRequestConfig) => {
    const blob = new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${profile.name.replace(/\s+/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const importProfile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const content = await file.text();
      const importedProfile = JSON.parse(content) as ApiRequestConfig;
      importedProfile.id = `imported-${Date.now()}`;
      importedProfile.createdAt = new Date();
      importedProfile.updatedAt = new Date();

      const updatedProfiles = [...savedProfiles, importedProfile];
      setSavedProfiles(updatedProfiles);
      saveProfilesToStorage(updatedProfiles);
      alert('配置导入成功！');
    } catch (error) {
      alert('导入配置失败');
    }

    if (e.target) {
      e.target.value = '';
    }
  };

  const handleFetch = async () => {
    if (!config.url) {
      alert('请输入 API 地址');
      return;
    }

    setIsFetching(true);
    abortControllerRef.current = new AbortController();

    try {
      const result = await fetchFromApi(config, 1, 10, abortControllerRef.current.signal);
      setFetchResult(result);

      // Auto-detect field mappings if we have data
      if (result.success && result.data) {
        const records = Array.isArray(result.data) ? result.data : 
                         result.data?.data || result.data?.items || result.data?.results || [];
        if (records.length > 0) {
          const detectedMappings = autoDetectMappings(records);
          if (detectedMappings.length > 0) {
            setConfig((prev: ApiRequestConfig) => ({ ...prev, fieldMappings: detectedMappings }));
            setShowFieldMapper(true);
          }
        }
      }
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setIsFetching(false);
      abortControllerRef.current = null;
    }
  };

  const handleImportAll = async () => {
    if (!config.url) {
      alert('Please enter an API URL');
      return;
    }

    setIsImporting(true);
    abortControllerRef.current = new AbortController();

    try {
      const result = await fetchAllPages(
        config,
        (progress) => {
          console.log('Import progress:', progress);
        },
        abortControllerRef.current.signal
      );
      setImportResult(result);
    } catch (error) {
      console.error('Import error:', error);
    } finally {
      setIsImporting(false);
      abortControllerRef.current = null;
    }
  };

  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setIsFetching(false);
    setIsImporting(false);
  };

  const addHeader = () => {
    setConfig((prev: ApiRequestConfig) => ({
      ...prev,
      headers: [...prev.headers, { key: '', value: '', enabled: true }],
    }));
  };

  const updateHeader = (index: number, updates: Partial<{ key: string; value: string; enabled: boolean }>) => {
    setConfig((prev: ApiRequestConfig) => ({
      ...prev,
      headers: prev.headers.map((h, i) => i === index ? { ...h, ...updates } : h),
    }));
  };

  const removeHeader = (index: number) => {
    setConfig((prev: ApiRequestConfig) => ({
      ...prev,
      headers: prev.headers.filter((_, i) => i !== index),
    }));
  };

  const addQueryParam = () => {
    setConfig((prev: ApiRequestConfig) => ({
      ...prev,
      queryParams: [...prev.queryParams, { key: '', value: '', enabled: true }],
    }));
  };

  const updateQueryParam = (index: number, updates: Partial<{ key: string; value: string; enabled: boolean }>) => {
    setConfig((prev: ApiRequestConfig) => ({
      ...prev,
      queryParams: prev.queryParams.map((q, i) => i === index ? { ...q, ...updates } : q),
    }));
  };

  const removeQueryParam = (index: number) => {
    setConfig((prev: ApiRequestConfig) => ({
      ...prev,
      queryParams: prev.queryParams.filter((_, i) => i !== index),
    }));
  };

  const getSampleData = (): any[] => {
    if (!fetchResult?.data) return [];
    const data = fetchResult.data;
    return Array.isArray(data) ? data : 
           data?.data || data?.items || data?.results || [];
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
            <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">API 导入器</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">从任何 REST API 获取题目</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowProfileManager(!showProfileManager)}
            className="px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            {showProfileManager ? '隐藏配置' : '管理配置'}
          </button>
          <button
            onClick={saveProfile}
            className="px-4 py-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 rounded-xl text-sm font-medium hover:bg-blue-100 transition-colors"
          >
            保存当前配置
          </button>
          {onCancel && (
            <button
              onClick={onCancel}
              className="px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              取消
            </button>
          )}
        </div>
      </div>

      {/* Profile Manager */}
      {showProfileManager && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">已保存的配置</h2>
            <div className="flex gap-2">
              <label className="inline-flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 rounded-xl text-sm font-medium hover:bg-blue-100 cursor-pointer transition-colors">
                <Upload className="w-4 h-4" />
                导入配置
                <input type="file" accept=".json" onChange={importProfile} className="hidden" />
              </label>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedProfiles.map((profile) => (
              <div
                key={profile.id}
                className="p-4 rounded-xl border border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-medium text-gray-900 dark:text-white">{profile.name}</h3>
                  <div className="flex gap-1">
                    <button
                      onClick={() => exportProfile(profile)}
                      className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                      title="导出"
                    >
                      <Download className="w-4 h-4 text-gray-500" />
                    </button>
                    <button
                      onClick={() => deleteProfile(profile.id)}
                      className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{profile.method} {profile.url}</p>
                <button
                  onClick={() => loadProfile(profile)}
                  className="w-full px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors"
                >
                  加载配置
                </button>
              </div>
            ))}
            {savedProfiles.length === 0 && (
              <div className="col-span-full p-8 text-center border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl">
                <p className="text-sm text-gray-500 dark:text-gray-400">没有已保存的配置</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">保存当前配置以创建新配置</p>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: API Configuration */}
        <div className="space-y-6">
          {/* Basic Settings */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center gap-3 mb-4">
              <Globe className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">API 配置</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">API 地址</label>
                <input
                  type="url"
                  value={config.url}
                  onChange={(e) => setConfig((prev: ApiRequestConfig) => ({ ...prev, url: e.target.value }))}
                  placeholder="https://api.example.com/questions"
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">HTTP 方法</label>
                <select
                  value={config.method}
                  onChange={(e) => setConfig((prev: ApiRequestConfig) => ({ ...prev, method: e.target.value as HttpMethod }))}
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white"
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="PATCH">PATCH</option>
                  <option value="DELETE">DELETE</option>
                </select>
              </div>

              {['POST', 'PUT', 'PATCH'].includes(config.method) && (
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">请求体 (JSON)</label>
                  <textarea
                    value={config.body}
                    onChange={(e) => setConfig((prev: ApiRequestConfig) => ({ ...prev, body: e.target.value }))}
                    placeholder='{"key": "value"}'
                    rows={4}
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white font-mono resize-none"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Authentication */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center gap-3 mb-4">
              <Lock className="w-5 h-5 text-purple-600" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">身份验证</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">验证类型</label>
                <select
                  value={config.auth.type}
                  onChange={(e) => setConfig((prev: ApiRequestConfig) => ({ ...prev, auth: { type: e.target.value as AuthType } }))}
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white"
                >
                  <option value="none">无</option>
                  <option value="apiKey">API Key</option>
                  <option value="bearer">Bearer Token</option>
                  <option value="basic">Basic Auth</option>
                </select>
              </div>

              {config.auth.type === 'apiKey' && (
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">请求头名称</label>
                    <input
                      type="text"
                      value={config.auth.apiKey?.header || 'X-API-Key'}
                      onChange={(e) => setConfig((prev: ApiRequestConfig) => ({
                        ...prev,
                        auth: { type: 'apiKey', apiKey: { ...prev.auth.apiKey!, header: e.target.value, value: prev.auth.apiKey?.value || '' } }
                      }))}
                      placeholder="X-API-Key"
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">API Key 值</label>
                    <input
                      type="password"
                      value={config.auth.apiKey?.value || ''}
                      onChange={(e) => setConfig((prev: ApiRequestConfig) => ({
                        ...prev,
                        auth: { type: 'apiKey', apiKey: { ...prev.auth.apiKey!, header: prev.auth.apiKey?.header || 'X-API-Key', value: e.target.value } }
                      }))}
                      placeholder="your-api-key"
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white"
                    />
                  </div>
                </div>
              )}

              {config.auth.type === 'bearer' && (
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">Bearer Token</label>
                  <input
                    type="password"
                    value={config.auth.bearer?.token || ''}
                    onChange={(e) => setConfig((prev: ApiRequestConfig) => ({
                      ...prev,
                      auth: { type: 'bearer', bearer: { token: e.target.value } }
                    }))}
                    placeholder="your-bearer-token"
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white"
                  />
                </div>
              )}

              {config.auth.type === 'basic' && (
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">用户名</label>
                    <input
                      type="text"
                      value={config.auth.basic?.username || ''}
                      onChange={(e) => setConfig(prev => ({
                        ...prev,
                        auth: { type: 'basic', basic: { ...prev.auth.basic!, username: e.target.value, password: prev.auth.basic?.password || '' } }
                      }))}
                      placeholder="username"
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">密码</label>
                    <input
                      type="password"
                      value={config.auth.basic?.password || ''}
                      onChange={(e) => setConfig(prev => ({
                        ...prev,
                        auth: { type: 'basic', basic: { ...prev.auth.basic!, username: prev.auth.basic?.username || '', password: e.target.value } }
                      }))}
                      placeholder="password"
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Headers */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Key className="w-5 h-5 text-amber-600" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">请求头</h2>
              </div>
              <button
                type="button"
                onClick={addHeader}
                className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 rounded-lg text-sm font-medium hover:bg-amber-100 transition-colors"
              >
                <Plus className="w-4 h-4" />
                添加请求头
              </button>
            </div>

            <div className="space-y-3">
              {config.headers.map((header, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={header.key}
                    onChange={(e) => updateHeader(index as number, { key: e.target.value })}
                    placeholder="请求头名称"
                    className="flex-1 px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={header.value}
                    onChange={(e) => updateHeader(index as number, { value: e.target.value })}
                    placeholder="值"
                    className="flex-1 px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => removeHeader(index as number)}
                    className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {config.headers.length === 0 && (
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">无自定义请求头</p>
              )}
            </div>
          </div>

          {/* Query Parameters */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">查询参数</h2>
              <button
                type="button"
                onClick={addQueryParam}
                className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors"
              >
                <Plus className="w-4 h-4" />
                添加参数
              </button>
            </div>

            <div className="space-y-3">
              {config.queryParams.map((param, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={param.key}
                    onChange={(e) => updateQueryParam(index as number, { key: e.target.value })}
                    placeholder="参数名称"
                    className="flex-1 px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={param.value}
                    onChange={(e) => updateQueryParam(index as number, { value: e.target.value })}
                    placeholder="值"
                    className="flex-1 px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => removeQueryParam(index as number)}
                    className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {config.queryParams.length === 0 && (
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">无查询参数</p>
              )}
            </div>
          </div>

          {/* Pagination */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center gap-3 mb-4">
              <ChevronRight className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">分页</h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="pagination-enabled"
                  checked={config.pagination.enabled}
                  onChange={(e) => setConfig((prev: ApiRequestConfig) => ({
                    ...prev,
                    pagination: { ...prev.pagination, enabled: e.target.checked }
                  }))}
                  className="w-4 h-4"
                />
                <label htmlFor="pagination-enabled" className="text-sm text-gray-700 dark:text-gray-300">启用分页</label>
              </div>

              {config.pagination.enabled && (
                <>
                  <div>
                    <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">分页类型</label>
                    <select
                      value={config.pagination.type}
                      onChange={(e) => setConfig(prev => ({
                        ...prev,
                        pagination: { ...prev.pagination, type: e.target.value as PaginationType }
                      }))}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white"
                    >
                      <option value="none">无</option>
                      <option value="page">页码</option>
                      <option value="limitOffset">Limit/Offset</option>
                      <option value="cursor">Cursor</option>
                      <option value="nextToken">Next Token</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">最大页数</label>
                      <input
                        type="number"
                        value={config.pagination.maxPages || 10}
                        onChange={(e) => setConfig((prev: ApiRequestConfig) => ({
                          ...prev,
                          pagination: { ...prev.pagination, maxPages: parseInt(e.target.value) || 10 }
                        }))}
                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">延迟 (毫秒)</label>
                      <input
                        type="number"
                        value={config.pagination.delayMs || 500}
                        onChange={(e) => setConfig((prev: ApiRequestConfig) => ({
                          ...prev,
                          pagination: { ...prev.pagination, delayMs: parseInt(e.target.value) || 500 }
                        }))}
                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Preview & Import */}
        <div className="space-y-6">
          {/* Fetch Button */}
          <button
            onClick={handleFetch}
            disabled={isFetching || !config.url}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
          >
            {isFetching ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                加载中...
              </>
            ) : (
              <>
                <Play className="w-5 h-5" />
                测试连接
              </>
            )}
          </button>

          {/* Fetch Result */}
          {fetchResult && (
            <div className={`bg-white dark:bg-gray-800 rounded-2xl border p-6 ${
              fetchResult.success ? 'border-green-200 dark:border-green-800' : 'border-red-200 dark:border-red-800'
            }`}>
              <div className="flex items-center gap-3 mb-4">
                {fetchResult.success ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-600" />
                )}
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">响应</h2>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                  <p className="text-xs text-gray-500 dark:text-gray-400">状态</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{fetchResult.status}</p>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                  <p className="text-xs text-gray-500 dark:text-gray-400">时间</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{fetchResult.responseTime}ms</p>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                  <p className="text-xs text-gray-500 dark:text-gray-400">记录数</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{fetchResult.totalRecords}</p>
                </div>
              </div>

              <button
                onClick={() => setShowJsonPreview(!showJsonPreview)}
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline mb-2"
              >
                {showJsonPreview ? '隐藏' : '显示'} JSON 响应
              </button>

              {showJsonPreview && (
                <pre className="bg-gray-900 text-gray-100 p-4 rounded-xl overflow-x-auto text-xs max-h-64 overflow-y-auto">
                  {JSON.stringify(fetchResult.data, null, 2)}
                </pre>
              )}
            </div>
          )}

          {/* Field Mapper */}
          {fetchResult?.success && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <button
                onClick={() => setShowFieldMapper(!showFieldMapper)}
                className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white mb-4"
              >
                {showFieldMapper ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                字段映射
              </button>

              {showFieldMapper && (
                <FieldMapper
                  sampleData={getSampleData()}
                  mappings={config.fieldMappings}
                  onChange={(mappings) => setConfig((prev: ApiRequestConfig) => ({ ...prev, fieldMappings: mappings }))}
                />
              )}
            </div>
          )}

          {/* Import All Button */}
          {fetchResult?.success && config.fieldMappings.length > 0 && (
            <button
              onClick={handleImportAll}
              disabled={isImporting}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
            >
              {isImporting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  导入中...
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  导入所有页
                </>
              )}
            </button>
          )}

          {/* Import Result */}
          {importResult && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">导入完成</h2>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">{importResult.totalImported}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">已导入</p>
                </div>
                <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-xl">
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">{importResult.totalFailed}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">失败</p>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{Math.round(importResult.duration / 1000)}秒</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">耗时</p>
                </div>
              </div>

              {/* Data Preview Table */}
              {importResult.records.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">数据预览</h4>
                  <div className="overflow-x-auto max-h-64 overflow-y-auto">
                    <table className="w-full text-sm">
                      <thead className="sticky top-0 bg-gray-50 dark:bg-gray-700">
                        <tr>
                          <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">状态</th>
                          {config.fieldMappings.slice(0, 5).map((mapping) => (
                            <th key={mapping.targetField} className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">
                              {mapping.targetField}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                        {importResult.records.slice(0, 20).map((record, index) => (
                          <tr
                            key={index}
                            className={record.isValid ? 'bg-white dark:bg-gray-800' : 'bg-red-50 dark:bg-red-900/10'}
                          >
                            <td className="px-3 py-2">
                              {record.isValid ? (
                                <CheckCircle className="w-4 h-4 text-green-500" />
                              ) : (
                                <AlertCircle className="w-4 h-4 text-red-500" />
                              )}
                            </td>
                            {config.fieldMappings.slice(0, 5).map((mapping) => (
                              <td key={mapping.targetField} className="px-3 py-2 text-gray-900 dark:text-white max-w-xs truncate">
                                {record.mappedData[mapping.targetField] || '-'}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {importResult.records.length > 20 && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                        显示 {importResult.records.length} 条中的前 20 条
                      </p>
                    )}
                  </div>
                </div>
              )}

              {importResult.errors.length > 0 && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-xl mb-3 mt-4">
                  <p className="text-sm font-medium text-red-700 dark:text-red-300 mb-1">错误</p>
                  {importResult.errors.slice(0, 3).map((error: string, i: number) => (
                    <p key={i} className="text-xs text-red-600 dark:text-red-400">{error}</p>
                  ))}
                </div>
              )}

              {importResult.duplicates.ids.length > 0 && (
                <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl mt-4">
                  <p className="text-sm font-medium text-amber-700 dark:text-amber-300 mb-1">重复</p>
                  <p className="text-xs text-amber-600 dark:text-amber-400">{importResult.duplicates.ids.length} 个重复 ID</p>
                  <p className="text-xs text-amber-600 dark:text-amber-400">{importResult.duplicates.questions.length} 个重复题目</p>
                </div>
              )}
            </div>
          )}

          {/* Cancel Button */}
          {(isFetching || isImporting) && (
            <button
              onClick={handleCancel}
              className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-colors"
            >
              取消
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
