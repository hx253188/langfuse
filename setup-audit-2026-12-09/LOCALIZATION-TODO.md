# 汉化项目接力 TODO

> 交接时间：2026-12-15。上一个会话完成批次 1-11，本文件是批次十二+的执行清单。
> 接手前必读：`setup-audit-2026-12-09/I18N-ASSESSMENT.md`（全部规范与踩坑记录）。

## 当前状态快照

- **分支**: `feat/i18n-zh-ui`（35+ 笔提交，已全部提交，未推送）
- **词表**: 14 个命名空间，约 2,700 中文键（en 母本 + zh 手工；ai-gateway 825 / settings 376 / evals 352 / experiments 188 / table / traces 等）
- **质量门**: typecheck 0 / lint 0 / 全量 client 回归 5937 通过（4 失败为已知 flaky posthog，复跑全绿；截至批次十二）
- **git 身份**: 仓库级 mlxyypt-test / mlxyypt-test@users.noreply.github.com（已配置）
- **批次十二已完成**：除 `components/` 共享件残留 ~460 串与 Billing 的 PlanPicker/SpendAlerts 外全部收尾；未做浏览器中文主路径人工走查（改动均为既有 i18n 模式下的文案接入，由 20+ 故事测试与 clienttests 覆盖，建议下次起 dev:web 后抽查 AI Gateway / Settings 主路径）

## 立即要做（接力第一件事）

1. `git status` 确认工作区干净（仅剩 `?? .agents/skills/.gitignore` 可忽略）
2. `pnpm --filter web run typecheck` → 0 / `pnpm --filter web run lint` → exit 0
3. 跑全量回归：`pnpm --filter web run test-client`（约 5941 通过；2-3 个失败为已知 flaky posthog 测试，隔离跑全绿即非代码问题）
4. 浏览器验证：中文 cookie（`lf_locale=zh`）下主路径应全中文

## 批次十二：剩余页面骨架

- [x] 网关密钥页专属表格的分页与 Users/Groups 下拉（batch 12a：PaginationBar 接 table ns 全局生效、DataTablePagination 裸 Page/sr-only、GatewaySubjectFilterDropdown 文案走 useGatewayEntityFilter）
- [x] GatewaySetupGuide 深配置步骤（batch 12b：五个步骤 + describeGatewayIngestion 摘要全译）
- [x] 模型价格配置表 tooltip（batch 12c：ModelPriceTooltip 头/分组标签/total/custom + 两个 fn 签名收 t）
- [x] 护栏表单对话框（batch 12d：对话框 2160 行 + DecisionModelGuardrailFields + TestPanel/TestInput 全译，116 键）
- [x] CreateLLMApiKeyForm + OrganizationUsageBreakdown 图表区（batch 12f：schema 工厂化 + 全表单 + unitType 图表系列标签）
- [x] API 文档引用长文案（batch 12g：SetupInstructions 子树全译；**GatewayInvitationEmail/GatewaySpendLimitEmail 不译**——服务端邮件模板在 packages/shared 无 i18n 基建；**build*Instructions 步骤数据不译**——docs 镜像 + Copy for agent 用途，UI 包装文案已全译）
- [x] "New data in ~15 min" 横幅 + Update 徽章——核实已全部翻译（nav ns badge.*，batch 8 已完成，无需改动）
- [x] evals 深层（batch 12h：VariableMappingCard 757 行全译 20 串 + TestSection；EvaluatorSetupPage/TestPanel/VersionHistory 主体经核实此前批次已接，无硬编码残留）
- [x] experiments 深层（batch 12h：对比/基线下拉 + ExperimentItemsTable；steps/图表经核实已接；facet 消费点确认走 table ns `facet.*` zh 专属词表机制，无需新键）
- [x] Settings LLM Connections tab 内容深层（batch 12e：表格列/删除确认/创建更新对话框/项目级连接列表全译，settings ns）
- [x] Billing 深层（batch 12f：CouponRedemptionForm/BillingDiscountCodeButton/BillingUsageChart/Chb 两个 Banner/ScheduleNotification；PlanPicker/SpendAlerts 未动）
- [x] VerifiedDomainsSettingsTable/AddDomainDialog（batch 12f；VerifyDomainDialogController 尚有 ~1 处残留）
- [x] components/ 共享件残留（batch 13d/13f/13g 三轮收尾，实测残余仅 63 个 grep 命中且多为误报/低频； PURE_TRUSTED_IMPORTS 已批加 react-i18next）

## 批次十三+（低频/收尾）

