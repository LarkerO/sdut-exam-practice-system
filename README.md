# fjcpc-teps

![Demo](https://s2.loli.net/2024/10/26/AH7LoKVgkNWPJzq.jpg)

![Version](https://img.shields.io/badge/Release-3.0-yellow) ![License](https://img.shields.io/badge/license-MIT-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white) ![Vue.js](https://img.shields.io/badge/Vue.js%203-4FC08D?logo=vue.js&logoColor=white) ![NestJS](https://img.shields.io/badge/NestJS-E0234E?logo=nestjs&logoColor=white)

一个非官方的、基于 Vue、Nest 的船政转轨考刷题系统。

## 声明

本项目仅用于全栈学习交流。无其他目的也无商业用途。

## 技术

基于 Vue、Nest 框架进行开发。包含一个简易的登录模块、用户模块、爬取题库模块等。题库数据来源于船政学院转轨考试中心，题目是多次爬取后去重、存入数据库。项目内配置了 Docker 方便快速构建产物。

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

## 本校题库与背诵区

本次适配使用 `reference/刷题网站/js/questions.js` 的 1225 道题（计算机基础 24、信息 544、思政 569、线代 88），以及 `recite-data.js` 的 31 个知识点、124 条背诵内容。背诵区位于 `/recitation`，沿用现有主导航、页面框架和主题。

执行 `pnpm db:migrate` 会通过事务导入题目和解析；题目使用 `sdut:` 编号、1001–1004 科目编号，在原有通识课分组下展示，不覆盖既有题库和用户记录。新环境或其他部署环境也需要运行此迁移后再启动后端。填空题按源资料的可接受答案判分，编程、SQL 和计算证明题展示参考解答后自评。

`node scripts/import-reference.mjs` 可从参考文件重新生成题库种子和背诵内容；它只生成文件，不写数据库。已经执行过的数据库迁移不会因重新生成而再次导入，后续题库修订需要新增迁移。

## 磨磨号与学习记录

账号认证已改用 Authing OIDC 授权码与 PKCE。本站不再提供旧版本的密码、身份证登录、密码找回、身份证绑定或旧账号导入，也不自动绑定旧身份。旧身份和旧会话无法访问新接口；原身份记录仅保留在数据库中，不再被读取或参与认证。迁移只新增 Authing 身份字段及作答记录表，不删除历史数据。账号须先在 Authing 中创建或注册，首次登录本站后自动建立独立学习档案。

在本地 `.env` 配置（不要将密钥放进前端或提交到仓库）：

```dotenv
AUTHING_APP_URL=https://your-app.authing.cn
AUTHING_CLIENT_ID=your-client-id
AUTHING_CLIENT_SECRET=your-client-secret
PUBLIC_URL=https://your-study-site.example
AUTHING_TOKEN_AUTH_METHOD=client_secret_post
```

用户端 URL 自动取其域名并拼接 `/oidc/.well-known/openid-configuration`，实际认证、换码及公钥端点从发现文档读取。特殊部署可用 `AUTHING_ISSUER` 明确指定 Issuer。本站回调地址自动拼接为 `${PUBLIC_URL}/api/auth/callback`，需原样加入 Authing 应用的允许回调列表；授权类型启用 `authorization_code`，返回类型为 `code`，Scope 使用 `openid profile email phone`，启用 S256 PKCE。ID Token 支持 Authing 默认的 HS256（仅在后端使用应用密钥验签）及 RS256（通过 JWKS 公钥验签），两类密钥分开处理。换码认证方式须与控制台一致，可选 `client_secret_post` 或 `client_secret_basic`。参考 [Authing 授权码与 PKCE 文档](https://docs.authing.cn/v2/federation/oidc/pkce/)。

本地联调推荐 `PUBLIC_URL=http://localhost:5173`，Authing 允许回调地址填写 `http://localhost:5173/api/auth/callback`。浏览器也从该前端地址发起登录，避免混用 localhost 和 127.0.0.1。开发代理会保留前端 Host；未填写 PUBLIC_URL 时，本地默认 API 端口会回跳 5173 前端。如果 Authing 已允许直接回调本地后端，可设置 `AUTHING_REDIRECT_URI=http://localhost:3000/api/auth/callback`，同时将 `PUBLIC_URL` 保持为 `http://localhost:5173`；认证完成或失败都会回到前端结果页。显式回调地址必须与前端使用相同域名及协议，端口可以不同。生产环境必须明确配置 `PUBLIC_URL`。反向代理应将 `/api` 转发给后端、其他路径回落到前端 `index.html`。回调使用浏览器绑定的短期 HttpOnly Cookie 和一次性票据，令牌不放在 URL 中。一次性登录状态与票据通过原子 Lua 脚本消费，兼容 Redis 6.0，不依赖 Redis 6.2 才提供的 `GETDEL`。退出会撤销本站当前设备会话，后续使用磨磨号登录时会重新要求认证。

执行 `pnpm db:migrate` 后启动新版后端。账号显示迁移会增加 `users.account_label`（可空）；已有用户重新登录后更新。本站根据已验签 ID Token 及发现文档中的 UserInfo 端点获取 `email` / `phone_number`，并校验 UserInfo 的 `sub` 与 ID Token 一致。页面优先显示脱敏邮箱、其次脱敏手机号，均缺失时显示昵称；本站仅保存脱敏显示值，不以邮箱或手机号绑定账号。Authing 应用需允许 `email phone` Scope，参见 [Authing OIDC Scope 文档](https://docs.authing.cn/v2/guides/app-new/create-app/oidc-scope.html)。

首次管理员通过 Authing 登录后，由数据库管理员按准确的 `auth_issuer` 与 `auth_subject` 将其 `permission` 设置为 10；本站不会根据昵称、邮箱或未经验证的角色自动授予权限。其他用户只可操作自己的学习记录。

进度、错题和作答记录按账号隔离，访客记录独立保留。新增与删除先写本机队列，自动同步开启时补传；失败时保留队列，恢复网络、重新进入站点或手动刷新统计时重试。切换账号不会上传上一账号或访客的数据。客观题由后端判分，主观题保留自评标记；每次作答有独立编号，重复补传不重复计数。公开的旧用户统计接口已移除，统计只展示当前学习身份的数据。手动标记完成、历史完成记录和收藏数量不用于推算正确率。

进度和收藏与待上传队列在同一个 IndexedDB 事务中保存，旧版浏览器队列会自动迁移；云端快照合并也使用事务保护本机未确认的增删。上传接口逐项返回 `accepted` / `rejected` 题号，只清除已确认的队列项，未确认记录继续保留。此修复需要同时更新前后端；若前端先更新而后端尚未支持逐项确认，前端会保留队列并提示同步未完成。启动时先显示本机记录，云端同步在后台执行；临时网络错误不清除登录身份，多标签页协调刷新令牌和同步，记录变化后各页面自动更新。此浏览器存储升级不需要新增 PostgreSQL migration。

业务事件通过统一 `EventsModule` 的 `EventBus` 注册与发布：`account.authenticated`（用户 UUID、是否新建）、`practice.recorded`（用户 UUID、作答编号、题号、判分结果）。作答数据库保存成功后再发布事件，全局题目计数由监听者更新，重复投递会重新计算而非累加。个人统计直接使用作答明细。

以下保留原项目的历史说明；其中旧账号能力已由以上流程替代。

## 这是干嘛的？

这个网站是给 “3+2” 的学生 **转轨考试**（其他省份可能称“转段考试”）刷题用的。

“3+2” 是 **五年专** 的一种类型，即“中专三年、大专两年”，故称三二分段制，期间不用参加高职分类考试之类的统一招生考试。

五年专（五年制高职）是通过中考报考的，与普通高中、三年制中专并列。五年专毕业后可取得就读大专学校的全日制大专学历（两年制大专）。

虽然不用参加规模大的统一性考试，但中专转轨至大专时同样需要考核，五年专的转段一般被称为“转段考试”。转轨考试题目由各大专院校自行组织。

本项目就是服务于 **福建船政交通职业学院** 的五年专学生，即需要参加转轨考试的同学。项目是一个 **刷题系统**。

船政学院的转轨考考核时间一般在 4 月或 5 月；转轨考由通识课（300 分）+ 专业课（200 分）+ 实操（250 分）三个部分组成，前两者是客观题，后者由发放题目后中职学校自行组织、批改。

## 开发目的

船政学院有自己的转轨考练习中心，但功能不太符合我的需要，特别是卷子不能单独刷某科的题很讨厌。船政练习中心的进入流程是：

- 打开练习中心网站 → 输入身份证号、选择专业课或者通识课 → 根据传入的信息自动生成一套试卷。

生成的试卷的题目都是随机的，如果我刷新页面，每道大题里面的题目会变。没法反复刷题是最致命的，功能太单一，于是自己动手写了一个。

不过，一开始只是写个获取题目的站点，后面花了几天时间发现可以做成刷题系统给周围的同学用嘻嘻。

## 项目迭代

| 版本   | 日期                         | 功能                                    | 技术栈          | 部署                             |
| :----- | :--------------------------- | :-------------------------------------- | :-------------- | :------------------------------- |
| V1     | 2024年4月27日                | 爬取题目数据、去重                      | `JavaScript`    | 无                               |
| V2     | 2024年5月3日 ~ 2024年5月13日 | 相对完善的能用的做题工具                | `jQuery`、`PHP` | 无                               |
| **V3** | 2024年11月10日               | 在V2的功能上继续添加功能，使用`Vue`重构 | `Vue`、`Nest`   | https://fjcpc-teps.aurlemon.top/ |

未来就不考虑继续重构了，本身转轨考 V3 项目就是我第一次入门 Vue 3 + TS + 后端的项目，有些组件的封装和一些类型的标注都很糊弄，但是改起来又很复杂，基本不会维护了。QuestionView 2k+ lines 无力维护了。以前写的 CSS 我自己已经看不懂了。

## TODO List

#### 2024-7

- [x] 使用 Nest 建立项目

#### 2024-9

- [x] 重构代码

#### 2024-10

- [x] 自动同步数据
- [x] 管理面板
- [x] 重置密码、支持空密码
- [x] V2 数据导入

#### 2024-11

- [x] 优化登录检查用户是否本人的逻辑，减少性能损失
- [x] 新增移动端的专注（聚焦）模式，支持固定页面不乱晃

#### 2025-

考虑到计应专业的 3+2 已经停招了，这个项目就暂时不加新功能或者未来重构了。就这么让他沉寂吧。

## 联系我

- [GitHub](https://github.com/LarkerO)
- [bilibili](https://space.bilibili.com/78654395)

### 学习界面与背诵标记

- 刷题、看题必须选定具体科目；题型下方支持多选知识点、分类，同组标签取并集，两组之间取交集。
- 题号旁显示来源规则估算的 1–5 星难度。校验后在选项下方显示解析、做题方法、易错点与参考解答。
- 显示答案、收藏旁的字体按钮可调节题干、选项、解析和背诵正文的字号，并保存在本机。
- 主面板左下角可隐藏或恢复题数与登录面板；进入背诵区默认隐藏。
- 背诵正文选中文字后可复制、标记红/蓝/黄荧光或挖空；挖空点击显示、再次点击遮住，支持键盘操作。选中已标记文字后可清除标记。
- 标记按游客或登录账号分别保存在本机。登录并开启自动对齐数据时上传、合并云端标记；离线修改恢复联网后补传，删除使用墓碑记录同步，避免被旧副本恢复。
- 设置页可清除本浏览器所有账号与游客的本地学习记录，保留云端记录及登录状态，并暂停当前账号自动同步。重新开启自动对齐数据会恢复云端记录。
- 本次新增数据库 migration `1796947200000-study-tools`，部署后须先执行数据库迁移。`reference/` 仅为本机导入来源，不提交到 Git；生成后的题库与背诵数据随项目提交。
