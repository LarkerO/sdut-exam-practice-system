# OJ 评测端跨服务器部署指南

`@larkero/sdut-eps-judge` 原生支持与前后端（业务机 A）分离部署到独立的评测机（B）。

## 通信模型

- **单向出站**：评测机 B 上的 Worker 主动访问业务机 A 的 `POST /internal/oj/*`（`claim` / `heartbeat` / `complete` / `fail` / `engine`）。公网使用 HTTPS。
- **零数据库直连**：评测机 B **不需要**访问 PostgreSQL、Redis、业务 `.env` 或对象存储，也**不需要**开放任何入站端口。
- **独立认证**：所有内部请求携带 `Authorization: Bearer <OJ_WORKER_TOKEN>`（至少 32 字符随机密钥，后端使用 `timingSafeEqual` 校验）。
- **零私有题库同步**：测试点与预期输出由业务机 A 在 `claim` 响应中按单次任务下发给可信 Worker，评测机 B 无需存放 `reference/` 题库文件。

## 推荐网络方案

1. **跨公网部署**：
   - 在 A 机配置**独立**的 HTTPS 监听端口或内部域名（参考 [nginx-internal-oj.example.conf](nginx-internal-oj.example.conf)），**严禁**将 `/internal/oj/` 挂到学生访问的公开 Nginx 站点下。
   - 必须同时启用：TLS 1.2+、IP 白名单（或 mTLS 双向认证）、高强度 `OJ_WORKER_TOKEN`。
   - 长轮询要求：`claim` 最多阻塞 15 秒，反代必须设置 `proxy_read_timeout >= 60s` 且 `proxy_buffering off`。
2. **已有私网时**：
   - 在私网 Nginx 暴露 `/internal/oj/`。B 机设置经私网 TLS 的 `OJ_BACKEND_URL=https://...`。旧版 MySQL Worker 仍可使用私网 HTTP。

## 评测机 B 启动步骤

1. 拉取仓库（或仅拷贝 `package.json`、`pnpm-lock.yaml`、`pnpm-workspace.yaml`、`packages/oj-contracts/`、`judge/`、`deploy/`）。
2. 配置环境变量（可用密钥管理或 `.env` 文件，禁止入库）：
   - `OJ_BACKEND_URL=https://oj-internal.example.com:8443`
   - `OJ_WORKER_TOKEN=<与业务机 A 一致的 32+ 字符密钥>`
   - `OJ_WORKER_ID=mysql-01`（或 `python-01`，多节点唯一）
   - MySQL 节点另需 `OJ_MYSQL_PASSWORD=<独立 32+ 字符随机口令>`
3. 按需启动：
   - MySQL：`docker compose -p oj-mysql -f deploy/docker-compose.judge.yml up -d --build`
   - Python：先按下方说明配置独立执行密钥，在专用评测机执行 `docker compose -p oj-python -f deploy/docker-compose.judge-python.yml up -d --build`

## Python 公网部署

业务机 A 运行后端，单独配置 HTTPS 域名和反代，见 [Nginx 示例](nginx-internal-oj.example.conf)。评测机 B 只需能出站访问 A。任务、源码、输入和预期答案均随 HTTPS 长轮询响应返回，不需要 A 主动连接 B。普通前端域名和后端裸端口都要阻止公网直接访问内部接口。使用受信任证书，禁止关闭证书验证。

B 的 Compose 环境需提供以下变量：

- `OJ_BACKEND_URL=https://oj-internal.example.com:8443`，只填写源地址，不带 /api。go-judge 模式除回环地址外要求 HTTPS。
- `OJ_WORKER_TOKEN` 与 A 一致，`OJ_WORKER_ID` 每个 Worker 实例唯一。
- `OJ_GO_JUDGE_TOKEN` 仅在 B 使用，用 `openssl rand -hex 32` 单独生成，不得复用后端密钥。限制 Docker 管理权限，避免分享包含环境变量的 inspect 或 compose config 输出。