- [x] 第六/七轮（batch 15：dashboard-blocks 全收 +95→325（multi-query 数据层可选 t）、topics 数据层收 t + 8 组件 +25、skills 编辑器页 +10、widgets ~54、traces ~19、experiments ~15、blobstorage ~25；dashboards 325→357、traces 380、experiments 241、settings 843、nav 667。本轮 10 处 typecheck 错误父会话修复：TFunction 误从 react-i18next 导入 ×2、缺绑定 ×4、stories 缺 t 穿参 ×2、hook 未插入 ×2。**search-bar 整目录维持挂起**——SECTION_* 常量被 clienttest 断言+README 契约，需专门一轮）

- [x] 第五轮（batch 14：evals 全量 +96→467 键 22 文件、ai-gateway 二级 +127→942 键 26 文件、ee 全块 +173（billing 取消流/审计日志/外置存储/sso）、in-app-agent 深层（问卷卡/quickAction 66/toolProgress 49）。**managedTemplatesCatalog 95 命中决策不译**——模板经 legacyCompatibilityService 持久化进 DB。本轮 6 处 typecheck 错误由父会话修复（脚本参数错位 t,budget,t ×2 / z.infer 失联 / labelKey 类型过宽 / 2 处缺绑定）

- [x] 各页 help 长说明 + 对话框/配置字段 description 长尾（batch 13a/13b：dashboards 区 7→230 键全收；auth/automations/monitors/organizations/billing PlanPicker+SpendAlerts 全收；共享件 table+63/common+30。**dashboards 区提交后曾报 4 处 hook 依赖告警，已在 86de3f114 修复——fork 报告的 lint 清零不等于全仓清零，提交前必须自己跑 lint**）
- [x] 追踪核心区第二轮（batch 13c：sessions ~47 处 16 文件 / datasets ~37 处 13 文件 / prompts ~41 处 12 文件 / traces ~15 处 4 文件；sessions +53、datasets +56、prompts +47、traces +15 键。**homeWidgetRecipes 决策：不译**——widget 定义持久化进 DB，保存时翻译会固化文本）
- [x] 共享件第二轮（batch 13d：~30 文件，common 37→134、table 73→131、monitors +4；含筛选编辑器/view-preset toast/媒体与 JSON 查看器/CodeMirror 诊断/onboarding 全套/对话框与下拉菜单）
- [x] nav 区第二批（batch 13e：topics 13 文件 + skills 6 文件 + C2 转来的 routes/列可见性/版本菜单/sidebar 通知，nav 70→366）
- [x] 第三轮残余（batch 13f：sessions 视图对话框/错误页全收、traces 删除确认、prompts/datasets 残余；topics 第二梯队 ~90、skills 第二梯队 ~60、groups 全收；sessions +73、traces +2、prompts +8、datasets +12、nav +127、settings +32、common +29、table +3）
- [x] Dropzone.pure/ExpandToggle.pure/DropzoneController.pure 已翻译——**用户已批准** react-i18next 加入 PURE_TRUSTED_IMPORTS（web/oxlint.config.mts，含注释说明）
- [x] 第四轮（batch 13g：annotation-queues 22 文件 ~150 全收、rbac 17 文件全收、groups 零星、错误消息 components+features 客户端文案（evals 21/experiments 4/auth 8/ai-gateway 3）、skills 第三梯队 ~24、topics 第三梯队 ~8；nav +138→631、settings +148→641、in-app-agent +190、evals +13、experiments +4、auth +5、ai-gateway +1。**新事故类型：en defaultValue 弯引号偏离原文导致断言失配——回正为直引号原文**）
- [x] in-app-agent 全套（batch 13g：**决策=新建第 15 个专用 ns**（9df374226），实际 190 键远超预估 56；机器层 utils 4 fn 收 t（getFixedT 模式），quickAction 的 LLM 指令 payload 保持英文（改变 Agent 行为）
- [x] 错误消息正文（batch 13g 完成客户端层：components 区 13f + features 区 13g；服务端抛出的错误保留英文——无服务端 i18n 基建，toast 直达用户但无法本地化，如需多语言应另立方案。**遗留低优先**：ImportPromptsButtonDialogController thrown Error ×5 与 experiments/auth 模块级 zod 常量工厂化（需消费点重构）；auth/lib/expectedAuthErrors.ts 为错误身份比较不可译；Ruff lint 深链技术文案保留）
- [ ] 最终残余（低优先，按量）：SkillEditor 深处剩余 ~30、search-bar ~73（整目录，见上）、in-app-agent lib 层 7 条 t 穿参、evals v2 fns ~14 串穿参 + DecisionModel 编辑器群 ~31 + Rules 小文件 ~25、billing pricingPlans 营销文案 ~22（结构改动大单独评估）、marketoCreditForm/zod 模块常量若干
- [x] zod 校验文案（automations/createLLMConnection/coupon/addDomain/spendAlert/promptName schema 均已工厂化+translate ✓）
- 时间线画布深层 idle 标注（13f 已核查 traces 时间线 idle 变体，无遗漏）
- 搜索语法示例保留英文（查询语法教学，不做）

