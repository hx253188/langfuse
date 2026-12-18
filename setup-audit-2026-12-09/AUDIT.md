# Langfuse 方式 C 开发环境补齐 — 执行审计

**状态: ✅ 5 步全部完成**（2026-12-09 收敛，最终工作区状态见文末）

**📖 操作手册见同目录 [GUIDE.md](GUIDE.md)** —— 本次全部踩坑与解法的可执行版，日常操作优先看它。
**🏛 架构梳理见同目录 [ARCHITECTURE.md](ARCHITECTURE.md)** —— 系统全景/状态分析/水平扩展/瓶颈的代码证据版（2026-12-10，全部结论带 file:line）。

- **日期**: 2026-12-09
- **仓库**: D:\orca-workplace\langfuse（分支 `dev`，commit `5060ca7a0`）
- **目标**: 补齐混合开发模式（docker-compose.dev.yml 基础设施 + 本机 pnpm dev）所需环境
- **日志目录**: `setup-audit-2026-12-09/logs/`（每步完整原始输出）

## 0. 初始环境快照（logs/00-env-snapshot.txt）

| 项 | 执行前 | 执行后 |
|---|---|---|
| node | v24.22.3（nvm4w 管理） | v26.14.0 |
| pnpm | 不在 PATH | 12.23.0（/c/nvm4w/nodejs/pnpm） |
| .env / .env.test | 未复制 | 已复制 |
| node_modules | 不存在 | 安装中 → 结果见第 4 步 |
| 基础设施容器 | 未创建 | 启动中 → 结果见第 5 步 |
| docker | 29.10.1 + Compose v5.8.1（不变） | — |

## 1. Node 26.14.0 安装与切换 ✅

- 命令: `nvm install 26.14.0`（logs/01-nvm-install.txt）
  - 结果: `Installation complete.`
- 命令: `nvm use 26.14.0`（logs/01b-nvm-use.txt）
  - 结果: `Now using node v26.14.0 (64-bit)`，验证 `node -v` → `v26.14.0`
  - 备注: 无需管理员权限即完成 symlink 切换

## 2. pnpm 12.23.0 安装 ✅（一次回退调整）

- 尝试 1: `corepack enable` → **失败**，Node 26 已不再内置 corepack（Node 25 起从发行版移除）
- 尝试 2（回退方案）: `npm i -g pnpm@12.23.0`（logs/02b-npm-pnpm.txt）
  - 结果: `pnpm -v` → `12.23.0`，路径 `/c/nvm4w/nodejs/pnpm`
  - 备注: 装在 nvm4w 的 node 26 目录内，切回其他 node 版本时需重装/重启用

## 3. env 文件复制 ✅

- 命令: `cp .env.dev.example .env` → 530 行
- 命令: `cp .env.test.example .env.test` → 14 行
- 均为仓库默认开发值（postgres/clickhouse/minio/redis 默认口令），仅本机使用

## 4. pnpm install ⚠️ 部分完成 → 修复中

