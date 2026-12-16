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
- [ ] components/ 共享件残留约 460 串（分散，随页面批次顺带处理）

## 批次十三+（低频/收尾）

- [x] 各页 help 长说明 + 对话框/配置字段 description 长尾（batch 13a/13b：dashboards 区 7→230 键全收；auth/automations/monitors/organizations/billing PlanPicker+SpendAlerts 全收；共享件 table+63/common+30。**dashboards 区提交后曾报 4 处 hook 依赖告警，已在 86de3f114 修复——fork 报告的 lint 清零不等于全仓清零，提交前必须自己跑 lint**）
- [ ] 追踪核心区第二轮（fork A 报告的残留，按量排序）：topics 186、in-app-agent 164、skills 139、sessions 105、datasets 95、search-bar 74、rbac 74、annotation-queues 71、prompts 65、traces 61、groups 50；另有 homeWidgetRecipes 数据层 ~45 条（需先决策保存时翻译固化问题）、DashboardMarkdownEditor toolbar 常量、formulaInputModel 模型层、server/dashboard-router zod 消息（服务端）
- [ ] 共享件第二轮（fork C 截断的 ~28 文件）：fields 件群 7 文件、ControlledFilterBuilderEditor、FilterBuilderDropdown、Dropzone×2、onboarding×4、Organization/ProjectDropdownMenu、CodeJsonViewer、CodeMirrorEditor 校验消息、ConfirmationDialogController、ChatMessages 等；其中 DataTableColumnVisibilityFilter/layouts/routes/TopbarAccount/BatchExportTableButton/deleteButton 需 nav/monitors ns（跨 ns 所有权，注意分工）
- [ ] 错误消息正文（~405 处 grep 口径；先筛掉服务端不可见的，只做 UI 层）
- [x] zod 校验文案（automations/createLLMConnection/coupon/addDomain/spendAlert schema 均已工厂化+translate ✓）
- 时间线画布深层 idle 标注（`Timeline.tsx` 的 `timeline.idle` 已做，检查剩余 idle 变体）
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

## 验证命令速查

```bash
pnpm --filter web run typecheck 2>&1 | grep -cE "error TS"   # → 0
pnpm --filter web run lint 2>&1 | tail -1                     # → exit 0
pnpm --filter web run test-client src/i18n 2>&1 | grep "Tests" # → 30 通过
pnpm run format && pnpm run format:check                       # 提交前格式
```
