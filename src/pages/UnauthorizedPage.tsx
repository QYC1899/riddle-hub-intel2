import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { Layout } from '../components/Layout';

export function UnauthorizedPage() {
  const navigate = useNavigate();

  return (
    <Layout>
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
        <div className="relative mb-6">
          <div className="absolute inset-0 bg-red-100 dark:bg-red-900/30 rounded-full blur-xl opacity-50 scale-150 animate-pulse" />
          <div className="relative p-6 bg-red-50 dark:bg-red-900/20 text-red-500 dark:text-red-400 rounded-2xl border border-red-100 dark:border-red-800/50 shadow-inner">
            <ShieldAlert className="w-16 h-16" />
          </div>
        </div>

        <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight mb-3">
          访问受限 (403)
        </h1>
        <p className="max-w-md text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
          抱歉，您没有权限访问此页面。该资源仅对特定管理角色开放。如果您认为这是个错误，请联系系统管理员或尝试使用不同的账户登录。
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto px-6 py-3 border border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-400 text-gray-700 dark:text-gray-300 rounded-xl transition-all duration-200 font-medium flex items-center justify-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <ArrowLeft className="w-4 h-4" />
            返回上一页
          </button>
          
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all duration-200 font-medium flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/35 hover:-translate-y-0.5 active:translate-y-0"
          >
            <Home className="w-4 h-4" />
            返回首页
          </button>
        </div>
      </div>
    </Layout>
  );
}