- 命令: `pnpm install`（logs/04-pnpm-install.txt，后台任务 bpq3u98jh）
- 依赖本身**全部装完**（`node_modules/.pnpm` 共 1981 个包），但整体以失败结束（`ERR_PNPM_EXECUTOR_LIFECYCLE_SCRIPT_FAILED`），原因有两层：

  **4a. root postinstall 符号链接 EPERM（已解决）**
  - 仓库把根 `AGENTS.md` 登记为 git 符号链接（mode 120000，指向 `.agents/AGENTS.md`）
  - `scripts/agents/sync-agent-shims.mjs` 在 rmSync 删除旧文件后调用 `symlinkSync` 抛出：
    `EPERM -4048, syscall: 'symlink', path: '.agents\AGENTS.md', dest: 'D:\orca-workplace\langfuse\AGENTS.md'`
  - 根因: Windows 创建文件符号链接需要**开发者模式**（本机注册表 `AllowDevelopmentWithoutDevLicense = 0`）
  - 副作用: 首次失败时 `AGENTS.md` 被删除（rmSync 已执行、symlinkSync 抛错）→ 已用 `git restore AGENTS.md` 恢复为文本文件形态
  - 处置: **用户已手动开启开发者模式**（注册表 `AllowDevelopmentWithoutDevLicense` 验证 = 1），
    重跑 `pnpm install` 成功（logs/04b-pnpm-install-retry.txt）: `Done in 18s`，exit 0，
    `AGENTS.md -> .agents/AGENTS.md` 符号链接创建成功，husky prepare 完成

  **4b. pnpm 12 的 agent skills 审批机制（已解决）**
  - pnpm 12.23 首次安装发现 `@clickhouse/client` 包携带 agent skills，暂停并要求批准
  - `pnpm approve --all` 第一次运行被文件锁打断（os error 32，疑似杀软/索引器临时占用），但权限记录已写入；第二次运行确认 `There are no packages awaiting approval`
  - 产生的工作区变化（**有意保留**，重跑 install 不再询问）:
    - `pnpm-workspace.yaml` +3 行: `permissions: '@clickhouse/client': {skills: true}`（跟踪文件，提交前可丢弃/或作为上游改进候选）
    - 新增未跟踪目录 `.agents/skills/clickhouse-js-node-{coding,rowbinary}/`（@clickhouse/client 解包出的技能文件）

## 5. 基础设施容器启动 ✅

- 命令: `docker compose -f ./docker-compose.dev.yml up -d --wait`（logs/05-infra-up.txt，后台任务 bfu8ys0ph，exit 0）
- 验证（docker ps）:
  ```
  langfuse-clickhouse   Up (healthy)
  langfuse-postgres     Up (healthy)
  langfuse-minio        Up (healthy)
  langfuse-redis        Up
  ```
- 说明: redis 无 healthcheck 定义故只显示 Up；四件套已就绪，端口 5432/6379/8123/9000/9090/9091 已映射到 127.0.0.1

## 期间的工作区保全动作（审计留痕）

| 动作 | 命令 | 说明 |
|---|---|---|
| 恢复 AGENTS.md | `git restore AGENTS.md` | 修复 4a 副作用 |
| 恢复 cursor 配置 | `git restore .cursor/environment.json` | 仅行尾符变化（CRLF 噪音），无实际内容差异 |
| 保留权限记录 | — | 见 4b，有意保留 |

## 后续待办（不在本次 5 步内）

1. 数据库迁移: `pnpm --filter=shared run db:reset` + `ch:reset`（或 `pnpm run dx` 一条龙，注意首次会失败一次属正常）
2. 可选示例数据: `pnpm run db:seed:examples`
3. 启动: `pnpm run dev:web`（worker 需 Rust 工具链，本机暂缺，见前述三选项）

## 迁移与种子执行记录（2026-12-09 下午）

### 6. Postgres 迁移 + seed ✅

- `db:reset` 触发 Prisma 的 AI-agent 防护（要求用户明示同意）→ 以用户回复"执行"作为
  `PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION` 凭据重跑通过
- 数百个 migration 全部应用；seed 脚本曾因 cross-spawn bug 失败（见 7），修复后补跑成功
- 验证: `users=2, organizations=1, projects=2`（logs/06、07）

### 7. cross-spawn 7.1.1 Windows 回归（已修复）✅

- 症状: `dotenv -- <bin>` 链路中 `.cmd` shim 的 `%~dp0` 被置为**当前目录**而非脚本自身目录
  → `tsx` 解析成 `packages\tsx\...`、`next` 解析成 `langfuse\next\...`（均不存在）
- 根因: cross-spawn 7.1.1（2026-11-28 安全修复 GHSA-w3gc-668g-rf8f）引入回归，
  7.1.2（次日）修复"Batch files are now run by the path they resolved to"