Compose 默认使用 go-judge v1.14.2 和 Debian 12 的 Python 3，只有 Worker 和执行容器连接内部 execution 网络，不发布 5050 端口。仅在专用、可信的 Linux 虚拟机运行，执行容器按上游要求使用 privileged，禁止与业务服务混部。开启 ES_NO_FALLBACK，cgroup 配置失败时检查启动日志，不能靠关闭隔离恢复。参考 [上游部署](https://docs.goj.ac/install) 和 [参数](https://docs.goj.ac/configuration)。

如需手动退回旧引擎，在 B 设置 `OJ_PYTHON_ENGINE=sandbox` 后重建 python-judge，仍需保留 Compose 的两份密钥。直接启动旧 Worker 且未设置引擎时沿用原沙箱。Python Worker 的后端地址除回环外始终要求 HTTPS。MySQL 继续单独部署。

### 并发与自动降级

- `OJ_PYTHON_CONCURRENCY` 一并控制 Worker 消费数与 go-judge 并行数，Compose 默认 2，可设 1 至 8。单核先设 1，再按压测调整。每份提交内测试点串行执行。备用 bwrap 串行执行，手动 sandbox 模式仅启动一个消费者。
- 消费者共享自检。启动及健康期间每隔约 30 秒在下次领题前运行 Python。主引擎异常先暂停分配，前两次失败分别等待至少 1、2 秒，连续第三次起每次等至少 30 秒再探测。主引擎通过自检自动恢复，两个引擎都不可用时停止领题。已有长轮询可能仍返回任务。
- 明确的引擎故障可在同一租约下将整份任务交给通过自检的 bwrap。学生程序判定不触发降级。执行请求超时或连接中断导致结果未知时停止续租，等待后端回收，避免立即重复运行。公网心跳短暂超时可容忍一次，租约被拒立即终止。
- 两个引擎共用宿主机。若要应对整机中断，另部署独立节点并设置不同的 Worker ID。

## 升级与验收

1. A 机先备份数据库，在对应版本运行 `pnpm db:migrate`，确认 `1798848000000-oj-engine-metrics` 已执行，再更新后端和前端。新增的两个字段允许为空，旧 Worker 可以继续工作。若需回滚数据库，先退回旧后端，确认此迁移仍是最后一条，再回滚一次，历史引擎快照将丢失。
2. B 机设置上述变量，使用更新后的 Compose 和源码重建服务。确认 `go-judge` 日志显示成功启用 cgroup。检查 A 的独立域名允许 `POST /internal/oj/engine`，未携带凭证时应返回 401（IP 白名单外应为 403）。仅读取状态的普通用户不应获得节点指标。
3. 等待约 10 秒，在管理后台刷新判题节点。每个 Worker 约 10 秒上报一次当前可选引擎、执行中任务数、并发上限、最近一次完整执行耗时和累计计数。上报不会刷新领题心跳。计数在 Worker 重启后清零，故障次数包含探测和接口失败，与最终 SE 数不同。备用执行并发为 1，表格分母为 Worker 消费上限。
4. 在隔离的预发布环境停掉 go-judge，验证后台显示 bwrap 备用、正式提交能完成。重新启动并等待探测，确认自动切回。验证两者都不可用时停止领题，检查公网断线恢复及租约回收。不要在学生使用期间进行故障演练。

### 执行层压测

仅在可信开发机上使用现有题库和本地参考解，不要把参考解目录打进生产镜像。准备 Node 22、项目依赖和本机 go-judge 服务，导出独立的 `OJ_GO_JUDGE_TOKEN`，默认 URL 为 `http://127.0.0.1:5050`。使用本机回环或同一隔离网络，勿公开 5050。

```sh
pnpm --filter ./backend build
pnpm --filter ./judge build
OJ_PYTHON_CONCURRENCY=2 node scripts/benchmark-oj-python.mjs 3
```

参数为轮数。脚本读取已构建的 Python 题库和 `reference/pta-v2611-oj/python/7-*/solution.py`，直接调用主引擎并比较答案，不写入提交表，不经过队列或备用引擎。检查通过点数、错误数和整份任务 P95 毫秒数。跨机容量还需单独观测排队时间、HTTPS 耗时和重试次数。

## 注意事项

- **时钟与租约**：租约过期判断完全以业务机 PostgreSQL 的 `clock_timestamp()` 为准，不依赖 A/B 两机本地时钟同步。
- **多实例后端**：任务队列基于 PostgreSQL `SKIP LOCKED`。在线节点合并本机心跳和数据库最近 45 秒活动记录，排除近期明确上报引擎不可用的 Python 节点。
- **网络抖动**：Worker 内置指数退避重连（1s → 30s），心跳每 10s 续约一次（租约 30s）；断线超过 30s 后任务自动回队重试（最多 2 次），旧租约回传会被后端拒绝。
