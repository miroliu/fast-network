# 部署到 Cloudflare

本项目是纯前端 SPA（React + Vite），构建产物是静态文件，最适合用 **Cloudflare Pages** 托管（免费、全球 CDN、自带 HTTPS）。

- 构建命令：`npm run build`
- 产物目录：`dist`
- 需要一个 SPA 回退规则（见下文），否则刷新 `/lab/arp` 这类子路由会 404

> 仓库里已经准备好三份配置，通常不需要改动：
> - `public/_redirects`：所有前端路由回退到 `index.html`
> - `public/_headers`：静态资源长缓存 + 基础安全响应头
> - `wrangler.toml`：`pages_build_output_dir = "./dist"`

---

## 方案一：Git 集成（推荐，推送即自动部署）

最省事的方式：把仓库连到 Cloudflare，之后每次 `git push` 自动重新部署。

### 1. 前置条件

- 代码已推送到 GitHub / GitLab
- 已注册 [Cloudflare](https://dash.cloudflare.com/) 账号

### 2. 在控制台创建 Pages 项目

1. 登录 Cloudflare Dashboard → 左侧 **Workers & Pages**
2. 点击 **Create** → 选择 **Pages** 标签 → **Connect to Git**
3. 授权并选择你的仓库（例如 `Fast-network`）
4. 填写构建配置：

| 配置项 | 填写值 |
| --- | --- |
| Project name | `fast-network`（可自定义，会成为子域名前缀） |
| Production branch | `main` |
| Framework preset | `Vite`（或选 None） |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | 留空（仓库根目录即是项目根目录） |

5. 展开 **Environment variables (advanced)**，确认 Node 版本够新（Vite 5 需要 Node 18+）：

| 变量名 | 值 |
| --- | --- |
| `NODE_VERSION` | `20` |

6. 点击 **Save and Deploy**，等待首次构建完成。

### 3. 访问

部署完成后会得到：

- 生产地址：`https://<项目名>.pages.dev`
- 每次 PR 还会生成一个预览地址，方便验收

---

## 方案二：命令行部署（wrangler）

适合本地快速发布，或不想连 Git 的场景。

### 1. 安装依赖

```bash
npm install
```

### 2. 登录 Cloudflare

```bash
npx wrangler login
```

会打开浏览器让你授权。若在无浏览器环境（服务器 / CI），改用 API Token：

```bash
# PowerShell
$env:CLOUDFLARE_API_TOKEN="你的 token"
```

Token 在 Dashboard → **My Profile** → **API Tokens** → 创建，权限至少需要 **Cloudflare Pages: Edit**。

### 3. 构建并部署

项目已在 `package.json` 里内置了脚本：

```bash
# 部署到预览分支
npm run deploy

# 部署到生产（main 分支）
npm run deploy:prod
```

等价于手动执行：

```bash
npm run build
npx wrangler pages deploy dist --project-name=fast-network
```

> `--project-name` 要与控制台里的项目名一致。首次部署时 wrangler 会提示创建新项目。
> 如果项目有自定义域名，部署后会自动生效。

---

## 关键配置说明

### SPA 路由回退

React Router 是客户端路由，`/lab/arp` 这类路径在服务器上并不存在真实文件。刷新页面时，服务器必须返回 `index.html`，由前端路由接管。

`public/_redirects`（会被复制进 `dist`）：

```
/assets/*  /assets/:splat  200
/*         /index.html     200
```

- 第一行：静态资源命中真实文件，**不要**回退，否则 JS/CSS 会返回 HTML，页面白屏
- 第二行：其余路径一律交给 `index.html`

### 缓存与安全头

`public/_headers`：

- `/assets/*` 设 `max-age=31536000, immutable`（文件名带 hash，可永久缓存）
- 其余路径附加 `X-Content-Type-Options`、`Referrer-Policy`、`X-Frame-Options` 等

`index.html` 本身**不要**长缓存，否则用户拿不到新版本。

### 自定义域名

Dashboard → 进入 Pages 项目 → **Custom domains** → **Set up a domain**：

1. 域名若已托管在 Cloudflare，会自动添加 CNAME
2. 若在别处，按提示添加 CNAME 记录指向 `<项目名>.pages.dev`
3. HTTPS 证书由 Cloudflare 自动签发

---

## 常见问题

**1. 访问子页面 404**

缺少 `_redirects`（或 `_routes.json`）。确认 `dist/_redirects` 存在，内容见上文。

**2. 页面白屏，控制台报 `Unexpected token '<'`**

静态资源被回退规则劫持，返回了 HTML。检查 `_redirects` 中 `/assets/*` 规则是否在 `/*` 之前。

**3. 构建失败：`Cannot find module` / 内存不足**

- 确认 `NODE_VERSION=20`
- 确认 `package-lock.json` 已提交，构建环境用 `npm ci` 更稳定

**4. 构建成功但页面是旧内容**

浏览器缓存。清缓存或用无痕窗口验证；也可在 Pages 项目里 **Deployments** → 查看是否最新一次部署成功。

**5. TypeScript 报错导致构建失败**

`npm run build` 会先执行 `tsc`。本地先跑一遍：

```bash
npm run build
```

修完再推送。

---

## 一次性检查清单

- [ ] `npm run build` 本地通过，`dist/index.html` 已生成
- [ ] `dist/_redirects` 与 `dist/_headers` 存在
- [ ] Cloudflare Pages 项目已创建，构建命令 `npm run build`、输出目录 `dist`
- [ ] 环境变量 `NODE_VERSION=20`
- [ ] 部署后访问首页正常
- [ ] 直接访问并刷新一个子路由（如 `/lab/arp`）不 404
- [ ] 切换浅色 / 深色主题正常
