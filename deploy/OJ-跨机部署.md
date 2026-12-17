# OJ 评测端跨服务器部署指南

`@larkero/sdut-eps-judge` 原生支持与前后端（业务机 A）分离部署到独立的评测机（B）。

## 通信模型

- **单向出站**：评测机 B 上的 Worker 通过 HTTP/HTTPS 主动轮询业务机 A 的 `POST /internal/oj/*`（`claim` / `heartbeat` / `complete` / `fail`）。
- **零数据库直连**：评测机 B **不需要**访问 PostgreSQL、Redis、业务 `.env` 或对象存储，也**不需要**开放任何入站端口。
- **独立认证**：所有内部请求携带 `Authorization: Bearer <OJ_WORKER_TOKEN>`（至少 32 字符随机密钥，后端使用 `timingSafeEqual` 校验）。
- **零私有题库同步**：测试点与预期输出由业务机 A 在 `claim` 响应中按单次任务下发给可信 Worker，评测机 B 无需存放 `reference/` 题库文件。

## 推荐网络方案

1. **同云厂商私网 / WireGuard / Tailscale（首选）**：
   - 将 A、B 放入同一私有网络，A 机后端仅监听私网接口或由私网 Nginx 暴露 `/internal/oj/`。
   - B 机设置 `OJ_BACKEND_URL=http://<A机私网IP>:3000`（或经私网 TLS 的 `https://...`）。
2. **跨公网部署（次选）**：
   - 在 A 机配置**独立**的 HTTPS 监听端口或内部域名（参考 [nginx-internal-oj.example.conf](nginx-internal-oj.example.conf)），**严禁**将 `/internal/oj/` 挂到学生访问的公开 Nginx 站点下。
   - 必须同时启用：TLS 1.2+、IP 白名单（或 mTLS 双向认证）、高强度 `OJ_WORKER_TOKEN`。
   - 长轮询要求：`claim` 最多阻塞 15 秒，反代必须设置 `proxy_read_timeout >= 60s` 且 `proxy_buffering off`。

## 评测机 B 启动步骤

1. 拉取仓库（或仅拷贝 `package.json`、`pnpm-lock.yaml`、`pnpm-workspace.yaml`、`packages/oj-contracts/`、`judge/`、`deploy/`）。
2. 配置环境变量（可用密钥管理或 `.env` 文件，禁止入库）：
   - `OJ_BACKEND_URL=https://oj-internal.example.com:8443`
   - `OJ_WORKER_TOKEN=<与业务机 A 一致的 32+ 字符密钥>`
   - `OJ_WORKER_ID=mysql-01`（或 `python-01`，多节点唯一）
   - MySQL 节点另需 `OJ_MYSQL_PASSWORD=<独立 32+ 字符随机口令>`
3. 按需启动：
   - MySQL：`docker compose -p oj-mysql -f deploy/docker-compose.judge.yml up -d --build`
   - Python：`docker compose -p oj-python -f deploy/docker-compose.judge-python.yml up -d --build`

## 注意事项

- **时钟与租约**：租约过期判断完全以业务机 PostgreSQL 的 `clock_timestamp()` 为准，不依赖 A/B 两机本地时钟同步。
- **多实例后端**：当前任务队列基于 PostgreSQL `SKIP LOCKED`，天然支持多台 Backend；但 `GET /api/oj/status` 的在线节点计数暂存于单机内存中，若未来 A 机水平扩容为多台 Backend，需将该心跳表迁至 PostgreSQL 或 Redis（P7 范围）。
- **网络抖动**：Worker 内置指数退避重连（1s → 30s），心跳每 10s 续约一次（租约 30s）；断线超过 30s 后任务自动回队重试（最多 2 次），旧租约回传会被后端拒绝。
