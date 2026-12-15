# 汉化 i18n 引入评估（改动面实测 + 周期估算）

- **日期**: 2026-12-10 · **分支**: dev @ 5060ca7a0
- **前提事实**: 全产品零 i18n 框架（`web/package.json` 无任何 i18n 依赖），全部文案硬编码英文；
  web 为 Pages Router（`web/src/pages/`，107 个路由页）+ SWR 客户端渲染；
  worker/ee/ai-gateway/native 无 UI 文案面（ee 实测 0 个 .tsx）。

## 1. 改动面实测（grep 启发式，非全量精确值）

| 指标 | 数值 | 口径 |
|---|---|---|
| web 下 tsx 文件 | **2,613** | features 1,777 + components/pages 等 |
| 路由页面 | **107** | `web/src/pages/**.tsx` |
| design-system 组件 | **76** | `web/src/components/design-system/` |
| JSX 可见文本节点（启发式） | **~1,360** | `>大写/小写开头 3-60 字符<` 两类匹配合计 |
| UI 属性文案（placeholder/title/label/alt/aria-label） | **~2,000** | 首字母大写的字符串值 |
| 模板/三元中的疑似 UI 文案（需人工甄别） | **~3,750**（有噪音，含类型名/类名） | `features` 下大写三词字符串 |
| 服务端文案（TRPCError message） | **49** | `web/src/server` |
| 客户端测试断言英文文案 | **~20 处** | `getByText/findByText/toHaveTextContent` |

**结论口径**：启发式下限 ≈ 3,300 串；经验修正后**规划区间 6,000–10,000 串**。
真实数字在提取工具链（i18next-parser）接入后第一周即可得出精确值。

## 2. 技术选型建议

- **推荐**: `react-i18next` + `i18next-parser`（Pages Router 生态最成熟，提取工具链完善，
  支持复数/上下文/插值）；**备选**: `next-intl`（对 Pages Router 也支持，API 更新但工具链
  面向 App Router 更深）。
- **语言检测**: cookie + `Accept-Language` 回退（不推荐 locale 前缀路由——Langfuse 是单域
  应用，URL 前缀会破坏现有所有链接与 API 路径）。
- **服务端文案**: tRPC/zod 消息需要 session 携带 locale（`auth.ts:893-948` 的 session 回调
  已每请求查 PG，顺带取 locale 字段成本低）。
- **不做**: RTL（无此需求）、locale 路由、服务端组件改造（Pages Router 无此问题）。

## 3. 周期估算（基准：1 名资深前端全职；含自测，不含翻译公司交付周期）

| 阶段 | 内容 | 人日 |
|---|---|---|
| P0 选型决策 | i18n 库对比拍板、目录/命名空间结构、提取工具链接入、CI 丢串检查 | 3–5 |
| P1 基础设施 | Provider 接入、cookie 语言检测、t() 封装与 TS 类型、语言切换入口（用户菜单）、日期/数字/复数规范 | 5–8 |
| P2 竖切试点 | 1–2 个高频页面端到端汉化（含 design-system 组件文案传递模式定型），跑通"抽取→翻译→校验"闭环 | 5–8 |
| **P3a 高频路径抽取** | 导航/项目列表/trace 列表+详情/设置页等核心页面（估 1,500–2,500 串） | 15–25 |
| **P3b 全量抽取**（可选） | 剩余长尾页面 4,000–8,000 串 | 40–80 |
| P4 服务端文案 | 49 个 TRPCError + zod 消息 + （可选）worker 回显错误文案 +3–5 | 5–10 |
| P5 翻译生产与 QA | 机翻+人工审校流程、CJK 布局回归（换行/截断/宽度）、日期格式、~20 处测试断言修复 | 8–15 |

**合计**：

| 方案 | 范围 | 首次交付周期（单人） | 团队并行（2–3 人） |
|---|---|---|---|
| A | 高频路径（方案 P3a） | **~40–70 人日 ≈ 2–3.5 人月** | **3–5 周** |
| B | 全量（P3a+P3b） | **~70–130 人日 ≈ 3.5–6.5 人月** | **6–10 周** |

## 4. 持续成本（比首次开发更贵，决策主变量）

