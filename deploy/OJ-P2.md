# MySQL 判题节点

P2 在 [P1](OJ-P1.md) 的内部任务协议上增加独立的 Node.js Worker。它只领取 mysql 任务。前端和 Python 沙箱另行接入，当前不要在面向学生的环境开启全部题型。

## 部署

每个 Compose 项目运行一台专用 MySQL 和一个串行 Worker。节点只需访问后端内部接口，不需要 PostgreSQL、Redis、业务环境文件或 Docker 管理权限。部署前先在后端完成 P1 迁移和题库导入，启用 OJ_ENABLED，并配置 OJ_WORKER_TOKEN。

在判题节点用密钥管理工具向 Compose 提供以下环境变量，禁止将密钥提交到仓库。

| 变量 | 约定 |
| --- | --- |
| OJ_BACKEND_URL | Worker 能访问的后端内部源地址，使用独立私网。跨机使用带认证的 HTTPS 网关，保留 /internal/oj 路径。不要使用公开前端地址 |
| OJ_WORKER_ID | 节点唯一编号，默认 mysql-01 |
| OJ_WORKER_TOKEN | 与后端一致，至少 32 字符的随机密钥 |
| OJ_MYSQL_PASSWORD | 独立随机口令，至少 32 字符，仅用于这台临时 MySQL |

从仓库根目录执行以下命令。Compose 需支持 environment 来源的 secrets。配置检查使用 --quiet，避免输出环境值。

~~~sh
docker compose -p oj01 -f deploy/docker-compose.judge.yml config --quiet
docker compose -p oj01 -f deploy/docker-compose.judge.yml up -d --build
docker compose -p oj01 -f deploy/docker-compose.judge.yml ps
~~~

增加容量时用新的项目名、节点编号和独立 MySQL 密钥部署第二组。不要让多个 Worker 共用同一 MySQL。停止节点前先等待在途任务结束，异常中断由 P1 租约机制回收。Compose 未发布任何端口，业务后端须另外提供受限的内部访问路径。

本机开发可用 pnpm judge:build 和 pnpm judge:start。进程支持 OJ_MYSQL_PASSWORD_FILE 和 OJ_WORKER_TOKEN_FILE。OJ_MYSQL_SOCKET 默认指向 /run/mysqld/mysqld.sock。Windows 使用本地命名管道时设置 OJ_MYSQL_PUBLIC_KEY_FILE 指向该验证实例的可信 RSA 公钥。

## 隔离边界

- 必须使用专用实例。Worker 独占命名锁，检查网络、文件开关和数据库列表，保留 ojcase、oj_init 和 oj_sql 名称。每次执行会删除这些专用对象，包括上次异常退出的残留。严禁连接业务实例。
- MySQL 容器没有网络，禁用 TCP、X 协议、LOCAL INFILE 和服务端文件导入导出。仅通过共享套接字接受连接。数据目录和临时目录在有限额的 tmpfs 中。Worker 以非特权用户运行，根文件系统和套接字挂载均为只读。
- 管理连接只负责环境管理。初始化账号仅有建表和写入权限，用户连接仅有目标表的 SELECT 和题目明确规定的一种写权限。每个测试点更换随机口令，重建数据库并重新导入。种子文件只接受 P0 的单行 INSERT 或空表注释。期望结果留在 Worker 内。
- 针对本题库限制 SQL 词法与函数，拒绝多语句、注释、变量、文件操作、递归和未开放的函数。部分合法的高级 SQL 写法也会被判 CE。最终由 MySQL 解析，权限和资源上限独立于词法检查。
- 默认每点 1000 ms。除数据库自身的查询限制外，Worker 超时、取消或超过 1000 行和 1 MiB 结果上限时，管理连接会中断对应会话。建库和清理耗时不计入答题时间。MySQL 的内存限制按容器实施，不提供单条 SQL 精确内存统计。系统错误走 fail 和重试，不把驱动报错或隐藏数据返回用户。

## 判定规则

查询题读取列元数据，即使结果为空也校验列名和列序。增删改题读取执行后的全表，检查未命中的行是否完整。按 P1 的三种模式比较，保留重复次数和 NULL。grouped 只在参考结果中连续且键值相同的组内重排，跨组交换判错。

按结果表声明识别数值列。整数使用精确比较，浮点容许绝对误差 1e-5 或相对误差 1e-7。编号、电话、日期等按文本比较，保留前导零。10-19、10-24、10-33 使用 P0 本地复核结果。

## 验证范围

Windows MySQL 8.4.11 命名管道、PGlite 临时业务库和 NestJS 内部接口已联合验证。50 道题各 5 组共 250 组。Docker 镜像、Linux 套接字权限、容器限额和生产并发需在目标环境另行验收。