- 修复: `pnpm update cross-spawn -r` → dotenv-cli 的 cross-spawn 7.1.1 → 7.1.2（logs/04b 后续）
  （副作用: pnpm-workspace.yaml `minimumReleaseAgeExclude` 里的 `cross-spawn@7.1.1` 一行被顺带移除，7.1.2 已可用属合理）
- 影响面: 所有 `dotenv -e ... -- <bin>` 脚本（web/worker dev、db、seed 等）

### 8. ClickHouse 迁移（绕过两个 Windows 兼容问题后成功）✅

- **golang-migrate 缺失**: 官方无新版 Windows 资产 → 下载 v4.18.1 `migrate.windows-amd64.zip`
  （SHA256 与官方 sha256sum.txt 一致）→ 装入 `C:\Users\Lenovo\bin`（已在 PATH）
- **MSYS/POSIX 路径**: up.sh 用 Git Bash `pwd` 生成 `file:///d/...`，原生 migrate.exe 不识别
  → 手动复刻脚本调用: `node prepare-migrations.mjs render` + `cygpath -m` 转换 + `file://C:/...`
  （两斜杠形式；三斜杠 `file:///C:/` 在 Windows 上报路径语法错误）
- 61 个迁移全部应用（logs/08）

### 9. CRLF 行尾问题（已修复）✅

- 渲染器校验 `\}\n$` 失败: `core.autocrlf=true` 且仓库无 .gitattributes → 检出为 CRLF
- 修复: 仓库级 `git config core.autocrlf input` + 强制重检出 `clickhouse/migrations/canonical`
- 注意: 这是仓库本地配置；上游无 .gitattributes 属可提交的改进候选

### 10. ch:seed / ch:dev-tables / otel-shadow ✅

- `ch:seed`（官方脚本，cross-spawn 修复后）✅ gateway 预算数据 17258 条
- `ch:dev-tables` 需要 `clickhouse` 客户端二进制（官方无 Windows 版）→ 建 shim
  `C:\Users\Lenovo\bin\clickhouse` 转发到 `docker exec langfuse-clickhouse clickhouse` ✅
- otel-shadow 表: shim 内容器 cwd 不含宿主路径 → `docker cp` 脚本进容器后执行（注意
  Git Bash 会改写 /tmp 参数，需 `MSYS_NO_PATHCONV=1`）✅

### 11. examples 种子 ✅

- `pnpm exec dotenv -e ../../.env -- tsx scripts/seeder/seed-postgres.ts --environment examples`
  （等效官方 db:seed:examples）✅ dataset `version-perf-test` 1114 行
- demo 项目即 CONTRIBUTING 中的 `demo@langfuse.com` / `password`

### 12. npx 在本机不可用 → 共享包脚本补丁（本地改动，PR 前剔除）⚠️

- `npx prisma ...` 在本机稳定复现: shim 以 cwd 为 `%~dp0` 执行 → `packages\prisma\build\index.js` 不存在
- npm 12.2.3 升级后依旧（npm 内部无 cross-spawn，机制在 npm exec/Node 26 spawn 层面，未继续深挖）
- **补丁**: `packages/shared/package.json` 7 个脚本 `npx prisma` → `pnpm exec prisma`
  （db:migrate/db:push/db:deploy/db:seed/db:generate/db:seed:examples/db:seed:load；
  上游 db:reset 已是 pnpm exec，方向一致）
- 此改动属于本地 Windows 兼容补丁，**提交 PR 前需剔除**（或作为上游 Windows 支持改进提交）

### 13. shared/ee 构建产物 ✅

- Prisma Client 生成（pnpm exec prisma generate）✅
- `pnpm --filter=@langfuse/shared run build`、`--filter=@langfuse/ee run build`（纯 tsc）✅
  dist/src/index.js 均生成；绕过 turbo 的原因: turbo 的 build 依赖 db:generate 脚本（原 npx 版）

