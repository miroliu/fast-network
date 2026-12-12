# 构建与部署交接说明（给下一个 AI / 新维护者）

> 最后更新：2026-12-12。本文档描述的是**当前实际可用**的配置，已通过 Cloudflare 生产部署验证。

---

## 0. 一句话总结

纯静态 SPA（React 18 + Vite 7 + TypeScript），构建产物在 `dist/`，通过 **Cloudflare Workers + 静态资源（Assets）** 部署，部署命令是 `npx wrangler deploy`。

---

## 1. 环境要求

| 项目 | 版本 / 说明 |
|------|------------|
| Node.js | 18+ （开发机实测 v24） |
| 包管理器 | npm |
| Vite | **^7.3.8**（必须 ≥ 6.0.0，见「坑 1」） |
| TypeScript | ^5.3.3 |

安装依赖：

```bash
npm install
```

---

## 2. 本地开发

```bash
npm run dev      # 开发服务器，端口 6888，自动打开浏览器
```

---

## 3. 构建

```bash
npm run build    # = tsc && vite build
```

产物输出到 `dist/`。构建成功时末尾会显示：

```
✓ built in X.XXs
```

> **注意**：`build` 脚本里 `tsc` 排在前面，**类型错误会导致构建失败**。这是有意的，请不要为了绕过错误而删掉 `tsc`，应修复类型问题。

### 构建产物分块

`vite.config.ts` 用 `manualChunks` 手动分包（react / router / motion / icons / d3），避免单个 chunk 过大。改动 `manualChunks` 后请检查 `dist/assets/` 下的产物是否符合预期。

---

## 4. 部署到 Cloudflare

### 4.1 当前方式：Workers + Assets（线上实际使用）

配置文件 `wrangler.toml`（**仓库根目录，必须保留**）：

```toml
name = "fast-network1"
compatibility_date = "2026-01-01"

[assets]
directory = "./dist"
# SPA 回退：未命中的路由统一返回 index.html，交给 React Router 处理
not_found_handling = "single-page-application"
```

部署命令（Cloudflare CI 里配置的就是这个）：

```bash
npm run build
npx wrangler deploy
```

本地手动部署：

```bash
npx wrangler login      # 或设置 CLOUDFLARE_API_TOKEN 环境变量
npm run build
npx wrangler deploy
```

### 4.2 `wrangler.toml` 各字段的作用

| 字段 | 作用 |
|------|------|
| `name` | Worker 名称。**必须与 Cloudflare 上 CI 期望的名称一致**（当前为 `fast-network1`），否则会警告并覆盖 |
| `compatibility_date` | Workers 运行时兼容日期 |
| `[assets] directory` | 静态资源目录。**没有这一项会报 `Missing entry-point`** |
| `not_found_handling` | SPA 路由回退。`single-page-application` 表示未命中的路径返回 `index.html` |

### 4.3 Cloudflare 上的项目配置

| 配置项 | 值 |
|--------|-----|
| Build command（构建命令） | `npm run build` |
| Deploy command（部署命令） | `npx wrangler deploy` |
| Root directory（根目录） | `/` |
| Output directory | `dist` |

环境变量（Cloudflare 项目设置里）：
- `CLOUDFLARE_API_TOKEN`：需要 `Workers Scripts: Edit` 与 `Account: Workers Scripts: Edit` 权限
- `CLOUDFLARE_ACCOUNT_ID`：`2a8ad24ebd756d743a4a15ee5342b6a5`

---

## 5. 踩过的坑（重要，别重蹈覆辙）

### 坑 1：Vite 版本过低

**报错**：
```
✘ [ERROR] The version of Vite used in the project ("5.4.21") cannot be automatically configured.
  Please update the Vite version to at least "6.0.0" and try again.
```

**原因**：wrangler 在自动识别框架时要求 Vite ≥ 6。

**修复**：已升级到 `vite@^7.3.8`（`@vitejs/plugin-react@4.7.0` 兼容 7.x）。**不要再降级回 Vite 5。**

---

### 坑 2：`wrangler.toml` 写成 JSON

**报错**：
```
✘ [ERROR] Invalid TOML document: illegal character in key
    /opt/buildhome/repo/wrangler.toml:1:0:
      1 │ {
```

**原因**：文件扩展名是 `.toml`，内容却是 JSON。

**修复**：必须是真正的 TOML 语法。

---

### 坑 3：`_redirects` 无限循环

