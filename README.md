# 沙梨期末磨磨 @ 一个简单的刷题系统

![Demo](https://pic1.imgdb.cn/i/035CN0L6m1o4ATtBcU8BrW.png)

![Version](https://img.shields.io/badge/Release-3.0-yellow) ![License](https://img.shields.io/badge/license-MIT-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white) ![Vue.js](https://img.shields.io/badge/Vue.js%203-4FC08D?logo=vue.js&logoColor=white) ![NestJS](https://img.shields.io/badge/NestJS-E0234E?logo=nestjs&logoColor=white)

一个非官方的、基于 Vue、Nest 的山东理工大学期末刷题系统。

## 声明

本项目仅用于全栈学习交流、及喝茶部朋友圈内简单学习使用。无其他目的也无商业用途。

## 技术

基于 Vue、Nest 框架进行开发。包含一个简易的 OIDC 认证模块（账户系统为了节省精力，由 [Authing](https://authing.cn/) 完整账号的登录、注册及管理）、用户模块等。题库数据来源于喝茶部的朋友们一起提供，题目由 AI 生成解析、存入数据库。项目内配置了 Docker 方便快速构建产物。

## 部署

RC 3.2 Preview 2 的功能变化见 [更新日志](CHANGELOG.md)，从生产版 3.1 升级请先阅读 [升级说明](deploy/docs/RC-3.2-UPGRADE.md)。

PWA 安装、更新策略、协议兼容说明见 [deploy/docs/PWA.md](deploy/docs/PWA.md)。

项目采用 pnpm workspace 结构。Nest 后端在 `backend`，Vue 前端在 `frontend`。生产环境需要 PostgreSQL 与 Redis，浏览器始终通过同源 `/api` 访问后端。

### 生产环境 Docker 部署（推荐）

项目提供基于 GitHub Actions 云端构建的**前后端双容器镜像**（`backend` + `frontend`，内置 PWA 缓存策略与启动自动数据库迁移），服务器无需拉取源码或现场编译，支持通用 Docker 环境与 1Panel 面板：

- **通用 Docker Compose**：使用 [deploy/docker-compose.prod.yml](deploy/docker-compose.prod.yml) 与 `.env` 直接拉取镜像运行，默认监听 `127.0.0.1:18080` 供外层 OpenResty / Nginx 反向代理：
  ```bash
  cp deploy/docker-compose.prod.yml docker-compose.yml
  cp .env.example .env
  # 编辑 .env 填写数据库、Redis、JWT_SECRET 及 IMAGE_PREFIX 等配置
  docker compose pull && docker compose up -d
  ```
- **1Panel 本地应用（图形化表单安装）**：将 [deploy/1panel-app/sdut-exam-practice-system](deploy/1panel-app/sdut-exam-practice-system) 上传至服务器 `/opt/1panel/resource/apps/local/sdut-exam-practice-system`，在 1Panel 应用商店刷新本地应用即可通过可视化表单配置 `.env` 与端口并一键安装。

详细的镜像双推（GHCR + 国内 ACR/TCR）、1Panel 反向代理、腾讯云 EdgeOne 配合及**现有生产数据平滑迁移指南**见 [deploy/DOCKER-DEPLOY.md](deploy/DOCKER-DEPLOY.md)。

### 本地开发与源码运行

```bash
pnpm install
cp .env.example .env
```

在 `.env` 中填写 PostgreSQL、Redis 与随机的 `JWT_SECRET`。执行 migration 后再启动后端与前端：

```bash
pnpm db:migrate
pnpm backend:dev
pnpm frontend:dev
```

## 开发目的

因为喝茶部的群友们用肥鱼搓了个简单的刷题前端项目，刚好自己也需要（有的时候会把大红炉卖的一些纸质资料给弄丢了......虽然每天我都跑大红炉上晚自习，但一本七八块老付挺难受了）

想到自己远在福建理工大学的好朋友开发过类似的[刷题系统](https://github.com/AurLemon/fjcpc-transfer-exam-practice-system)，UI看着也挺舒服的，就拿过来爆改了一下。

## TODO List

#### 2026-12

- [ ] 支持用户填入 API Key 调用自己喜欢的大模型，在项目内直接调用 AI 对话答疑解惑。
- [ ] 通过不和谐的方式接入沙梨教务系统，新增考试时间表。

## 联系我

- [GitHub](https://github.com/LarkerO)
- [bilibili](https://space.bilibili.com/78654395)
