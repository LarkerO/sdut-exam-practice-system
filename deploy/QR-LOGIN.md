# 磨磨号扫码授权登录

按 [Authing 自建 App 扫码登录完整接口](https://docs.authing.cn/v2/guides/authentication/qrcode/use-self-build-app/full-api-list.html) 接入扫码端的 `scanned`、`confirm`、`cancel`。已登录的浏览器通过摄像头扫描另一台设备上 Authing 生成的 `APP_AUTH` 二维码，先标记已扫码，再由用户明确同意或取消授权。待登录设备的二维码展示、状态轮询和登录完成由原有 Authing 登录页负责。

## 配置与升级

1. 后端增加 `AUTHING_USERPOOL_ID`，值为当前磨磨号应用所在的 Authing 用户池 ID。保留已有 `AUTHING_APP_URL`、`AUTHING_CLIENT_ID`、`AUTHING_CLIENT_SECRET` 等配置。
2. 在 Authing 控制台启用并配置对应应用的自建 App 扫码登录方式，由待登录设备显示该方式的二维码。本扫码器只接受文档中的 `APP_AUTH` JSON，不打开任意扫码网址、不支持微信小程序码。
3. 部署后在扫描设备重新登录一次。后端在 OIDC 身份验证成功后，通过共享 EventBus 暂存已验证的 Authing ID Token，用于调用扫码授权接口。凭证只存在 Redis，按账号隔离；有效期不超过 ID Token 剩余有效期和一小时。升级前的登录、Redis 丢失或授权凭证过期时，扫码器会提示重新登录。不会将 Authing 凭证发送到浏览器。
4. 摄像头要求 HTTPS（本机开发地址除外），使用时由用户允许摄像头权限。使用后置摄像头优先；关闭、切换页面或后台隐藏时释放摄像头。画面经 jsQR 在设备内解析，只向后端提交识别到的登录码内容。

不新增 PostgreSQL 表或迁移，不修改既有用户记录。二维码用户池、格式及有效期由后端校验；确认和取消需要本机有效登录，使用绑定账号且有期限的一次性扫码会话。二维码内容不控制后端请求地址，后端只调用文档指定的 Authing HTTPS 接口。

## 界面与验证

登录后，侧栏铅笔左侧的扫码图标打开题目卡片区域内的摄像头面板。底层学习页保留，关闭后恢复原来的题目与草稿；扫码期间禁止底层题目快捷键。识别成功会停止摄像头并展示当前账号的确认界面；确认后显示成功状态，取消或关闭确认界面则取消授权。

运行 `pnpm build` 验证前后端构建和类型。二维码解析依赖声明在 frontend 的生产依赖，现有 `deploy/Dockerfile.dist` / `scripts/build-dist.mjs` 安装 workspace 依赖并构建前端时会打包它。构建不代表真实摄像头、Authing 控制台配置、二维码授权兼容性、Docker 产物或线上登录已经联调通过；上线前应使用同一用户池的真实登录二维码验证扫描、确认、取消及到期场景。