### 14. dev:web 启动 ✅

- `pnpm run dev:web` → `web:dev: ✓ Ready in 3.4s`（logs/13，后台任务持续运行）
- 冒烟测试:
  - `GET /api/public/health` → 200，`{"status":"OK","version":"4.95.0"}`（连 Postgres/ClickHouse/Redis 全通）
  - `GET /` → 200
- 登录: http://localhost:3000 ，`demo@langfuse.com` / `password`

## 最终结论

**方式 C 开发环境完全可用**。本地改动清单（提交 PR 前剔除或单独提交）:
- `pnpm-workspace.yaml`（pnpm skills 权限记录，3 行）
- `packages/shared/package.json`（7 个脚本 npx → pnpm exec，Windows 兼容补丁）
- 仓库 git 配置 `core.autocrlf=input`（不进工作区）
- 未跟踪: `.agents/skills/.gitignore`（pnpm 生成）、`setup-audit-2026-12-09/`（本审计）

## 已知运维注意事项（Windows）

- **重启 dev:web 前必须先停旧进程**: 运行中的 Next.js 会锁住 Prisma query engine
  `query_engine-windows.dll.node`，turbo dev 的前置任务 db:generate 替换该 DLL 时会
  EPERM 失败。停止方式: `netstat -ano | findstr :3000` 找 PID → `taskkill /PID <pid> /F`。
- 被后台任务管理器"停止"的 dev:web 只杀了外层 shell，node 子进程会存活继续服务（本次
  PID 39584 即此情况）。dev server 现以分离进程运行（日志: logs/dev-web.log）。

## 15. AI Gateway 部署（2026-12-09 晚）✅

- **结论**: 官方镜像 `docker.langfuse.com/langfuse/ai-gateway:4` 已运行，health OK，
  `gateway connected to web`，inference_enabled=true，带 --restart unless-stopped
- 容器配置: --network langfuse-network，3031 端口，web URL=http://host.docker.internal:3000
  （plain HTTP 需 `LANGFUSE_AI_GATEWAY_ALLOW_HTTP_WEB_URL=true`），redis=langfuse-redis，
  LISTEN_ADDRESS=0.0.0.0:3031（容器默认 8080，需显式设置）
- 密钥: SERVICE_KEY（openssl rand -hex 32）+ ES256 P-256 JWT 私钥，已写入根 `.env`
  （web 读取后自动开启 gateway 模式，已重启生效）
- **源码构建踩坑记录**（镜像 ai-gateway:dev 构建仍在后台，用于 SWR 推送）:
  1. Docker 29 构建器内直连 static.rust-lang.org 会卡死（39 分钟零进展）；主机直连 1.1MB/s
  2. `--build-arg HTTPS_PROXY=http://host.docker.internal:7897` 可用但曾被误判——判断
     生效与否以 netstat 中 com.docker.backend → 7897 的 ESTABLISHED 连接为准（用 mihomo
     时 ~4MB/s）
  3. `--network=host` 不可用: Docker VM 的 127.0.0.1 ≠ Windows 回环（mihomo 只听
     Windows loopback）→ Connection refused
  4. 后台任务 cwd 与主会话 cwd 不联动——docker build 必须显式 `cd /d/orca-workplace/langfuse`
  5. `pnpm exec` 对含换行/复杂引号的 -e 参数会因 .cmd shim 转义失败 → 用 node
     `--env-file` 直连
  6. **最终解法**: Dockerfile 一行本地补丁（static.rust-lang.org → mirrors.ustc.edu.cn/rust-static，
     PR 前剔除）+ 直连构建 → `BUILD_EXIT=0`，镜像 `ai-gateway:dev`(108MB) 冒烟通过
     （health ok）。日志: logs/16e-gateway-build-ustc.txt

## 16. worker 容器补齐（2026-12-10）✅