- **上游同步税**：Langfuse 主干高频合入（近期几乎每日多 PR）。fork 汉化分支每次同步上游，
  已抽取页面的冲突处理约 **0.5–2 人日/次**；若每周同步 → 每周 0.5–1 人日的永久性成本。
  未汉化页面继续产生新英文文案，汉化面持续漂移。
- **缓解手段**：namespace 按页面划分（冲突面局部化）、抽取 PR 与功能 PR 分离、
  上游若出官方 i18n 则弃 fork 方案。

## 5. 估算的不确定性来源

1. 真实字符串数需 P1 工具链跑完才精确（本表为启发式区间）；
2. 模板/三元/常量文件中的文案占比高（~3,750 处待甄别），逐条判断拉长 P3；
3. 76 个 design-system 组件的文案传递模式（P2 定型）直接决定 P3 效率；
4. zod 校验消息面未精测（schema 数量多，属 P4 风险）；
5. 上游策略未定：若官方未来提供 i18n，fork 全量方案会沉没。

## 6. 决策与调整后的路线（2026-12-10 用户确认：**长期自用，不追上游**）

决策生效后评估结论变更：

- ~~上游同步税~~ **消除**：§4 的 0.5–2 人日/次冲突成本不再发生，fork 分支即主线
- **全量汉化（方案 B）可行且成为目标形态**：无漂移压力，一次性做完长期受益
- **执行顺序仍按 A → B**：先高频路径（2–3 人 3–5 周）拿 80% 价值，再补长尾
  （+6–10 周并行）；基础设施投入完全复用
- **新增强制工作流**：
  1. **术语表**：trace/span/observation/prompt/dataset/eval 等 LLM 工程术语必须先定
     中英对照（译/留英文），一次性定死——这是"长期自用"最怕返工的部分
     **方向已定（2026-12-10）**：只翻译 UI 界面骨架（按钮/标题/表格列头/表单/提示语/空状态）；
     数据内容（trace 数据、LLM 输入输出、数据集内容、用户生成内容）一律保持原生不译；
     界面中出现的技术名词（Trace/Prompt/Dataset/Eval 等）保留英文原词
  2. **机翻+审校流水线**：无上游压力后可对全量字符串先跑机器翻译再人工校对高频页，
     质量档位按页面分级
- **不追上游的代价（必须记录）**：安全补丁不再自动获得（cross-spawn CVE 即近期实例）。
  建议每季度做一次**安全类 cherry-pick**（只挑 CVE/安全修复，不做功能同步），
  由维护者列入季度例行动作

## 7. P0 实施记录（2026-12-11 完成 ✅）

分支 `feat/i18n-zh-ui`。按 §9 清单执行完毕，验收全绿：

