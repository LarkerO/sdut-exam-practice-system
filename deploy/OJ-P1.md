# V2611 在线判题基础服务

P1 提供协议、私有题库导入、提交与队列。默认关闭提交和内部路由的访问权限。当前没有可执行用户代码的 Worker，勿向正式题库开放新题型。P2 接入 MySQL 比较器和执行器，Python 沙箱另行部署。

## 本地检查与导入

使用完整 workspace 安装依赖。脚本依赖前端已有的 Markdown 与 KaTeX 包，生产镜像不含私有题库。下列命令在仓库根目录只检查文件。

~~~sh
node scripts/import-oj-banks.mjs reference/pta-v2611-oj
~~~

核对 73 题、374 组数据。脚本检查原始 PTA 配置与题目 ID，采用 P0 修订后的样例和期望值。仅允许导入可信、复核过的私有包。导入脚本不执行 SQL 题目或 Python 代码。

以下命令会写入后端配置指向的 PostgreSQL。仅在目标库已备份、前端能够处理题型 10 和 11、执行节点已就绪后使用。迁移创建空表，导入才会把新题加入科目 1005。

~~~sh
pnpm db:migrate
node scripts/import-oj-banks.mjs reference/pta-v2611-oj --apply 1
# 仅导入并激活单语言（例如 P3 先行开放 MySQL）
node scripts/import-oj-banks.mjs reference/pta-v2611-oj --apply 1 --only=mysql
~~~

末尾数字为正整数版本。再次导入需递增，整批事务执行。题目 PID 沿用 sdut:pta_V2611:题号，每次提交绑定独立的判题版本。历史测试点仍用于在途任务。参考代码和解析留在私有包，不写入公开 questions 字段。回滚前须处理已导入数据。

### 通过 `db:migrate` / Docker `migrate.mjs` 增量导入私有 SQL

如需在 `pnpm db:migrate` 或 Docker 容器启动（`RUN_MIGRATIONS=true` → `node /app/migrate.mjs`）时自动增量导入私有题库：

1. 将私有 SQL 文件（如 `01-import-oj-v1-python.sql`、`02-import-oj-v1-mysql.sql`）放入宿主机私有目录并只读挂载到后端容器（例如 `/opt/sdut/oj-seeds:/app/oj-seeds:ro`）。**切勿**将私有 SQL 放入 Git 仓库或前端公开目录。
2. 在后端 `.env` 设置 `OJ_SEED_DIR=/app/oj-seeds`。
3. 迁移脚本会在 PostgreSQL advisory lock 保护下按文件名顺序执行尚未记录在 `oj_seed_history` 中的 `.sql` 文件，已执行过的文件自动跳过。

## 比较协议

以 packages/oj-contracts 为准。SQL 列名、列序、行内容和重复次数都要匹配。NULL 与空字符串不同。行序由 sourceConfig.ignoreResultSetOrder 和本地并列约定共同决定，结果快照给出预期次序。

| 模式 | 数量 | 范围 |
| --- | ---: | --- |
| unordered | 37 | 原配置允许忽略行序，包括全部 7 道增删改的完整表快照 |
| strict | 9 | 10-31、34、35、36、37、41 的单行结果，以及 10-44、49、50 的逐行排序 |
| grouped | 4 | 10-45 性别、10-46 计算机成绩、10-47 图书数目、10-48 性别与职称 |

grouped 必须先比较每一行的排序键序列，仅允许连续同键组内按多重集匹配，禁止整体重排。P0 暂定的 7-23、10-19、10-24、10-33 处理保留。Python 按标准输入输出，保留空格和标点。初始运行限时 1000 ms，内存 128 MiB，代码长度按原值乘 1024 字节，需在运行阶段校准。

## 请求流程

用户侧沿用 TokenGuard、ApiResponseUtil。GET /api/oj/status 仅说明配置是否启用，不代表节点存活。

- GET /api/oj/problems/:code 返回判题配置与公开样例。code 对应 questions.unique_code。
- POST /api/oj/submissions 传 requestId（UUID）、questionCode、mode、sourceCode，并携带现有 X-Study-Revision。请求重试复用同一 UUID。单用户最多同时 3 个未完成任务，每分钟 20 次新提交，由 PostgreSQL 在用户锁内核对。
- GET /api/oj/submissions/:id 仅返回本人的代码与结果。GET /api/oj/submissions 和 GET /api/oj/problems/:code/history 分别返回最近 50 次个人提交与单题历史。
- run 只发公开样例，不计分。submit 发全部测试点，全过才获满分。系统失败记 SE，不计错题。正式判题通过 oj.finished 写入 practice_attempts，重复同步按提交 UUID 去重，清空记录后跳过旧版本。账号删除级联删除代码历史。清空普通作答记录不会清空独立提交历史。

## 内部节点

后端配置 OJ_ENABLED=true 和独立的 OJ_WORKER_TOKEN（至少 32 字符的随机密钥）。可选配置 OJ_ENABLED_LANGUAGES（逗号分隔，如 mysql 或 mysql,python；未设置且 OJ_ENABLED=true 时默认仅开放 mysql）。未启用语言的题型会在题库目录、统计、组题、搜索及 OJ 提交接口中被自动过滤和拦截。仅在隔离网络内使用，跨主机时另配 TLS 与节点认证。不要对外代理 /internal/oj，也不要向用户程序传递节点凭证、期望值或其他测试数据。

所有内部端点均为 POST，使用 Authorization Bearer 节点凭证。领取任务的 workerId 只允许字母、数字、点、下划线和短横线，最长 64 字符。

1. /internal/oj/claim 按 language 和 workerId 领取，waitSeconds 可取 0 至 15。没有任务时 data 为 null。每个空闲槽位只领一个任务。
2. /internal/oj/heartbeat 携带 workerId、submissionId、leaseToken，每 10 秒续约。租约有效期 30 秒。
3. /internal/oj/complete 携带同一租约和按序排列的全部 results，每项只接受 index、verdict、timeMs 与可选 memoryKb。服务端计算总判定和分数。过期或重复的租约返回 409，节点丢弃旧结果。
4. /internal/oj/fail 只报告运行环境故障。主动失败和租约超时共用两次重试额度。定时维护每 5 秒回收过期任务并重试未完成的学习记录同步。