**报错**：
```
✘ [ERROR] Invalid _redirects configuration:
  Line 6: Infinite loop detected in this rule. This would cause a redirect to strip
  `.html` or `/index` and end up triggering this rule again. [code: 100324]
```

**原因**：写了 `/*  /index.html  200`。Workers Assets 默认会把 `/index.html` 规范化为 `/index`，而 `/index` 又命中 `/*`，形成死循环。

**修复**：**删掉 `_redirects` 中的 SPA 兜底规则**，改用 `wrangler.toml` 的 `not_found_handling = "single-page-application"`。

> ⚠️ 另外注意：`_redirects` 的每条规则**必须写在同一行**（`源路径  目标  状态码`）。写成多行会报
> `Expected exactly 2 or 3 whitespace-separated tokens`。

**当前状态**：`public/_redirects` **已删除**。不要再加回来，除非确实需要重定向规则。

---

### 坑 4：`_redirects` / `_headers` 的格式陷阱

如果将来确实需要 `_redirects`，格式必须是（单行、空格分隔）：

```
/assets/*  /assets/:splat  200
```

`_headers`（目前保留在 `public/_headers`）格式相同，用于设置响应头：

```
/assets/*
  Cache-Control: public, max-age=31536000, immutable

/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
```

---

### 坑 5：`wrangler pages deploy` vs `wrangler deploy`

| 命令 | 用途 |
|------|------|
| `wrangler deploy` | 部署 **Workers**（+ Assets）。**当前线上用的是这个** |
| `wrangler pages deploy` | 部署 **Pages** 项目 |

两者混用会出现：
```
▲ [WARNING] It seems that you have run `wrangler deploy` on a Pages project,
  `wrangler pages deploy` should be used instead.
```

**请不要随意改部署命令**，当前项目在 Cloudflare 上是 Workers + Assets 类型。

> `package.json` 里的 `deploy` / `deploy:prod` 脚本使用的是 `wrangler pages deploy`，属于**旧的 Pages 方式**，仅供参考，与线上实际部署命令不同。

---

## 6. 部署前自检清单

推送到远端前，建议至少执行：

```bash
# 1. 类型检查 + 构建
npm run build

# 2. 确认产物存在
ls dist/index.html dist/_headers

# 3. 确认没有 _redirects（除非有意添加）
ls dist/_redirects    # 期望：不存在

# 4. 干跑验证 wrangler 配置（不上传）
npx wrangler deploy --dry-run
# 期望输出：✅ Read N files from the assets directory .../dist
```

`--dry-run` 能提前发现绝大多数配置错误，**强烈建议每次改完 `wrangler.toml` 都跑一次**。

---

## 7. Git 与远端

仓库当前有**两个远端**：

```bash
git remote -v
# origin   https://gogs.lms.mba/lms/Fast-network.git      （默认远端，保持不变）
# github   https://github.com/miroliu/fast-network.git
```

推送：

```bash
git push origin v251123     # Gogs
git push github v251123     # GitHub
```

> `master` 为受保护分支，推送需要明确授权。

---

## 8. 快速排错表

| 现象 | 最可能的原因 | 处理 |
|------|------------|------|
| `Missing entry-point` | 缺 `wrangler.toml` 或其中的 `[assets]` | 恢复 `[assets] directory = "./dist"` |
| `cannot be automatically configured` | Vite < 6 | 升级 Vite（保持 ≥ 7） |
| `Invalid TOML document` | `wrangler.toml` 写成了 JSON | 改成 TOML 语法 |
| `Infinite loop detected` | `_redirects` 有 `/* /index.html 200` | 删除该规则，用 `not_found_handling` |
| `whitespace-separated tokens` | `_redirects` 规则写了多行 | 每条规则合并为一行 |
| `Authentication error [code: 10000]` | API Token 权限不足 | 补 `Workers Scripts: Edit` 权限 |
| 部署成功但页面 404 | SPA 回退没生效 | 检查 `not_found_handling` |
| 部署成功但白屏 | 资源路径错误 | 检查 `vite.config.ts` 的 `base` 是否为 `/` |

---

## 9. 关键文件一览

| 文件 | 作用 | 注意 |
|------|------|------|
| `wrangler.toml` | 部署配置 | **必须保留** |
| `vite.config.ts` | 构建配置、分包 | 改 `manualChunks` 需重新验证产物 |
| `public/_headers` | 响应头 | 保留 |
| `public/_redirects` | — | **已删除**，不要再加 |
| `package.json` | 依赖与脚本 | `build` 含 `tsc` |
| `dist/` | 构建产物 | 已 `.gitignore`，不提交 |
