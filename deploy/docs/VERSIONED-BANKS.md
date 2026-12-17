# 三套版本题库导入

新增题库与原有计算机基础、思政等科目并存，不修改旧题目及其学习记录：

| 科目 | subject | 题数 |
| --- | --- | --- |
| 计算思维与人工智能导论 A (PTA)_V2611 | 1005 | 414 |
| 思想道德与法治_V2609 | 1006 | 518 |
| 无机化学_V2609 | 1007 | 348 |

共 1280 题，包括复核清单中独立保留的 6 题。题目 pid 使用 `sdut:pta_V2611:`、`sdut:morality_V2609:`、`sdut:chemistry_V2609:` 前缀，末尾保留源题号；unique_code 使用带命名空间的稳定 MD5，兼容现有 varchar(36) 长度。不能通过题干去重，否则会误合并不同版本。

## 数据与渲染

- 输入为各目录的 `题库总解析.json`；若存在 `复核清单.json`，按 ID 合并，并补入主题库已移除的复核题。`pages.json`、URL 编码副本和整页照片不是题内素材，不导入。
- 生成数据位于 `backend/src/database/seeds/versioned-banks.ts`；数量、待复核题号及图片清单位于同目录的 `versioned-banks-report.json`。
- 原始 Markdown 只解析一次，禁止原生 HTML；代码块、行内代码、列表、表格及 `$...$`、`$$...$$` 数学公式在生成时转换。KaTeX 禁用可信命令，解析失败时终止生成。
- 6 张题内 PNG 保存在 `frontend/public/question-banks/pta_V2611/`，由前端静态站点提供。部署时必须同时更新前端和后端。素材不使用本机路径或外链。
- Markdown 正文、引用和代码跟随设置页的中英文字体及题目字号；公式保留 KaTeX 专用字体。前端通过 Nuxt UI Prose 组件呈现引用、行内代码和代码块，代码块支持复制；选项按钮内关闭复制按钮，避免嵌套按钮影响选择。
- 未确定答案的 6 道选择题保留原题型及疑点，答案为空；练习不记录判分或错题，记忆训练跳过。填空及主观题沿用现有系统交互。源答案为推导参考答案，疑点保留在解析中。

重新生成（源文件不必随部署产物分发）：

```powershell
node scripts/import-versioned-banks.mjs "D:/exam_practise_list"
pnpm build
```

## 部署导入

先备份数据库，停止旧后端写入，发布同时包含本次前端静态资源及后端 migration 的构建产物。沿用现有手动 migration 流程：

```powershell
# 源码部署
pnpm db:migrate
```

分发包在产物根目录运行 `node migrate.mjs`。migration `1797811200000-import-versioned-banks` 只插入新增版本题库；旧部署会先执行尚未运行的历史 migration。不要启用 synchronize，也不要重新执行历史 SQL。

完成后启动后端并刷新前端，检查 `/api/question/info` 中 1005、1006、1007 的题数，以及计算思维 A 1-185、1-190、2-70、2-89 的图片和无机化学公式。若使用 PWA，接受新版本更新后检查。

migration 由 TypeORM 记录已执行状态，唯一编号冲突时不覆盖现有数据。回滚前必须先处理这三套题库的学习记录，回滚会主动拒绝删除仍被记录引用的题目。