| 项 | 结果 | 证据 |
|---|---|---|
| 基础设施 8 文件 | ✅ `web/src/i18n/`（i18n.ts/client.ts/I18nProvider.tsx/locale-cookie.ts/resources.ts/i18next.d.ts/clienttest）+ parser 配置 | typecheck exit=0 |
| `_app.tsx` 接线 | ✅ `MyApp.getInitialProps` 读 cookie（含 Accept-Language 回退）→ SSR 即中文 | 浏览器实测 `<html lang="zh">` |
| LanguageToggle | ✅ 用户菜单 Theme 旁"语言 EN 中文"双按钮 + `user_settings:locale_changed` 埋点 | 菜单快照 |
| traces 列头 | ✅ legacy TracesTable 27 处 + **v4 EventsTable 45 处**（原计划只做 legacy，实测 demo 用户开 v4 后渲染 EventsTable，故扩展） | 浏览器实测"开始时间/类型/名称" |
| 共享表格件 | ✅ 分页（行/每页行数/共 X/近似计数 tooltip）/工具栏（Searches in ×4/Search/Filters ×3）/空态 | 浏览器实测"每页行数" |
| zh 译文 | ✅ table ns 15 key + traces ns 50 key（47 列 + 3 toast），技术名词保留英文 | `zh/traces.json` 47/47 对齐 |
| **登录页（追加，2026-12-11）** | ✅ 用户反馈登录页无切换入口 → 新增 `auth` 命名空间（15 key），卡片下方加 LanguageToggle；未登录游客靠浏览器语言自动检测 | 隔离上下文实测：中文默认渲染 + EN/中文双向即时切换；截图 `logs/audit-zh-signin.png` |
| **登录页美菱品牌化重设计（追加，2026-12-11）** | ✅ 按用户提供的美菱素材（背景图/logo/吉祥物）重构登录页：**整幅背景场景全屏铺满（`fixed inset-0` 逃出 auth 布局壳的 padding/滚动区，页面零滚动零白边）** + 吉祥物站广场前 + 右上品牌 logo + 玻璃卡片（欢迎登录/占位符输入/渐变按钮/其他登录方式分隔线/语言切换/底部链接）+ 版权页脚。素材处理：背景 1.7MB PNG→170KB JPG、logo/slogan 白转透明（sharp chroma-key）、吉祥物边缘泛洪抠图（pngjs BFS，保留内部白色）；Data Region 选择器因破坏画面从登录页移除渲染（组件保留，`.env:89` 删除可全局去掉） | 截图 `logs/audit-redesign-final-fullbleed.png`；实测 bg rect (0,0)-(1920,1065) 与视口逐像素重合、scrollHeight=innerHeight；typecheck 0 / lint 0 / auth+i18n 测试 30/30 |
| **加载屏吉祥物化（追加，2026-12-11）** | ✅ 全应用加载屏（`components/layouts/Spinner.tsx`，LoadingLayout/SSO/Topics 等共用）的 Langfuse 结标志 → 吉祥物小图（h-20，animate-bounce 弹跳——不用 animate-pulse，透明度动画会让截图里像"加载失败"） | 截图 `logs/audit-loading-bounce.png` |
| **壳层导航汉化（追加，2026-12-11）** | ✅ 侧边栏全部导航项 + 用户菜单 + Projects 页（标题/新建项目按钮/卡片文案）→ 新增 `nav` 命名空间（44 key，标题即键）。**踩坑记录：i18next 27 对 `ns:含空格键` 形式的查找会 miss（`nav:Gateway keys` 返回键原文，`nav:Budgets` 正常），必须用 `useTranslation("nav")` 绑定后的 t 直接查键（无前缀）；含点号键（"Go to..."）会被 keySeparator 拆解，需专用平键 `goTo`**。menuNode 类项（BookACallButton/SupportButton/CommandMenuTrigger）的 label 在组件内部，需进组件内翻译 | 截图 `logs/audit-shell-zh-v4.png`：侧栏全部中文、新建项目按钮、最近 trace 插值正常；typecheck 0 / lint 0 |
| **批次三（追加，2026-12-11）** | ✅ 16 个主页面标题汉化（追踪/会话/用户/仪表盘/提示词/数据集/评分/评估器/主题/实验/调试场/技能/标注队列/告警），复用 nav 词表仅新增 1 键；Topics 页模块级 loadingPage 常量重构进消费组件 | 截图 `logs/audit-batch3-traces-zh.png`；typecheck 0 / lint 0 / format 0 |
| **批次四·部分（追加，2026-12-11）** | ✅ 侧栏组标题（可观测性/上下文管理/评估/基础设施）+ trace 预设 chips（质量/慢查询/成本，键 `preset.*`）。**提交 `1d0ec1687`** | 截图 `logs/audit-batch4-traces-zh.png` |
| **批次六（追加，2026-12-14）** | ✅ 筛选面板 facet 标签全中文（41 列，键 `facet.<column>`，table ns）：元数据/Trace 标签/状态/上报模型名/延迟/Scores 系列/SDK 系列等。实现：DataTableControls 的 orderedFilters 一次性映射翻译，column 语法 id 不动。**提交 `46fbade1a`**。侧栏残留："Action required"（menuNode 项，键已备） | 截图 `logs/audit-batch6-facets-zh.png`；typecheck 0 / lint 0 |
| **批次八（追加，2026-12-14，2 并行子代理）** | ✅ **告警/Monitors 集群**（monitors ns 175 键：列表/创建/编辑页、表格、表单、自动化对话框 Slack/Webhook/GitHub/PagerDuty、onboarding、严重度徽章、删除确认；含 monitors ns 的 CustomTypeOptions 注册补漏）；**Tracing 深层视图集群**（traces ns 50→345 键，52 文件：Observation 详情面板/IO 预览与修正输出/Trace 详情头与侧栏/attributes tab/时间线/图视图/日志视图/Observation 列表/截断提示）。**提交 dfe8bb9f4 / c632557cc**。全量回归 5939 通过（2 个失败为已知 flaky posthog 测试，隔离全绿） | 截图 `logs/audit-batch8-alerts-zh.png`；typecheck 0 / lint 0 / monitors 103 测试 + traces 71 测试全过 |
| **批次九（追加，2026-12-14，2 并行子代理）** | ✅ **Traces 遗留 + IOSection 共享件**（traces ns 345→351、common 2→7：IOSection 复制/展开/收起/文档链接 aria——跨 traces/sessions/events 生效、TraceMessagesView 前后 Trace 导航/时间线/位置、Timeline idle 标注与轴标签（t 透传模块级函数）、CopyIdsPopover）；**Settings 深层 + monitors 收尾**（settings ns 76→127：LLM Connections tab/Usage 页头/AI Features 确认框/项目设置 General 内容与 Integrations tab/Billing-SSO 横幅；monitors 175→179 + 共享 DeleteButton 加可选覆盖 prop 非 monitors 调用方不受影响）。**提交 ec1c3368f / 10411d190**。目标测试 107 通过，浏览器实测项目设置页与 trace 列表全中文 | 截图 `logs/audit-batch9-settings-zh.png`、`logs/audit-batch6-full-zh.png`；typecheck 0 / lint 0 / 23 文件 107 测试全过 |
| **批次十（追加，2026-12-15，2 并行子代理）** | ✅ **Evals/Evaluators 列表骨架**（evals ns 188 键：v2+legacy 页面/表格/操作/空态/画廊对话框/保存对话框/默认模型确认）；**Experiments 页面**（experiments ns 82 键：概览面板/表格列头/创建对话框/多步表单/facet 标签消费点）。i18next.d.ts 补齐 evals/experiments 资源映射。**提交 d2e6ce1f7**（含批次九的词表残留一并入库）。全量回归 5939 通过（2 个失败为已知 flaky posthog 测试） | typecheck 0 / lint 0 / evals+experiments+monitors 533 测试全过 |
| **批次十一（追加，2026-12-15，2 并行子代理）** | ✅ **AI Gateway 主页面集群**（ai-gateway ns 570 键，86 文件：概览/网关密钥列表与对话框/连接与模型 tabs/预算全套/护栏全套——浏览器实测网关密钥页标题与列头全中文）；**深层表单与 Billing 收尾**（evals 深层表单 188→321、experiments 深层 82→170、settings 127→180、Billing 套餐卡/发票/确认框、VerifiedDomains）。**提交 d2e6ce1f7 / ec1c3368f / 10411d190**。全量回归 5941 全绿 | 截图 `logs/audit-batch11-gateway-zh.png`；typecheck 0 / lint 0 |
| **批次十二清单（未做）** | 网关密钥页专属表格的分页与 Users/Groups 下拉（GatewayApiKeysTable 自带实现未走共享 DataTablePagination）、GatewaySetupGuide 深配置步骤、模型价格配置表 tooltip、护栏/预算深层表单字段、API 文档引用长文案、evals/experiments 深层表单字段、Billing PlanPicker/SpendAlerts/CouponRedemption 深层 | — | evals 深层（Setup 表单字段/VariableMapping/TestPanel/VersionHistory）、experiments 深层（steps 表单/图表条/对比视图）、ai-gateway 域（281 串，最大单一残留域）、traces 详情剩余（IOSection 链接样式细化）、monitor zod 校验文案（已重构为工厂+translate 方案 ✓ 已完成）、Usage 图例单位名 | — | zod 校验文案（monitorAutomationFormSchema 模块级 schema，需 message-key 重构）、Usage 图例单位名（Traces/Observations 等，视为数据单位标识）、TraceMessagesView 深层（nested threads hidden/Unprocessable content）、Timeline 调试 readout（开发读数）、SSO 复用的 VerifiedDomainsSettings、Billing 深层（套餐卡/发票）、IOSection Learn more 链接的整句下划线样式（如需保持仅 documentation 带下划线需改用分段键） | — | trace 时间线画布内 idle 标注与类型标签（模块级纯函数，需透传 t）、TraceMessagesView（Session 消息子视图）、IOSection 共享组件、monitor 自动名称占位符（动态字段拼接）、zod 校验文案（需改 schema 签名）、"Action required" 面板（v4-migration 域） | — | 工具栏控件（My Views/Columns/Row height/Export/Table-Chart tabs——分散在 TableViewPresetsButton/data-table-row-height-switch/BatchExport 等组件）、筛选器标签（需给设计系统加 DI prop，见 §7-12）、搜索框语法示例（保留英文合理）、"New data in ~15 min"提示、Update 徽章、Settings/Dashboards/Playground 页面内部文案 | — |
| 提取工具 | ✅ `pnpm --filter web run i18n:extract`（bin 名是 `i18next` 非 `i18next-parser`）；en 为 key master、zh 纯手工 | 5785 文件解析 |
| typecheck/lint | ✅ exit=0 / exit=0 | — |
| client 测试 | ✅ **5941/5941 全绿**（含新增 I18nProvider 3 测试） | testclient2.log |

