# Cloudflare Pages 静态部署说明

> ⚠️ **部分内容已过时**：项目现已改为 **Cloudflare Workers + Assets** 部署，`public/_redirects` 也已删除。
> 请以 [`BUILD-AND-DEPLOY.md`](./BUILD-AND-DEPLOY.md) 为准。本文档保留作背景参考。

本项目是纯静态 SPA（React + Vite），用 **Cloudflare Pages** 托管，零服务器成本。

---

## 一、方案对比：选哪个？

| 方案 | 适合场景 | 费用 | 难度 |
|------|---------|------|------|
| **Cloudflare Pages**（推荐） | 纯静态，本项目 | 免费额度非常充足 | ⭐ 最低，Git 推送即部署 |
| Cloudflare Workers + Assets | 需要少量边缘逻辑 / 自定义中间件 | 免费额度充足 | ⭐⭐ 需写 Worker 代码 |
| Cloudflare R2 | 需要给大文件（视频/模型）做 CDN | 按量付费 | ⭐⭐ |

**结论：本项目用 Cloudflare Pages 即可。** 纯静态、无后端、无数据库，学习进度存在浏览器 localStorage，不需要任何服务端。

---

## 二、方式 A：Git 集成自动部署（推荐）

### 步骤

1. **推送代码到 GitHub**
   ```bash
   git add .
   git commit -m "feat: 企业级课程 + Cloudflare 部署"
   git push origin main
   ```

2. **登录 Cloudflare Dashboard**
   - 打开 https://dash.cloudflare.com
   - 左侧选 **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**

3. **选择仓库**
   - 授权 GitHub，选择 `Fast-network` 仓库
   - 生产分支选 `main`

4. **填写构建设置**

   | 配置项 | 值 |
   |--------|-----|
   | Framework preset | `Vite` |
   | Build command | `npm run build` |
   | Build output directory | `dist` |
   | Root directory | （留空，或仓库根目录） |

5. **点击 Deploy**
   - 约 1-2 分钟构建完成，拿到 `https://fast-network.pages.dev` 地址

6. **绑定自定义域名**（可选）
   - Workers & Pages → 你的项目 → **Custom domains** → **Set up a custom domain**
   - 输入域名，Cloudflare 会自动加 CNAME 记录
   - HTTPS 证书自动签发并自动续期

---

## 三、方式 B：本地构建 + Wrangler 直接上传

适合不想接 GitHub、或者需要临时验证的场景。

```bash
# 1. 安装 Wrangler（只需一次）
npm i -g wrangler

# 2. 登录
wrangler login

# 3. 构建
npm run build

# 4. 创建 Pages 项目（首次）
wrangler pages project create fast-network

# 5. 上传 dist
wrangler pages deploy dist --project-name=fast-network
```

上传后会返回预览地址（`*.pages.dev`）。要正式发布到生产环境，加 `--branch=main`：

```bash
wrangler pages deploy dist --project-name=fast-network --branch=main
```

---

## 四、关键配置说明

### 1. SPA 深链接回退（**必须**）

本项目用 `BrowserRouter`，路径形如 `/lab/tcp-handshake`。
直接访问这个 URL 时，如果不做回退，服务器会去找 `dist/lab/tcp-handshake.html` 然后返回 404。

项目里已经放好了 `public/_redirects`：

```
/assets/*  /assets/:splat  200
/*        /index.html     200
```

- 第一条：静态资源优先命中，不做回退（否则 JS 会被当成 HTML 返回导致白屏）
- 第二条：所有前端路由回退到 `index.html`，交给 React Router 渲染

> 这个文件会被 Vite 自动拷贝到 `dist/_redirects`。**不要删。**

### 2. 构建产物分块

`vite.config.ts` 里做了 `manualChunks` 手动分包，把 React、Router、动画库、图标库、D3 拆开：

```
dist/assets/react-*.js     141 kB
dist/assets/index-*.js     276 kB
dist/assets/motion-*.js    102 kB
dist/assets/d3-*.js         51 kB
```

好处：用户只加载当前页面需要的 chunk，首屏 JS 从 ~700 kB 降到 ~276 kB（gzip 后约 97 kB）。
Cloudflare 会自动对这些资源做 Brotli/Gzip 压缩并走全球 CDN 边缘缓存。

### 3. 缓存策略

Cloudflare 默认行为已经很好：

| 资源类型 | Cloudflare 默认缓存 |
|---------|-------------------|
| `/assets/*`（带 hash 的 JS/CSS） | `Cache-Control: public, max-age=31536000, immutable` |
| `index.html` | 不长期缓存，保证发版后能立刻生效 |
| `favicon.svg` | 标准缓存 |

因为文件名带内容 hash，所以资源可以永久缓存而不会拿到旧版本。

### 4. 其它可选优化

如果后续想加速，可以在 `public/_headers` 里补上：

```
/assets/*
  Cache-Control: public, max-age=31536000, immutable

/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
```

---

## 五、npm scripts

`package.json` 里已经准备好：

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "deploy": "npm run build && wrangler pages deploy dist --project-name=fast-network",
    "deploy:prod": "npm run build && wrangler pages deploy dist --project-name=fast-network --branch=main"
  }
}
```

日常发布一条命令：

```bash
npm run deploy:prod
```

---

## 六、常见问题

**Q: 部署后刷新页面显示 404？**
A: `_redirects` 文件没生效。检查 `dist/_redirects` 是否存在（`public/_redirects` 会在构建时自动拷贝）。也可以在 Cloudflare Dashboard 的 Pages 项目里检查 Build output directory 设置。

**Q: 页面样式丢失 / 白屏？**
A: 资源路径问题。检查 `vite.config.ts` 的 `base` 是否为 `/`（默认就是）。如果是子目录部署才需要改成 `/子目录/`。

**Q: 想绑自己的域名？**
A: 在 Cloudflare 把域名的 DNS 托管到 Cloudflare，然后在 Pages 项目的 Custom domains 里添加即可，证书全自动。

**Q: 学习进度会丢吗？**
A: 进度存在浏览器 localStorage，换浏览器或清缓存会丢。Cloudflare 只托管静态文件，不碰你的数据。想要云端同步就需要额外接后端（比如 Supabase / Cloudflare KV + Functions），不在当前版本范围内。
