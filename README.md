# 代码行舟（tech-blog-web）

<p align="center">
  <strong>基于 Vue 3 + Vite 的个人技术博客前端</strong>
</p>

<p align="center">
  <img alt="Vue" src="https://img.shields.io/badge/Vue-3.5-42b883?logo=vue.js&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-7.3-646CFF?logo=vite&logoColor=white" />
  <img alt="Element Plus" src="https://img.shields.io/badge/Element%20Plus-2.13-409EFF?logo=elementplus&logoColor=white" />
  <img alt="Pinia" src="https://img.shields.io/badge/Pinia-3-FFD859?logo=pinia&logoColor=black" />
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-%5E20.19%20%7C%20%3E%3D22.12-339933?logo=nodedotjs&logoColor=white" />
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-yellow.svg" /></a>
</p>

代码行舟（仓库名 `tech-blog-web`）是一个个人技术博客前端项目，围绕技术文章的创作、浏览与互动展开，提供 Markdown 写作、文章管理、评论留言、点赞收藏、第三方登录等完整流程。

本仓库**仅包含前端代码**，需要配合后端 API 服务运行。所有接口统一使用 `/api` 前缀，开发环境默认代理到 `http://localhost:8080`。

## ✨ 功能特性

### 内容创作

- 基于 `md-editor-v3` 的 Markdown 编辑器，支持代码块、表格、任务列表、Mermaid、KaTeX、目录、图片上传与实时预览。
- 草稿保存与文章发布；已发布文章可生成副本后进入编辑流程。
- 草稿箱集中管理未发布文章，支持继续编辑与删除。

### 浏览与互动

- 文章列表支持标题搜索和标签多选筛选。
- 文章详情页渲染 Markdown 内容，支持点赞、收藏。
- 两级评论：发表评论、回复、编辑自己的评论、删除评论。
- 留言板支持发布留言，管理员可删除留言。
- 个人主页聚合展示当前用户点赞过、评论过、收藏过的文章。

### 账号与权限

- 支持 QQ、Gitee、GitHub 第三方登录。
- 支持管理员账号密码登录。
- 登录过期时自动刷新访问令牌，并将等待中的请求加入队列后重试。
- 管理员可维护标签、编辑/删除文章、管理草稿、删除评论与留言、修改密码。

### 体验与安全

- 响应式布局，适配桌面端与移动端。
- 全局消息提示、加载骨架屏与 404 兜底页面。
- 关闭 Markdown 原始 HTML 解析，并使用 DOMPurify 对渲染结果做白名单清洗。
- 请求前通过 WebGL 2.0 完成 Proof-of-Work 挑战，并校验鼠标操作的可信状态。

## 🧱 技术栈

| 类别 | 技术 | 说明 |
| --- | --- | --- |
| 核心框架 | Vue 3.5 | Composition API、`<script setup>` |
| 构建工具 | Vite 7 | 开发服务器与生产构建 |
| 路由 | Vue Router 4 | HTML5 History 模式、管理员页面守卫 |
| 状态管理 | Pinia 3 | 用户信息、登录弹窗、鼠标可信状态 |
| UI 组件 | Element Plus 2.13、@element-plus/icons-vue | 组件库、全局消息与图标 |
| Markdown | md-editor-v3 6.4、markdown-it | 编辑、预览与内容渲染 |
| 网络请求 | axios、qs | 请求封装、拦截器与参数序列化 |
| 内容安全 | DOMPurify | Markdown 渲染结果 XSS 清洗 |
| 请求校验 | WebGL 2.0 | 浏览器端 Proof-of-Work 计算 |
| 开发规范 | Prettier 3.8 | 代码格式化（无分号、单引号、100 列） |
| 调试工具 | vite-plugin-vue-devtools | Vue DevTools 集成 |

## 📁 项目结构