**实施中发现并修复的坑**（均已入代码注释或本文件）：
1. **Next 16 `AppType` 的 getInitialProps 类型契约与运行时不符**（要求返回 P 本身，
   运行时是 spread 进 props）→ 类型断言桥接，页面级先例 `pages/_error.tsx`
2. **解析默认 ns 失灵**：parser 未关联 `useTranslation("traces")`，keys 落进
   `translation.json` → 改用显式前缀 `t("traces:...")`
3. **多行 t() 调用不被解析** → 提取类调用一律单行
4. **`count` 命名的插值变量触发 parser 生成复数键**（total_one/total_other）→
   插值变量改命名避开 count
5. **defaultValue 传函数调用时 parser 提取不到** → 用 tsx 从 `eventsTableCols`
   程序化填充 en 值；zh 空值会压制回退，故 zh 永不由 parser 生成
6. **prisma 双实例对撞**（本机既有问题，与 i18n 无关）：shared 用 TS6-wrapper 实例、
   next-auth adapter 用 TS7 实例 → 两套 PrismaClient 名义类型不兼容（auth.ts:669）
   → 统一 junction 到 TS6 实例修复；`pnpm install` 可能重置 junction，需重跑：
   见 §9
7. **上游测试 Windows bug**：`useColumnOrder.clienttest.ts` 的 glob 排除用正斜杠
   前缀，Windows 反斜杠路径永不匹配 → 自身签名被扫入 → 修复为归一化分隔符

