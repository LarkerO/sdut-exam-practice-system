# 沙梨期末磨磨 @ 一个简单的刷题系统

![Demo](https://pic1.imgdb.cn/i/035CN0L6m1o4ATtBcU8BrW.png)

![Version](https://img.shields.io/badge/Release-3.0-yellow) ![License](https://img.shields.io/badge/license-MIT-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white) ![Vue.js](https://img.shields.io/badge/Vue.js%203-4FC08D?logo=vue.js&logoColor=white) ![NestJS](https://img.shields.io/badge/NestJS-E0234E?logo=nestjs&logoColor=white)

一个非官方的、基于 Vue、Nest 的山东理工大学期末刷题系统。

## 声明

本项目仅用于全栈学习交流、及喝茶部朋友圈内简单学习使用。无其他目的也无商业用途。

## 技术

基于 Vue、Nest 框架进行开发。包含一个简易的 OIDC 认证模块（账户系统为了节省精力，由 [Authing](https://authing.cn/) 完整账号的登录、注册及管理）、用户模块等。题库数据来源于喝茶部的朋友们一起提供，题目由 AI 生成解析、存入数据库。项目内配置了 Docker 方便快速构建产物。

## 部署

RC 3.2 预览版的功能变化见 [更新日志](CHANGELOG.md)，从生产版 3.1 升级请先阅读 [升级说明](deploy/RC-3.2-UPGRADE.md)。

PWA 安装、更新策略、协议兼容和原子发布说明见 [deploy/PWA.md](deploy/PWA.md)。

项目采用 pnpm workspace 结构。Nest 后端在 `backend`，Vue 前端在 `frontend`。生产环境需要 PostgreSQL 与 Redis，浏览器始终通过同源 `/api` 访问后端。

```bash
pnpm install
cp .env.example .env
```

在 `.env` 中填写 PostgreSQL、Redis 与随机的 `JWT_SECRET`。执行 migration 后再启动后端：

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
