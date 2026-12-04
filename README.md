# XID Blog

[![Deploy to GitHub Pages](https://github.com/yyaf/xid-blog/actions/workflows/deploy.yml/badge.svg)](https://github.com/yyaf/xid-blog/actions/workflows/deploy.yml)

欢迎来到我的个人博客，这里记录我在前端、运维学习之路上的点滴探索。

内容涵盖前端开发、Python 脚本、GitHub 工作流、Linux 等项目实践。

🌐 **https://xid.pp.ua**

## 技术栈

- **[Astro](https://astro.build/)** — 静态站点生成器
- **[astro-theme-cactus](https://github.com/chrismwilliams/astro-theme-cactus)** — 博客主题
- **[Tailwind CSS](https://tailwindcss.com/)** — CSS 框架
- **[Pagefind](https://pagefind.app/)** — 静态搜索
- **[Expressive Code](https://expressive-code.com/)** — 代码高亮
- **Webmention** — 评论与点赞（可通过环境变量启用）
- **GitHub Pages** — 托管与部署

## 本地开发

```bash
# 安装依赖（需要 Node.js 24 与 pnpm 11）
pnpm install

# 启动开发服务器
pnpm dev

# 构建生产版本
pnpm build

# 类型、格式、内容与 OG 字体检查
pnpm check

# 单元测试
pnpm test

# 重新生成 PWA 图标和默认社交卡片
pnpm assets:generate

# 新增中文标题后重新生成 OG 字体子集
pnpm assets:og-font

# 预览生产构建
pnpm preview
```

`pnpm build` 会自动执行 Pagefind 索引。Webmention 在构建时读取
`WEBMENTION_API_KEY`，并在 `.cache/webmentions.json` 保存增量缓存。

## 项目结构

```
src/
├── components/     # Astro 组件
├── content/
│   ├── post/       # 博客文章 (.md/.mdx)
│   ├── note/       # 简短笔记
│   └── tag/        # 标签页面
├── layouts/        # 页面布局
├── pages/          # 路由页面
├── plugins/        # Remark/Rehype 插件
├── styles/         # 全局样式
└── utils/          # 工具函数
```

## 协议

[MIT](LICENSE)
