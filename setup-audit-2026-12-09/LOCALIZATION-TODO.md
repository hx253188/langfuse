# 汉化项目接力 TODO

> 交接时间：2026-12-15。上一个会话完成批次 1-11，本文件是批次十二+的执行清单。
> 接手前必读：`setup-audit-2026-12-09/I18N-ASSESSMENT.md`（全部规范与踩坑记录）。

## 当前状态快照

- **分支**: `feat/i18n-zh-ui`（26+ 笔提交，已全部提交，未推送）
- **词表**: 14 个命名空间，约 2,400 中文键（en 母本 + zh 手工）
- **质量门**: typecheck 0 / lint 0 / 全量 client 回归 5941 全绿（截至批次十一）
- **git 身份**: 仓库级 mlxyypt-test / mlxyypt-test@users.noreply.github.com（已配置）

## 立即要做（接力第一件事）

1. `git status` 确认工作区干净（仅剩 `?? .agents/skills/.gitignore` 可忽略）
2. `pnpm --filter web run typecheck` → 0 / `pnpm --filter web run lint` → exit 0
3. 跑全量回归：`pnpm --filter web run test-client`（约 5941 通过；2-3 个失败为已知 flaky posthog 测试，隔离跑全绿即非代码问题）
4. 浏览器验证：中文 cookie（`lf_locale=zh`）下主路径应全中文

## 批次十二：剩余页面骨架

- [ ] 网关密钥页专属表格的分页与 Users/Groups 下拉（`GatewayApiKeysTable` 自带实现，未走共享 DataTablePagination——搜 "Rows per page" 定位）
- [ ] GatewaySetupGuide 深配置步骤（CredentialStep/ApiKeyStep/BudgetStep/IngestionStep/TeamInviteStep）
- [ ] 模型价格配置表 tooltip（ModelPriceTooltip / 价格明细 breakdown）
- [ ] 护栏表单对话框（GatewayGuardrailFormDialog，2160 行）与预算深层表单字段
- [ ] API 文档引用长文案（SetupInstructions/GatewayInvitationEmail/GatewaySpendLimitEmail）
- [ ] "New data in ~15 min" 横幅的 "Upgrade your instrumentation..." 附加说明（batch 8 已翻 4 个子句，检查横幅正文是否遗漏）
- [ ] Update 徽章（项目卡片的橙色 Update pill，来自 V4MigrationDelayBadge——batch 8 已翻 title，确认徽章正文）
- [ ] evals 深层（EvaluatorSetupPage 表单字段 / VariableMapping 深层 / TestPanel 深层 / VersionHistory）
- [ ] experiments 深层（steps 表单字段 / 图表条 / 对比视图 / ExperimentItemsTable facet 消费点用 table ns facet.* 键）
- [ ] Settings LLM Connections tab 内容深层、Usage tab 图表区
- [ ] Billing PlanPicker/SpendAlerts/CouponRedemption/BillingUsageChart 深层
- [ ] VerifiedDomainsSettingsTable/AddDomainDialog 等 SSO 子组件
- [ ] components/ 共享件残留约 460 串（分散，随页面批次顺带处理）

## 批次十三+（低频/收尾）

- 各页 help 长说明（Page headerProps.help.description）
- zod 校验文案（monitorAutomationFormSchema 已做工厂+translate 方案 ✓；其他 schema 同模式）
- 错误消息正文（BaseError 消息、`You do not have access...` 类）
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

## 验证命令速查

```bash
pnpm --filter web run typecheck 2>&1 | grep -cE "error TS"   # → 0
pnpm --filter web run lint 2>&1 | tail -1                     # → exit 0
pnpm --filter web run test-client src/i18n 2>&1 | grep "Tests" # → 30 通过
pnpm run format && pnpm run format:check                       # 提交前格式
```
