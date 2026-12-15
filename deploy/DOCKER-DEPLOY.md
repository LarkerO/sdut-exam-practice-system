# Docker 双镜像发布与部署指南

本方案采用 **GitHub Actions 云端构建 + 前后端双容器镜像（`backend` + `frontend`）**，彻底免去服务器拉代码编译和手动拷贝前端静态文件的成本，同时兼容通用 Docker 环境、1Panel 本地应用以及腾讯云 EdgeOne 加速。

---

## 一、在 GitHub Actions 手动发布镜像

进入 GitHub 仓库的 **Actions** -> **Release Docker Images** -> 点击 **Run workflow**：

- `tag`：版本标签（如 `v3.2.1`），留空则自动使用 `sha-<短哈希>`。
- `push_latest`：是否同时更新 `latest` 标签（默认开启）。
- `platforms`：默认 `linux/amd64`；如需部署到 ARM64 服务器可填 `linux/amd64,linux/arm64`。

### 大陆 + 海外双节点镜像加速配置（可选）

工作流默认推送到 **GHCR**（`ghcr.io/<owner>/<repo>-backend` 与 `-frontend`），海外节点可直接拉取。

如果需要中国大陆服务器高速拉取，可在 GitHub 仓库 **Settings -> Secrets and variables -> Actions** 中额外配置以下变量（例如阿里云 ACR 个人免费版或腾讯云 TCR）：

- **Variables**:
  - `MIRROR_REGISTRY`：仓库域名，例如 `ccr.ccs.tencentyun.com`（腾讯云 TCR）或 `registry.cn-hangzhou.aliyuncs.com`（阿里云 ACR）
  - `MIRROR_NAMESPACE`：命名空间 + 应用前缀，例如 `larkernet/sdut-exam-practice-system`（推送后镜像名为 `ccr.ccs.tencentyun.com/larkernet/sdut-exam-practice-system-backend` 与 `-frontend`）
- **Secrets**:
  - `MIRROR_USERNAME`：镜像仓库用户名
  - `MIRROR_PASSWORD`：镜像仓库密码 / 访问令牌

配置完成后，每次手动运行工作流会自动同时推送 GHCR 和国内镜像仓库；不配置则仅推送 GHCR。

---

## 二、部署方式 A：通用 Docker Compose（任意支持 Docker 的服务器）

1. 在服务器创建部署目录并准备配置文件：
   ```bash
   mkdir -p /opt/sdut-exam-practice-system && cd /opt/sdut-exam-practice-system
   ```
   将仓库中的 `deploy/docker-compose.prod.yml` 复制为 `docker-compose.yml`，并将 `.env.example` 复制为 `.env` 按实际环境填写。
2. 在 `.env` 顶部补充镜像与端口变量（默认端口 `18080`，避免与 80/443 冲突）：
   ```env
   # 海外节点使用 GHCR：
   IMAGE_PREFIX=ghcr.io/larkero/sdut-exam-practice-system
   # 中国大陆节点可替换为腾讯云 TCR 加速源：
   # IMAGE_PREFIX=ccr.ccs.tencentyun.com/larkernet/sdut-exam-practice-system
   IMAGE_TAG=latest
   APP_PORT=18080
   RUN_MIGRATIONS=true
   ```
3. 拉取并启动：
   ```bash
   docker compose pull
   docker compose up -d
   ```
4. 日常更新只需执行同样的两条命令：
   ```bash
   docker compose pull && docker compose up -d
   ```

---

## 三、部署方式 B：1Panel 本地应用（图形化表单安装）

1. 将仓库中的 `deploy/1panel-app/sdut-exam-practice-system` 整个文件夹上传到服务器的 1Panel 本地应用目录（默认路径）：
   ```text
   /opt/1panel/resource/apps/local/sdut-exam-practice-system
   ```
2. 登录 1Panel -> **应用商店** -> 点击右上角 **更新应用列表**。
3. 切换到 **本地应用** 分类，找到 **沙梨磨磨** 点击安装：
   - 端口默认 `18080`（可按需修改，不会与 OpenResty 冲突）。
   - 大陆服务器将「镜像仓库前缀」填为 `ccr.ccs.tencentyun.com/larkernet/sdut-exam-practice-system`，海外服务器填 `ghcr.io/larkero/sdut-exam-practice-system`。
   - PostgreSQL / Redis 若由 1Panel 安装，主机名直接填对应容器名即可通过 `1panel-network` 内网直连。
4. 在 1Panel **网站** 中新建 **反向代理** 站点：
   - 代理地址填写 `http://127.0.0.1:18080`（与安装时所选端口一致）。
   - 配置好 HTTPS 证书即可，无需再维护前端静态目录和复杂的缓存规则（已全部内置于 `frontend` 容器的 Nginx 中）。

---

## 四、腾讯云 EdgeOne 配合说明

- `frontend` 容器内置的 Nginx 已精确设置 PWA 与静态资源缓存头：
  - `/sw.js`、`/manifest.webmanifest`、`/index.html`、`/pwa/*`、`/workbox-*.js`：`Cache-Control: no-cache`
  - `/assets/*`：`Cache-Control: public, max-age=31536000, immutable`
  - `/api/*`：关闭缓存并反代至后端容器
- EdgeOne 侧保持 **遵循源站 Cache-Control** 即可，发版后通常无需手动刷新全站缓存。
- 前端容器 Nginx 已配置 `X-Forwarded-Proto`、`X-Real-IP`、`X-Forwarded-For` 透传，不会覆盖 EdgeOne 与 1Panel OpenResty 传入的真实协议与客户端 IP。

---

## 五、现有生产环境（已有数据）平滑迁移步骤

本方案不包含内置数据库，直接连接你现有的 PostgreSQL 和 Redis，**无需导库、不会覆盖现有数据**：

1. **先备份数据库**（任何生产变更前的标准安全习惯）。
2. **并行拉起新容器**：按「方式 A」或「方式 B」启动新容器（监听 `127.0.0.1:18080`），填写真实的现有 PostgreSQL 和 Redis 连接信息。
   - 后端启动时运行的 `migrate.mjs` 是幂等的，已执行过的 TypeORM 迁移会自动跳过。
   - 观察后端容器日志确认迁移跳过/成功且 NestJS 正常监听 `3000` 端口。
3. **本地冒烟验证**：在服务器执行 `curl -I http://127.0.0.1:18080` 确认返回 `200 OK`。
4. **秒级切流**：将 1Panel 中的 OpenResty 站点切换为反向代理至 `http://127.0.0.1:18080`。
5. **收尾清理**：线上访问和登录刷题验证正常后，停用旧的后端容器并清理旧的 `/opt/1panel/www/sites/<域名>/index` 静态文件。
