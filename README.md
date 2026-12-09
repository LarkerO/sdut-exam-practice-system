# 沙梨期末磨磨 @ 一个简单的刷题系统

![Demo](https://s2.loli.net/2024/10/26/AH7LoKVgkNWPJzq.jpg)

![Version](https://img.shields.io/badge/Release-3.0-yellow) ![License](https://img.shields.io/badge/license-MIT-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white) ![Vue.js](https://img.shields.io/badge/Vue.js%203-4FC08D?logo=vue.js&logoColor=white) ![NestJS](https://img.shields.io/badge/NestJS-E0234E?logo=nestjs&logoColor=white)

一个非官方的、基于 Vue、Nest 的山东理工大学期末刷题系统。

## 声明

本项目仅用于全栈学习交流、及喝茶部朋友圈内简单学习使用。无其他目的也无商业用途。

## 技术

基于 Vue、Nest 框架进行开发。包含一个简易的 OIDC 认证模块（账户系统为了节省精力，由 [Authing](https://authing.cn/) 完整账号的登录、注册及管理）、用户模块等。题库数据来源于喝茶部的朋友们一起提供，题目由 AI 生成解析、存入数据库。项目内配置了 Docker 方便快速构建产物。

## 部署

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

### 科目错题与升级兼容

错题在选择科目后的底部勾选“只看错题”查看；原 `/star` 入口会进入按科目选择的看题页。错题读取同时匹配课程类型和科目，题型、知识点、分类筛选继续生效。

本次调整不修改 PostgreSQL 表结构、IndexedDB 版本或已有错题的 `wrong` 文件夹标识。旧记录已有课程和科目字段，因此无需拆表、重写记录或重新同步；完成进度、错题时间和同步待办保持原样。部署时仍执行 `pnpm db:migrate`，仅应用该数据库尚未执行的既有迁移，保持 TypeORM `synchronize` 关闭。

阅读配置新增“只看错题”，缺少该字段的旧科目配置按普通题库读取。旧总错题集阅读位置会在确认其题目所属科目后接续到该科目，不覆盖该科目已有的阅读配置，也不删除旧配置。更改“只看错题”或其他筛选条件后从首题开始；相同配置继续原进度。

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
