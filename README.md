# 🧠 Riddle Hub Intel 2 谜题智库平台

> 基于 React 18 + TypeScript + Vite + Express 构建的高性能谜题探索平台与 RESTful API 服务，收录超 **515,000+** 道精选脑筋急转弯，划分为 **1,060+** 册主题题库。

---

## ✨ 核心特性

- 📚 **515,000+ 巨量题库**：分 1,060+ 册管理，覆盖 `<200`、`600`、`1000`、`2000`、`5000`、`700` 等多种题量系列。
- 🔍 **毫秒级全文搜索与过滤**：支持题目、答案及分类的智能模糊搜索与多条件筛选。
- 🎯 **主动回忆与挑战模式**：支持随机答题挑战，答题即时揭晓答案与进度评估。
- 🎨 **自定义主题色彩系统**：
  - 内置 13 种精美暗色调配色方案（暗夜紫、深海蓝、翡翠绿、玫瑰、落日、午夜黑、石墨灰、樱花粉、熔岩、薄荷青、琥珀金、午夜蓝、葡萄紫）。
  - 支持在设置页面 (`/#/settings`) 进行 **自定义色彩微调**（调色盘 + Hex 输入），覆盖 8 个核心 CSS 色彩变量，并提供 1 键预设。
- 📈 **学习进度与成就勋章**：基于 LocalStorage 本地存储，支持完成统计、收藏夹及成就勋章解锁。
- 🏛️ **全景架构总结页面**：可在应用内直观查看整体架构 (`/#/construction-summary`)。
- 📦 **题库数据浏览器**：提供 MongoDB 风格的独立 JSON 题库浏览器 (`public/pack-browser.html`)。
- 🔌 **RESTful API 服务**：内置 API Key 鉴权、水库采样随机抽取、分页与多维度排序的 Express 后端 API (`/api/v1`)。

---

## 🚀 快速上手

### 环境要求

- **Node.js**: v18.0.0 或更高版本
- **npm** / **yarn** / **pnpm**

### 安装与运行

1. **克隆项目仓库：**
   ```bash
   git clone https://github.com/QYC1899/riddle-hub-intel2.git
   cd riddle-hub-intel2
   ```

2. **安装依赖：**
   ```bash
   npm install
   ```

3. **启动前端开发服务器：**
   ```bash
   npm run dev
   ```
   启动后浏览器访问：`http://localhost:5173` 或 `http://localhost:5174`。

4. **启动后端 API 服务器（可选）：**
   ```bash
   npx tsx server/index.ts
   ```
   API 服务将在 `http://localhost:3000` 启动。

---

## 📦 项目构建与打包

生成生产环境优化静态资源：

```bash
npm run build
```

预览生产构建结果：

```bash
npm run preview
```

---

## 🛠 技术栈

| 模块 | 技术方案 |
|---|---|
| **前端框架** | React 18 + TypeScript |
| **构建工具** | Vite v5 |
| **样式与UI** | TailwindCSS + CSS Variables |
| **路由管理** | React Router DOM v6 |
| **图标库** | Lucide React |
| **后端 API** | Node.js + Express + TypeScript |
| **安全与中间件** | Helmet, CORS, Morgan |

---

## 🔌 API 接口一览

| 请求方式 | 接口路径 | 鉴权要求 | 描述 |
|---|---|---|---|
| `GET` | `/api/v1/riddles` | API Key | 分页获取谜题列表，支持分类筛选与多维排序 |
| `GET` | `/api/v1/search` | API Key | 模糊关键词搜索 `q` |
| `GET` | `/api/v1/riddles/random` | API Key | 基于水库采样算法高效获取随机谜题 |
| `GET` | `/api/v1/categories` | API Key | 获取分类统计列表 |
| `GET` | `/api/v1/stats` | API Key | 获取全站题库统计数据 |
| `GET` | `/api/public/random` | API Key | 公开随机抽取接口 |

详细 API 文档与交互测试调效面板可在应用内 `/#/api-docs` 查看。

---

## 📂 项目目录结构

```text
riddle-hub-intel2/
├── public/
│   ├── pack-browser.html     # 独立题库 JSON 浏览器 (MongoDB 风格)
│   ├── packs-metadata.json   # 题库元数据索引
│   └── packs/                # 1,060+ 册谜题 JSON 数据文件
├── server/
│   ├── index.ts              # Express 服务器入口
│   ├── middleware/           # API Key 鉴权中间件
│   ├── routes/               # API v1, 认证与公开路由
│   └── db/                   # 内存存储与数据处理
├── src/
│   ├── components/           # UI 布局、导航与仪表盘组件
│   ├── context/              # 主题、进度、搜索与统计 Context
│   ├── pages/                # 首页、设置页、架构总结页等页面
│   ├── data/                 # 题库加载器与数据逻辑
│   └── lib/                  # API 请求工具库
├── package.json
├── vite.config.ts
└── README.md
```

---

## 🏛️ 项目全景架构总结

如需深入了解项目的路由架构、状态管理、后端 API 与数据层设计，请直接访问内置架构总结页：

🔗 **访问链接：** [http://localhost:5174/#/construction-summary](http://localhost:5174/#/construction-summary)

---

## 📄 开源协议

本项目采用 [MIT License](LICENSE) 开源协议。

---

## 👨‍💻 作者信息

**Yu Chen Quek**
- **GitHub:** [@QYC1899](https://github.com/QYC1899)