```text
tech-blog-web/
├── public/
│   └── favicon.ico
├── src/
│   ├── api/                    # 接口封装
│   │   ├── blog.js             # 文章、评论、点赞收藏、文件上传
│   │   ├── login.js            # 登录、刷新令牌、退出、修改密码
│   │   ├── message.js          # 留言板
│   │   ├── security.js         # PoW 挑战
│   │   └── tag.js              # 标签管理
│   ├── router/
│   │   └── index.js            # 路由配置与访问守卫
│   ├── stores/                 # Pinia 状态
│   │   ├── user.js             # 用户信息、点赞与收藏列表
│   │   ├── login.js            # 登录弹窗状态
│   │   └── mouseStore.js       # 鼠标可信校验
│   ├── utils/
│   │   ├── request.js          # axios 实例、请求/响应拦截、令牌刷新
│   │   ├── security.js         # WebGL PoW 求解
│   │   ├── sanitize.js         # DOMPurify HTML 清洗
│   │   ├── message.js          # 全局消息提示
│   │   └── constants.js        # 公共常量
│   ├── views/                  # 页面
│   │   ├── home/               # 首页
│   │   ├── blog/               # 文章列表与标签管理
│   │   ├── blog-detail/        # 文章详情与评论
│   │   ├── blog-edit/          # 文章编辑器
│   │   ├── blog-drafts/        # 草稿箱
│   │   ├── message-board/      # 留言板
│   │   ├── profile/            # 个人主页
│   │   ├── login/              # 第三方登录弹窗
│   │   ├── login-admin/        # 管理员登录
│   │   ├── login-wait/         # 第三方登录回调
│   │   ├── layout/             # 顶部导航与整体布局
│   │   └── not-found/          # 404 页面
│   ├── App.vue
│   └── main.js                 # 应用入口与全局初始化
├── index.html
├── jsconfig.json               # @ 路径别名
├── vite.config.js              # Vite 配置与接口代理
├── package.json
└── package-lock.json
```

## 🚀 快速开始

### 环境要求

- Node.js `^20.19.0` 或 `>=22.12.0`
- npm（仓库使用 `package-lock.json` 锁定依赖）
- 支持 WebGL 2.0 的现代浏览器
- 可用的后端 API 服务，默认运行在 `http://localhost:8080`

### 本地运行

1. 克隆仓库并安装依赖：

   ```bash
   git clone https://gitee.com/zhous-proud-phoenix/tech-blog-web.git
   cd tech-blog-web
   npm install
   ```

2. 启动后端服务，并确认其监听 `http://localhost:8080`。
   如果后端地址不同，修改 `vite.config.js` 中 `server.proxy['/api'].target`。

3. 启动开发服务器：

   ```bash
   npm run dev
   ```

4. 打开 <http://localhost:5174>。

开发服务器监听 `0.0.0.0`，允许局域网访问；默认端口为 `5174`，端口被占用时 Vite 会自动切换。

### 第三方登录

QQ、Gitee、GitHub 登录需要后端配置对应的 OAuth 应用。登录完成后，前端会在 `/login/wait` 路由根据 `state` 和 `code` 调用对应的后端登录接口，并恢复登录前的访问地址。

### 可用脚本

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动 Vite 开发服务器 |
| `npm run build` | 构建生产版本，输出到 `dist/` |
| `npm run preview` | 本地预览生产构建结果 |
| `npm run format` | 使用 Prettier 格式化 `src/` |

## 🧭 路由一览

| 路径 | 页面 | 说明 | 访问权限 |
| --- | --- | --- | --- |
| `/` | `src/views/home/index.vue` | 首页，展示最新文章与站点介绍 | 公开 |
| `/blog` | `src/views/blog/index.vue` | 文章列表、搜索、标签筛选与互动 | 公开 |
| `/blog/:id` | `src/views/blog-detail/index.vue` | 文章详情与评论区 | 公开 |
| `/messageBoard` | `src/views/message-board/index.vue` | 留言板 | 公开 |
| `/profile` | `src/views/profile/index.vue` | 个人主页与互动记录 | 登录用户 |
| `/login/admin` | `src/views/login-admin/index.vue` | 管理员账号密码登录 | 公开 |
| `/login/wait` | `src/views/login-wait/index.vue` | 第三方登录回调 | 公开 |
| `/article/new` | `src/views/blog-edit/index.vue` | 新建文章 | 管理员 |
| `/article/edit/:id` | `src/views/blog-edit/index.vue` | 编辑文章 | 管理员 |
| `/blog/drafts` | `src/views/blog-drafts/index.vue` | 草稿箱 | 管理员 |
| `/:pathMatch(.*)*` | `src/views/not-found/index.vue` | 404 兜底页面 | 公开 |