## 已固化的关键规范（新会话必读）

1. **i18next 27 坑**：`t("ns:含空格键")` 静默失败——必须 `useTranslation("<ns>")` 绑定后无前缀查键
2. **含点号键**会被 keySeparator 拆解 → 专用平键（如 `goTo`）
3. **en 母本手写**（值=英文原文），zh 手工维护，缺失键自动回退 en；**parser 只跑 en**（zh 空值会阻断回退）
4. **en 词表格式**：`oxfmt` 已接管格式化，提交前 `pnpm run format` 会自动处理
5. **husky pre-commit** 跑 `format:check`，CRLF 已全仓修复为 LF（勿再引入）
6. **Prisma 双实例**：若 typecheck 报 auth.ts:669 冲突，重跑 junction 修复命令（见 AUDIT/GUIDE）
7. **flaky 测试清单**：posthog-product-analytics-region（2 个）+ posthog-session-replay-mask（1 个）+ useColumnOrder——隔离跑全绿即非代码问题
8. **Prisma DLL 锁**：重启 dev:web 前必须先按 PID 停旧进程（GUIDE §3）
9. **【batch 12 新增】禁止在汉化流程跑 `pnpm run i18n:extract`**：parser 扫不到动态键/工厂 schema 的调用点，会把手写 en 键整批删除（挪进 `*_old.json`，未跟踪）。加键一律手工（node 脚本按锚点插入或 Edit）。
10. **【batch 12 新增】i18next 27 默认 `returnEmptyString: false`**：en 词表空串按缺失处理，运行时落到 t() 的 defaultValue——这就是 en 空值不阻断英文显示的机制。
11. **【batch 12 新增】Storybook 故事测试已全局固定 en**：`.storybook/vitest.setup.ts` beforeEach 里 `getBrowserI18nInstance().changeLanguage("en")`。原因：browser 单例兜底会读 `navigator.languages`，中文开发机上故事断言英文会挂。clienttest 若断言翻译文本，同样在 beforeAll 固定 en（参照 ModelPriceTooltip 两个 clienttest）。
12. **【batch 12 新增】zh 人称不一致现状**：settings ns 用「你」，ai-gateway ns 用「您」。新键跟随所在 ns 惯例；术语「提供方」已统一为「提供商」（batch 12e）。
13. **【batch 12 新增】TableCard 的 `tableName` prop 是分析/列配置键，不翻译**（如 "Project LLM connections"）。
14. **【batch 13 新增】clienttest 无 I18nProvider 时 plain `useTranslation` 落到未初始化全局实例——t() 返回裸键、不插值、不用 defaultValue**。已修复：`src/__tests__/i18n-client-setup.ts` 注册 browser 单例为默认实例（node-env 项目有 try/catch 兜底），已在 `vitest.client.config.mts` setupFiles 注册。
15. **【batch 13 新增】全量 typecheck 超 600 秒会被前台超时截断，输出截断会伪装"0 错误"；tsc `--incremental` 缓存会假绿**。验证必须跑两次全量或用后台长超时。
16. **【batch 13 新增】fork 批量脚本插桩的两大误伤模式**：①把 `const { t } = useTranslation()` 插进参数解构或不该插的作用域，t() 调用却在更深的子组件域（53 处 "Cannot find name 't'"）；②把 [en, zh] 双语数组同时写进两个词表（12 键，已修 bd823397b）。fork 报告后必须：全量 typecheck ×2 + 扫描词表数组值（`Object.values(d).some(Array.isArray)`）。
17. **【batch 13 新增】oxlint exhaustive-deps 一次只报一个**，修一处出新一处，需多轮迭代到 exit 0。
18. **【batch 13 新增】fork 插 import 到文件头会顶掉 `"use client"` 指令甚至套上括号**（`("use client")`;` 三处，typecheck/lint/clienttest 都不报，只有 dev:web 构建报 Build Error）。验证门必须含指令位置扫描：对含 `use client` 的文件，检查指令行前无非注释语句（node 脚本见本会话）。

## 验证命令速查

```bash
pnpm --filter web run typecheck 2>&1 | grep -cE "error TS"   # → 0
pnpm --filter web run lint 2>&1 | tail -1                     # → exit 0
pnpm --filter web run test-client src/i18n 2>&1 | grep "Tests" # → 30 通过
pnpm run format && pnpm run format:check                       # 提交前格式
```
