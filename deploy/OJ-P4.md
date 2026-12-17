# V2611 Python 判题节点（P4）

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
