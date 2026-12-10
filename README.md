# 沙梨期末磨磨 @ 一个简单的刷题系统

![Demo](https://s2.loli.net/2024/10/26/AH7LoKVgkNWPJzq.jpg)

![Version](https://img.shields.io/badge/Release-3.0-yellow) ![License](https://img.shields.io/badge/license-MIT-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white) ![Vue.js](https://img.shields.io/badge/Vue.js%203-4FC08D?logo=vue.js&logoColor=white) ![NestJS](https://img.shields.io/badge/NestJS-E0234E?logo=nestjs&logoColor=white)

一个非官方的、基于 Vue、Nest 的山东理工大学期末刷题系统。

## 声明

本项目仅用于全栈学习交流、及喝茶部朋友圈内简单学习使用。无其他目的也无商业用途。

## 技术

基于 Vue、Nest 框架进行开发。包含一个简易的 OIDC 认证模块（账户系统为了节省精力，由 [Authing](https://authing.cn/) 完整账号的登录、注册及管理）、用户模块等。题库数据来源于喝茶部的朋友们一起提供，题目由 AI 生成解析、存入数据库。项目内配置了 Docker 方便快速构建产物。

## 部署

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

### 科目错题与升级兼容

错题在选择科目后的底部勾选“只看错题”查看；原 `/star` 入口会进入按科目选择的看题页。错题读取同时匹配课程类型和科目，题型、知识点、分类筛选继续生效。

科目错题读取沿用已有 `wrong` 文件夹标识。旧记录已有课程和科目字段，因此无需拆分或重写旧记录；完成进度、错题时间和同步待办保持原样。记忆模式新增的独立存储与迁移见下节，TypeORM `synchronize` 保持关闭。

阅读配置新增“只看错题”，缺少该字段的旧科目配置按普通题库读取。旧总错题集阅读位置会在确认其题目所属科目后接续到该科目，不覆盖该科目已有的阅读配置，也不删除旧配置。更改“只看错题”或其他筛选条件后从首题开始；相同配置继续原进度。

### 记忆模式与数据隔离

主导航前四项为“引导 → 记忆 → 刷题 → 背题”；“背题”沿用 `/view`，独立的背诵区保留。`/memory` 先选择科目，仅接纳单选、多选、判断题（类型 0、1、2），服务端再次校验题型。

记忆模式到期复习优先，按间隔、到期时间升序及错误次数降序安排；连续完成五道复习后有新题则穿插一道，没有到期题时继续新题。新题首次独立答对安排 30 分钟后复习；错误重置阶段，5 秒后可以重练，再次独立答对从 5 分钟起延长间隔。最高阶段封顶在 2880 天。选择题每次出题洗牌并保留选项 ID，判断题保留顺序。提示后的纠正单独记录，不累计第二次错误、不提升阶段、不移除记忆错题；退出后再次进入会先恢复未完成纠正。

记忆历史、复习状态和同步均独立于原刷题记录，不写入原已做标记、作答历史、收藏或刷题统计。错题入口合并展示两种来源；记忆模式独立答对只消除记忆来源，原刷题/收藏来源继续保留。账号与游客分别保存，登录后通过现有自动同步入口同步当前账号的记忆记录；原游客记录不自动并入账号。

**升级须先执行 `pnpm db:migrate`，再启动新版后端并发布前端。** `MemoryMode1797379200000` 只新增 `memory_attempts`、`memory_states`，不更新或删除原表记录。本地 IndexedDB 升为 5：为旧版本补建记忆历史、状态与题目缓存存储，并增加账号/题目联合索引；已有版本 3、4 的记录均保留，不重建旧存储。旧标签页遇到数据库升级会提示刷新。迁移仅应用待执行项；记忆表非空时禁止直接回滚，避免误删新增学习记录。

作答采用事件 ID 幂等与事务保存，重传不会重复提升阶段。记忆记录有独立的清理版本，旧设备离线待办不能在云端清理后重新写回；清理刷题记录不影响记忆记录，清理记忆记录也不影响刷题。无新题与到期题时显示下一次复习时间，由用户点击检查继续。缓存过的题目可离线作答，未缓存题目仍需联网加载。

本机保存使用短事务锁，与网络同步独立；同步期间的新作答保留为待上传记录，迟到回包必须同时匹配账号和本机清理版本，才能合入。PWA 更新等待已发起的本机保存完成。离线重开时保留已知账号分区与本机设置，联网后再验证登录；仅剩刷新令牌时会先尝试恢复登录，不提前切为游客。PWA 与普通网页使用同源 IndexedDB，Service Worker 不缓存账号 API；关闭自动同步或清理后暂停同步时，仅保存到本机。

Tab 的路由分包下载期间显示切换状态，并在悬停、聚焦或触摸时预取主要学习页。刷题/背题选择科目时不再同时加载两套题目渲染组件；进入题目后按需加载。记忆队列在记录或范围变化时准备排序，倒计时只检查到期时间，不反复排序历史；题目目录优先读取缓存并在后台合并请求刷新。

## 分类清理与字体设置

设置页支持多选清理当前账号（未登录时为游客）的刷题完成进度、刷题错题/收藏、刷题作答记录、记忆记录、背诵标记、阅读位置和题库缓存。登录后可清除云端前五类内容，同时应用到本机对应记录。清理学习记录会暂停当前账号自动同步；仅清理阅读位置或题库缓存不会改变同步设置。其他账号的本地记录不受影响。

**本轮升级须先执行 `pnpm db:migrate`。** 新迁移 `StudyRecordResets1797292800000` 只新增项目清理版本表，不改写已有学习记录。服务端按账号、按项目校验写入版本；其他设备同步时先应用清理版本，防止旧待同步记录重新上传。清理后仍开着旧版页面的设备需要刷新。清理作答历史后，通过项目 EventBus 重新计算受影响题目的统计。

中英文分别选择字体，中文默认 MiSans；英文、数字和符号的字体优先于中文字体，即使两项都选择中文字体也保持各自优先级。字体偏好保存在本浏览器，清理学习记录不会重置字体偏好。

字体资源采用 WOFF2：MiSans 使用 `misans-vf` 的可变分片，HarmonyOS Sans 使用 `harmonyos-sans-sc-webfont-splitted` 的常规字重分片，阿里普惠体使用 `@alleyway-boop/fonts` 的常规字重（单文件约 4 MB，仅选中后请求）。JetBrains Mono、Maple Mono、FiraCode、SourceCodePro、Iosevka、UbuntuMono 和 Monaspace Radon/Krypton 使用固定版本的 `@fontsource/*` 包，只引用 Latin 常规与半粗字重（UbuntuMono 为粗体）。D-DIN 与 JetBrains Mono Nerd Font 采用自托管的独立压缩文件，来源、校验和及许可见 `frontend/src/assets/fonts/vendor/`；未引入整个 Nerd Fonts 字体集合。

`scripts/prepare-fonts.mjs` 为每个字体生成独立样式，Vite 动态加载**当前选中的字体**，不在主 CSS 中统一导入所有字体。中文分片通过 `unicode-range` 由浏览器按实际字符请求；字体二进制保持原样。生成脚本接入前端 dev/build 和根 dev 入口，部署构建会包含对应字体与 `font-licenses/` 授权文件；生成目录不提交 Git。部署无需访问第三方字体 CDN。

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
