# 沙梨磨磨 / sdut-exam-practice-system (1Panel 本地应用)

本目录为 1Panel 本地应用模板。

## 安装方式

1. 将整个 `sdut-exam-practice-system` 目录复制到 1Panel 本地应用目录（默认 `/opt/1panel/resource/apps/local/sdut-exam-practice-system`）。
2. 在 1Panel 面板进入 **应用商店** -> 点击右上角 **更新应用列表**。
3. 切换到 **本地应用** 分类，找到 **沙梨磨磨** 点击安装，按表单填写端口、镜像前缀、数据库与 Redis 连接信息即可。
4. 在 1Panel **网站** 中新建一个 **反向代理** 站点，将域名代理至 `http://127.0.0.1:<所选端口>`，并配置 HTTPS 证书。