- **背景**: 本机无 Rust 工具链（rustup/MSVC 均缺），`pnpm dev:worker` 无法运行；worker 入口
  静态 `import { hello, initTelemetry } from "@langfuse/native"`（worker/src/initialize.ts:4），
  无 JS 回退 → 摄入链路在 worker 处断开，事件停在 Redis 队列不落 CH
- **方案**: 官方镜像 `docker.langfuse.com/langfuse/langfuse-worker:4` 容器接入 langfuse-network。
  版本兼容已验证: `git diff 240e2d083..5060ca7a0` 迁移改动为 0（v4.95.0 与本地 dev 检出 schema 一致）
- **启动脚本**: `setup-audit-2026-12-09/start-worker.sh`（幂等）。要点:
  - 从 `.env` 白名单提取 worker 变量（纯文本解析不做 shell 展开，跳过多行 PEM——
    docker `--env-file` 不支持多行值，直接全量导出会因 gateway JWT 私钥报错）
  - 主机地址→容器网络地址: `DATABASE_URL→langfuse-postgres`、`CLICKHOUSE_URL→langfuse-clickhouse:8123`、
    `REDIS_HOST→langfuse-redis`、三个 S3 `ENDPOINT→langfuse-minio:9000`（容器内端口 9000，
    宿主映射才是 9090）
- **验证**: 全部队列消费者启动（日志 `executor started: true`），`/api/health` → ok；
  **端到端实测**: `POST /api/public/ingestion`（种子 key `pk-lf-1234567890`/`sk-lf-1234567890`，
  定义于 seeder utils/postgres-seed-constants.ts）→ HTTP 207 / event 201 → 约 10s 后
  trace 在 CH 可查（count=1）。worker 日志确认 `ClickhouseWriter. Max interval: 1000 ms,
  Max batch size: 1000`
- **遗留**: 改 worker/native 代码仍需 rustup + MSVC Build Tools（~2-4GB，未装）；
  启动时自动跑了 v4 root-span 一次性后台回填（7 个 CH 分区），属正常
- **注意**: v3 摄入 API 已弃用（响应带 `_deprecation`），写 trace/observation 应走
  `POST /api/public/otel/v1/traces`

## 最终工作区状态（git status）

```
 M .cursor/environment.json            # 仅 CRLF 噪音，diff 为空（环境重写所致，可忽略）
 M ai-gateway/Dockerfile               # USTC rust 镜像一行补丁（§15，PR 前剔除）
 M packages/shared/package.json        # 7 个脚本 npx→pnpm exec（§12，PR 前剔除）
 M pnpm-lock.yaml                      # cross-spawn 7.1.1→7.1.2（§7）
 M pnpm-workspace.yaml                 # skills 权限 3 行 + 移除 cross-spawn 排除行 1 行（§4b/§7，PR 前剔除）
?? .agents/skills/.gitignore           # pnpm 自动生成的技能管理文件（"# pnpm" 标记块）
?? setup-audit-2026-12-09/             # 本审计目录（含 ARCHITECTURE.md 架构梳理）
```
（状态截至 2026-12-10；此前文末快照只含 1 个修改文件，§12-15 追加的改动未刷新，已补齐）

## 验证清单（执行后）

| 项 | 验证方式 | 结果 |
|---|---|---|
| Node 26 | `node -v` | v26.14.0 |
| pnpm | `pnpm -v` | 12.23.0（engines 要求一致） |
| env | 文件行数 | .env 530 行 / .env.test 14 行 |
| 依赖 | `pnpm install` exit 0，`Done in 18s` | ✅ |
| 符号链接 | `ls -la AGENTS.md` → `.agents/AGENTS.md` | ✅ |
| husky | `.husky/{pre-commit,pre-push}` 存在 | ✅ |
| 基础设施 | docker ps 四件套 Up（三个 healthy） | ✅ |
| 开发者模式 | 注册表 `AllowDevelopmentWithoutDevLicense` = 1 | ✅ |
