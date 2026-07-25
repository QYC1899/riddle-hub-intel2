import { Layout } from '../components/Layout';
import { ShieldCheck, ChevronRight } from 'lucide-react';

const sections = [
  {
    title: '一、我们收集哪些数据',
    content: [
      '账户信息：当您注册时，我们收集您提供的用户名、电子邮件地址及密码（加密存储）。',
      '使用数据：包括您访问的页面、答题记录、收藏列表及进度数据，存储于浏览器本地（localStorage）。',
      '日志数据：服务器自动记录您的 IP 地址、浏览器类型、访问时间和引荐来源，用于故障排查与安全分析。',
      '可选数据：若您使用 API 功能，我们将记录您的 API Key 使用情况（请求次数、时间戳）。',
      '我们不收集您的真实姓名、手机号、支付信息或位置数据。',
    ],
  },
  {
    title: '二、数据的使用目的',
    content: [
      '提供并改善平台功能，包括个性化题目推荐、进度追踪与成就系统。',
      '发送重要的服务通知（如密码重置）；我们不发送营销邮件，除非您明确选择订阅。',
      '分析整体使用趋势以优化产品体验（使用聚合匿名数据，不涉及个人识别）。',
      '检测并防范恶意行为、保障平台安全。',
    ],
  },
  {
    title: '三、数据存储与安全',
    content: [
      '当前版本主要使用浏览器 localStorage 存储用户数据，数据保留在您的设备上，不上传至外部服务器。',
      '若启用 Supabase 云服务，数据将存储于加密数据库，传输采用 TLS/HTTPS 加密。',
      '密码采用行业标准哈希算法（bcrypt）存储，我们无法还原您的原始密码。',
      '我们定期进行安全审查，但无法对绝对安全作出保证，请勿使用与其他重要账户相同的密码。',
    ],
  },
  {
    title: '四、Cookie 与本地存储',
    content: [
      '本平台使用 localStorage 而非传统 Cookie 存储用户偏好（如主题、语言）和登录状态。',
      '您可随时通过浏览器设置清除本地存储数据，但这将导致您的偏好设置和进度数据丢失。',
      '我们不使用任何第三方广告追踪 Cookie。',
    ],
  },
  {
    title: '五、数据共享',
    content: [
      '我们不会出售、出租或以任何商业目的向第三方共享您的个人数据。',
      '以下情况除外：（1）遵守法律法规或司法机关的合法要求；（2）保护平台、用户或公众安全的必要措施；（3）在您明确同意的前提下。',
      '本平台集成 Supabase（数据库服务），其隐私政策请参阅 supabase.com/privacy。',
    ],
  },
  {
    title: '六、您的权利',
    content: [
      '查阅权：您可随时查看您的账户信息及存储的个人数据。',
      '更正权：您可在"个人资料"页面更新您的信息。',
      '删除权：您可申请注销账户，我们将在 30 天内删除您的个人数据（法律要求保留的除外）。',
      '数据可携带权：如需导出您的数据，请联系我们，我们将以通用格式（JSON/CSV）提供。',
      '撤回同意：您可随时撤回对数据处理的同意，但撤回前的处理行为依然合法。',
    ],
  },
  {
    title: '七、儿童隐私',
    content: [
      '本平台不专门面向 13 岁以下儿童收集个人信息。',
      '如发现我们意外收集了儿童个人信息，请立即联系我们，我们将及时删除相关数据。',
      '建议家长陪同未成年子女使用本平台，并对其网络活动进行适当监督。',
    ],
  },
  {
    title: '八、隐私政策变更',
    content: [
      '本政策可能随产品迭代而更新，重大变更将在平台内显著提示。',
      '最新版本始终可在本页面获取，请定期查阅。',
      '继续使用本平台即视为接受更新后的隐私政策。',
    ],
  },
  {
    title: '九、联系我们',
    content: [
      '如对本隐私政策有任何疑问、建议或数据主体权利申请，请通过 construction-summary 页面提供的联系方式与我们沟通。',
      '我们将在收到您的请求后 7 个工作日内予以回复。',
    ],
  },
];

export function PrivacyPage() {
  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400 dark:text-gray-500">
              <a href="/#/" className="hover:text-blue-500 transition-colors">首页</a>
              <ChevronRight className="w-3.5 h-3.5" />
              <span>隐私政策</span>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">隐私政策</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            最后更新时间：2026 年 7 月 25 日 &nbsp;·&nbsp; 本政策描述我们如何收集、使用和保护您的个人信息。
          </p>
        </div>

        {/* Highlight Box */}
        <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-sm text-green-700 dark:text-green-300">
          <strong>核心承诺：</strong>我们尊重您的隐私。本平台当前主要将数据存储于您的本地设备，不向任何第三方出售您的个人信息，也不投放广告。
        </div>

        {/* Sections */}
        <div className="space-y-6">
          {sections.map((section) => (
            <div
              key={section.title}
              className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
            >
              <div className="px-5 py-3 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                <h2 className="font-semibold text-gray-900 dark:text-white text-sm">{section.title}</h2>
              </div>
              <ul className="px-5 py-4 space-y-2.5">
                {section.content.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-green-400 dark:bg-green-500 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-500 dark:text-gray-400">
          <span>© 2026 谜题大全 · 保留所有权利</span>
          <div className="flex items-center gap-4">
            <a href="/#/terms" className="hover:text-blue-500 transition-colors">使用条款</a>
            <a href="/#/" className="hover:text-blue-500 transition-colors">返回首页</a>
          </div>
        </div>
      </div>
    </Layout>
  );
}