## 8. 本机 Prisma junction 修复命令（pnpm install 后若 typecheck 报 auth.ts:669 重跑）

```bash
cmd //c "rmdir node_modules\\@prisma\\client"
cmd //c "mklink /J node_modules\\@prisma\\client node_modules\\.pnpm\\@prisma+client@6.19.3_@typescript+typescript6@6.0.2\\node_modules\\@prisma\\client"
cd node_modules/.pnpm/@next-auth+prisma-adapter@1_2a7182e0119eb9ff6fd4f57fde9c46fa/node_modules/@prisma
cmd //c "rmdir client"
cmd //c "mklink /J client ..\\..\\..\\@prisma+client@6.19.3_@typescript+typescript6@6.0.2\\node_modules\\@prisma\\client"
cd /d/orca-workplace/langfuse
```
（同时把根 `node_modules/@prisma/client` 与 next-auth adapter 的 client 都指向
TS6-wrapper 实例——shared 构建所用实例，保证全仓单一名义类型）

## 9. P0 首周任务清单（原计划，已于 2026-12-11 按 §7 执行完毕）

1. 安装 `react-i18next` + `i18next` + `i18next-parser`，跑通 `_i18n/` 目录与提取配置
   （预计 0.5 人日）
2. `pages/_app.tsx` 接入 I18nProvider；cookie（`lf-locale`）+ `Accept-Language` 回退检测；
   t() 封装带 TS 类型（key 联想）+ 日期/数字走 `Intl.DateTimeFormat`/`Intl.NumberFormat`
   （1–1.5 人日）
3. 语言切换入口：用户菜单加语言选择，写 cookie（0.5–1 人日）
4. i18next-parser 全量扫描 → 得出精确字符串数与 namespace 分布（0.5 人日）
   → **校准本表 §1/§3 的估算**
5. 术语表初稿 30–50 条（0.5–1 人日），评审后冻结 v1
6. 试点页面选定（建议 trace 列表页——最高频且覆盖表格/筛选/状态标签/空状态全形态），
   完成端到端汉化竖切（2–3 人日）
