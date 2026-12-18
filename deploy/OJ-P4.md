# V2611 Python 判题节点（P4）

> 新版 Compose 默认使用 go-judge，旧 bwrap 为自动备用。部署前请先阅读[跨机部署与迁移步骤](OJ-跨机部署.md)。下文的沙箱选项针对旧执行器，自动备用仅接受 bwrap。

P4 在 `@larkero/sdut-eps-judge` 中新增标准输入输出比较器、Python 运行器与可插拔沙箱，复用 P1 的内部任务协议（`/internal/oj/*`），与 MySQL 节点按语言独立部署和扩容。

## 沙箱模式

通过 `OJ_PYTHON_SANDBOX` 指定：

| 模式 | 适用场景 | 说明 |
| --- | --- | --- |
| `bwrap`（默认） | 独立 Linux 容器/主机 | 使用 `bubblewrap` 隔离 network/ipc/pid/uts 命名空间，只读挂载系统目录与单点 `/work/main.py`，并在子进程内用 `resource.setrlimit` 限制 CPU、内存、进程数与文件大小；不挂载 Docker Socket |
| `docker` | 启用了 gVisor (`runsc`) 的隔离节点 | 每次运行 `docker run --rm -i --network=none --read-only --cap-drop=ALL`，可通过 `OJ_PYTHON_DOCKER_RUNTIME=runsc` 指定运行时 |
| `local-unsafe` | 仅限本地开发 / Windows 验证 | 仅隔离环境变量、限制输出字节与墙钟超时，**严禁用于面向学生的生产环境** |

## 资源限额与比较约定

- 初始限额：1 核、CPU 1 秒、实际墙钟 3 秒、内存 128 MiB、最多 16 进程、stdout+stderr 总计 1 MiB。
- 比较规则：统一换行符（CRLF/CR → LF），允许单个末尾换行差异，严格保留标点与空格。
- `SyntaxError` / `IndentationError` / `TabError` 判为 `CE`；超输出判 `OLE`；超时判 `TLE`；超内存判 `MLE`；其他非零退出判 `RE`。
- `run` 模式返回限长（8 KiB）实际输出及脱敏报错；`submit` 模式仅返回逐点状态与耗时。

## 启用方式

1. 启动独立 Python 节点（见 `deploy/docker-compose.judge-python.yml` 与 `deploy/judge/Dockerfile.python`）。
2. 在后端设置 `OJ_ENABLED_LANGUAGES=mysql,python`（仅开放 SQL 时保持 `mysql`）。
3. 首次面向学生公开前，必须在目标 Linux 环境中实际验证 `bwrap` 用户命名空间（或 gVisor）隔离、无网络访问、超时强杀、内存限制、临时目录回收及并发压力。

## 连续 SE 排查

先在评测机记录故障现场。以下命令沿用跨机部署的项目名，在仓库根目录和原部署环境中执行。

```sh
pyjudge() { docker compose -p oj-python -f deploy/docker-compose.judge-python.yml "$@"; }
pyjudge logs --since 20m --tail 100 python-judge
cid=$(pyjudge ps -q python-judge)
docker stats --no-stream "$cid"
docker top "$cid" -eo pid,ppid,stat,comm
pyjudge exec -T python-judge sh -c 'df -h /tmp; df -i /tmp; cd /sys/fs/cgroup && cat pids.current pids.max pids.events memory.events cpu.stat'
```

- cgroup v2 下，对比故障前后计数。若 `pids.events` 的 `max` 增长，检查进程表中是否积累了状态为 Z 的进程。进程耗尽时 exec 也可能失败。若 `memory.events` 的 `oom_kill` 增长，检查容器内存。CPU 限流需结合耗时判断。
- 新版日志中 `probe` 表示沙箱自检，`execute` 表示执行任务。若失败集中在 `claim`、`heartbeat`、`complete` 或 `fail`，对照同一时段内部代理和后端日志检查 HTTP 状态与超时。
- 启动时、距上次自检成功满 30 秒后的下一次领任务前、执行异常后再次领任务前，节点都会运行一次 Python 输入输出自检。失败后退避 1 至 30 秒，直到自检通过才恢复领任务。后端仍可能在最后活动后 45 秒内显示在线。单节点故障期间没有其他节点接手。

临时恢复可在记录现场后执行 `pyjudge restart python-judge`。应用新版源码和 Compose 配置需执行 `pyjudge up -d --build --force-recreate python-judge`，使进程回收配置生效。重启或重建可能中断当前任务。恢复后检查样例和正式提交，再按需重判历史 SE。若健康节点持续排队，可在有余量的主机上用独立项目名和唯一的 `OJ_WORKER_ID` 增加节点。