## 🔗 接口与代理

- 前端接口模块位于 `src/api/`，所有请求统一以 `/api` 为前缀。
- 开发环境通过 `vite.config.js` 中的 `server.proxy` 将 `/api` 代理到后端。
- 生产环境需要由 Nginx 等反向代理将 `/api` 转发到后端服务。
- 接口响应约定为 `{ code, msg, data }`，前端以 `code === 200` 判断请求成功。
- 需要登录的接口通过 `Authorization: Bearer <accessToken>` 识别用户，并携带 Cookie（axios `withCredentials`）。
- 请求头中还包含 PoW 校验字段（`x-nonce-x`、`x-nonce-y`、`x-seed` 等），由后端挑战接口下发参数并验证。

## 🔐 安全设计

- **XSS 防护**：`markdown-it` 关闭原始 HTML 解析（`html: false`），渲染后的内容再经过 DOMPurify 白名单清洗，保留 SVG / MathML 以兼容 Mermaid 和 KaTeX。
- **请求 PoW**：每次请求前向 `/api/security/captcha/challenge` 获取挑战，使用隐藏 Canvas 和 WebGL 2.0 计算符合条件的 nonce，再随请求发送。
- **可信校验**：通过鼠标位置与点击事件判断操作是否可信，非受信状态下请求会被拦截。
- **登录态**：`accessToken` 保存在 Pinia 内存中，刷新页面时调用 `/api/login/refresh` 恢复；收到 401 时自动刷新令牌并重放失败请求，刷新失败则清除登录态并弹出登录框。

> 以上均为前端侧防护措施，实际鉴权与数据校验仍应由后端完成。

## 📦 构建与部署

```bash
npm run build
npm run preview
```

构建产物位于 `dist/`。前端路由使用 HTML5 History 模式，部署时需将未匹配的路径回退到 `index.html`，同时把 `/api` 反向代理到后端。

Nginx 配置示例：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /var/www/tech-blog-web/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

部署注意事项：

- 第三方登录的回调域名需要与后端 OAuth 应用中的配置保持一致。
- 如需部署在子路径下，请在 `vite.config.js` 中配置 `base`，并同步调整网关的回退规则。
- 项目当前未使用 `.env` 文件，接口代理地址直接维护在 `vite.config.js` 中。

## 🛠 开发规范

- 页面组件使用 Vue 3 `<script setup>` 语法。
- 使用 `@/` 别名引用 `src/` 下的模块，别名配置见 `jsconfig.json`。
- 提交前执行 `npm run format`，保持与 `.prettierrc.json` 一致的代码风格。
- 推荐使用 VS Code 并安装 Vue (Official) 与 Prettier 扩展（见 `.vscode/extensions.json`）。
- 项目目前未配置 ESLint 与自动化测试，提交前请至少执行一次 `npm run build` 验证构建通过。

## 🤝 贡献与反馈

欢迎通过 [Gitee Issues](https://gitee.com/zhous-proud-phoenix/tech-blog-web/issues) 反馈问题或提出建议，也可以直接提交 Pull Request。

## 📄 许可证

本项目基于 [MIT License](LICENSE) 开源，版权所有者为 zxp。

你可以自由使用、复制、修改、合并、发布、分发、再许可和销售本项目的副本，但需在副本或重要部分中保留原始版权声明和许可声明。本项目按“现状”提供，不附带任何明示或暗示的担保。

第三方依赖遵循各自的许可证。
