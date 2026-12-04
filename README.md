# 股海星图（Guhai Atlas）官方网站

股海星图（Guhai Atlas）— 平台 + 插件的 A 股投资研究工作台官方网站，包含交互式工作台实景预览、26 款插件生态矩阵、20 年牛熊标准回测与 14:30 策略账本说明、自选式使用说明教程、通达信定制版面下载与内嵌配置教程。

## 目录结构

- `index.html`：官网主页面（已含 SEO 元标签、JSON-LD 结构化数据与静态预渲染内容）
- `css/`：`tokens.css`（暗/亮双主题与红绿涨跌色令牌）、`style.css`
- `js/`：`data.js`（插件目录、教程步骤与市场阶段数据）、`chart-demo.js`（交互式 Canvas K 线与收益曲线）、`app.js`
- `assets/`：`favicon.svg` 官方矢量图标
- `版面/`：通达信 16 单元定制版面文件（`ghxt.sp` 主线路、`ghxt备用.sp` 备用线路）
- `deploy/`：生产级 Nginx 与 Docker Compose 配置（端口 `8761`）
- `scripts/`：`dev-server.mjs`（本地预览）、`prerender-seo.mjs`（同步 SEO 静态内容）
- `robots.txt`、`sitemap.xml`：搜索引擎抓取配置

## 本地预览与更新

```powershell
# 启动本地开发预览（http://127.0.0.1:4173/）
npm run dev

# 修改 js/data.js 后同步静态 SEO 内容与 JSON-LD 到 index.html
npm run seo:sync
```

## Docker 部署

```powershell
docker compose -f deploy/docker-compose.yml up -d
```

服务默认监听 `0.0.0.0:8761`，可直接作为 Cloudflare Tunnel 回源地址（`http://127.0.0.1:8761`）。
