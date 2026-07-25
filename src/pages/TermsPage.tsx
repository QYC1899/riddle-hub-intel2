import { Layout } from '../components/Layout';
import { ScrollText, ChevronRight } from 'lucide-react';

const sections = [
  {
    title: '一、服务说明',
    content: [
      '谜题大全（以下简称"本平台"）是一个脑筋急转弯题目查询与学习平台，面向所有年龄段用户提供免费的娱乐与益智内容。',
      '本平台数据来源于公开渠道（51费宝网 51feibao.com），经整理后以结构化形式呈现，仅供学习、娱乐及非商业用途。',
      '注册用户可享有收藏、答题挑战、进度追踪等额外功能；未注册用户亦可浏览全部公开题目。',
    ],
  },
  {
    title: '二、用户行为准则',
    content: [
      '用户须年满 8 周岁或在家长/监护人陪同下使用本平台。',
      '禁止使用自动脚本、爬虫或其他技术手段对本平台进行大规模数据抓取，以免影响其他用户正常使用。',
      '用户不得发布任何违法、侵权、色情、暴力或具有误导性的内容。',
      '用户不得冒充他人身份或伪造账户信息。',
      '用户须妥善保管账户密码，因账户被盗造成的损失由用户自行承担。',
    ],
  },
  {
    title: '三、知识产权',
    content: [
      '本平台的设计、代码、徽标及文案受著作权法保护，未经授权不得复制、传播或用于商业目的。',
      '题目内容由 51费宝网 授权或依据相关法律合理使用。如您是原始内容权利人并认为本平台存在侵权行为，请通过"关于我们"页面联系我们，我们将在核实后及时处理。',
      '用户在本平台发布的内容（如评论）视为授予本平台在全球范围内免费使用的非独占许可。',
    ],
  },
  {
    title: '四、免责声明',
    content: [
      '本平台题目答案仅供参考，部分脑筋急转弯答案具有主观性，本平台不对答案的唯一性或准确性作任何保证。',
      '本平台以"现状"提供服务，不对服务的连续性、无错误性或适用于特定目的作任何明示或暗示的保证。',
      '因网络故障、服务器维护或不可抗力事件导致服务中断，本平台不承担因此产生的任何损失。',
      '本平台可能包含指向第三方网站的链接，本平台对第三方内容不负任何责任。',
    ],
  },
  {
    title: '五、账户终止',
    content: [
      '若用户违反本使用条款，本平台有权在不提前通知的情况下暂停或永久注销其账户。',
      '用户可随时联系我们申请注销账户，注销后相关数据将在 30 天内从服务器中删除（法律要求保留的除外）。',
    ],
  },
  {
    title: '六、条款变更',
    content: [
      '本平台保留随时修改本使用条款的权利。条款变更后，我们将在平台显著位置公告，并更新本页面底部的"最后更新时间"。',
      '继续使用本平台即视为接受修改后的条款。',
    ],
  },
  {
    title: '七、适用法律与争议解决',
    content: [
      '本条款适用中华人民共和国相关法律法规。',
      '若因本条款产生争议，双方应首先协商解决；协商不成的，提交本平台注册地有管辖权的人民法院诉讼解决。',
    ],
  },
];

export function TermsPage() {
  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <ScrollText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400 dark:text-gray-500">
              <a href="/#/" className="hover:text-blue-500 transition-colors">首页</a>
              <ChevronRight className="w-3.5 h-3.5" />
              <span>使用条款</span>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">使用条款</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            最后更新时间：2026 年 7 月 25 日 &nbsp;·&nbsp; 请仔细阅读以下条款，使用本平台即表示您同意受本条款约束。
          </p>
        </div>

        {/* Highlight Box */}
        <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl text-sm text-blue-700 dark:text-blue-300">
          <strong>摘要：</strong>本平台提供免费的脑筋急转弯内容，用户须文明使用、尊重版权，不得从事任何违法或损害他人利益的行为。如有疑问请联系我们。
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
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-400 dark:bg-blue-500 flex-shrink-0" />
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
            <a href="/#/privacy" className="hover:text-blue-500 transition-colors">隐私政策</a>
            <a href="/#/" className="hover:text-blue-500 transition-colors">返回首页</a>
          </div>
        </div>
      </div>
    </Layout>
  );
}
