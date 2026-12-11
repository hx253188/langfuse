# Langfuse Windows 开发环境操作手册

> 依据 2026-12-09 全程实战整理。适用机器：Windows 11 + Docker Desktop（DockerDesktop 装于
> `%LOCALAPPDATA%\Programs\DockerDesktop`）+ nvm4w。仓库：`D:\orca-workplace\langfuse`。
> 标注 ⚠️LOCAL 的条目是本地改动/配置，提交 PR 前剔除；标注 ✅UPSTREAM 的可考虑提给上游。

---

## 0. 一页速查

```bash
# 日常启动（机器重启后）
pnpm run infra:dev:up        # 基础设施四件套（Docker Desktop 必须已在运行）
pnpm run dev:web             # 前端 dev 服务 → http://localhost:3000
# worker/gateway/基础设施容器均带 --restart 策略，Docker 引擎起来后自动恢复，无需手动

# 登录: demo@langfuse.com / password（建项目请先切到 Seed Org 组织）
# AI Gateway: http://localhost:3031/health（纯 API 服务，无网页 UI）
# worker 容器: http://localhost:3030/api/health（首次启动或重建: bash setup-audit-2026-12-09/start-worker.sh）
#   ↑ worker 以官方镜像容器运行（本机无 Rust 工具链，跑不了 pnpm dev:worker）；
#     改 worker/native 代码时才需要装 rustup + MSVC Build Tools
```

| 症状 | 直接原因 | 翻到 |
|---|---|---|
| `pnpm run dev:web` 报 db:generate EPERM | 旧 dev server 锁住 Prisma DLL | §3 |
| `Cannot find module ...\packages\prisma\build\index.js` | npx 的 %~dp0 bug | §5.2 |
| `ERR_PNPM_AGENT_SKILL_LINK` / "Packages awaiting approval" | pnpm 12 skills 审批 | §5.4 |
| CH 迁移脚本卡死或 file:// 路径报错 | MSYS 路径 + 文件锁 | §4.2 |
| docker build 卡在 Rust 工具链下载不动 | rust-lang.org 容器直连停滞 | §6.2 |
| 容器连不上 127.0.0.1 的代理 | VM 回环 ≠ Windows 回环 | §6.1 |
| web 是英文的 | 产品无 i18n（浏览器右键翻译应急） | — |

---

## 1. 环境组件清单（已就位，勿重装）

| 组件 | 版本/位置 | 说明 |
|---|---|---|
| Node | 26.14.0，nvm4w 管理（`C:\nvm4w`） | engines 要求 26；切版本后 pnpm 需重装（Node 25+ 无 corepack） |
| pnpm | 12.23.0，`npm i -g` 装在当前 node 目录 | `npm i -g pnpm@12.23.0` |
| Docker Desktop | 29.x，引擎 pipe: dockerDesktopLinuxEngine | 不会开机自启时见 §2.1 |
| golang-migrate | 4.18.1，`C:\Users\Lenovo\bin\migrate.exe` | CH 迁移必需；官方新版无 Windows 包，v4.18.1 zip 校验过 SHA256 |
| clickhouse 命令 | `C:\Users\Lenovo\bin\clickhouse`（shim） | 内容: `exec docker exec -i langfuse-clickhouse clickhouse "$@"` |
| Windows 开发者模式 | 已开启 | 允许免管理员创建符号链接（pnpm postinstall 需要） |
| git 配置 | 仓库级 `core.autocrlf=input` | ⚠️LOCAL，防 CRLF 破坏校验 |
| 代理 | mihomo @ `127.0.0.1:7897` | 主机直连 rust-lang.org ~1.1MB/s，代理 ~4MB/s |

## 2. 启动流程

### 2.1 Docker Desktop 未自启
```powershell
Start-Process "C:\Users\Lenovo\AppData\Local\Programs\DockerDesktop\Docker Desktop.exe"
# 等待引擎（轮询 docker info 直到成功，通常 15-60s），然后:
pnpm run infra:dev:up    # 容器带 restart 策略，引擎起来后自动恢复；此命令等健康检查
```

### 2.2 web dev 服务
```bash
pnpm run dev:web
```
**重要**：现在以"分离进程"方式跑在后台（日志: `setup-audit-2026-12-09/logs/dev-web.log`），
不受任何会话/任务管理影响。停止它见 §3。

## 3. 重启 dev server 的正确姿势 ⚠️高频坑

**顺序必须是：先停旧的，再启新的。** 运行中的 Next.js 会锁住 Prisma 的
`query_engine-windows.dll.node`，新启动的 turbo 前置任务 `db:generate` 替换该 DLL → EPERM。

```powershell
# 1) 找到并停止旧进程
netstat -ano | findstr :3000        # 记下 LISTENING 的 PID
Stop-Process -Id <PID> -Force
# 2) 再启动
pnpm run dev:web
```

注意：后台任务系统里"停止"dev:web 只杀外层 shell，node 子进程会存活——
必须按 PID 确认真的停了（netstat 复查）。

## 4. 数据库操作

### 4.1 Postgres（Prisma）
```bash
pnpm --filter=shared run db:reset -f     # 重置+全量迁移+seed
# 首次或 AI-agent 环境会要求: PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION=<用户同意原话>
pnpm --filter=shared run db:generate     # 只重新生成 client（需先停 dev server）
```

### 4.2 ClickHouse（Windows 上 sh 脚本跑不通，手动三步）
```bash
cd packages/shared && set -a && . ../../.env && set +a

# 1) 渲染迁移到临时目录
TMPD=$(node clickhouse/scripts/prepare-migrations.mjs render clickhouse/migrations/canonical unclustered default)

# 2) 转换路径并应用（注意: file:// 两斜杠是 Windows 唯一可用的形式，三斜杠会报路径语法错误）
WINTMP=$(cygpath -m "$TMPD")
migrate -source "file://$WINTMP" \
  -database "${CLICKHOUSE_MIGRATION_URL}?username=${CLICKHOUSE_USER}&password=${CLICKHOUSE_PASSWORD}&database=${CLICKHOUSE_DB:-default}&x-multi-statement=true&x-migrations-table-engine=MergeTree" up

# 3) seed + dev 表
pnpm --filter=shared run ch:seed && pnpm --filter=shared run ch:dev-tables
rm -rf "$TMPD"
```
坑：`render` 报 `CLICKHOUSE_HISTORICAL_FINAL_NEWLINES must appear once...` = 迁移文件被
检出了 CRLF → 见 §5.3（autocrlf 已修，重检出该目录即可）。

### 4.3 种子数据
```bash
pnpm --filter=shared run db:seed                       # 默认环境
pnpm exec dotenv -e ../../.env -- tsx scripts/seeder/seed-postgres.ts --environment examples
#   ↑ 等效 db:seed:examples（npx 版在本机不可用，见 §5.2）
```

## 5. 已修复的坑（症状 → 根因 → 处置）

### 5.1 AGENTS.md 符号链接 EPERM
- 症状：`pnpm install` 失败，`symlink ... EPERM (-4048)`
- 根因：仓库把根 AGENTS.md 登记为 symlink；Windows 需开发者模式
- 处置：设置 → 系统 → 开发者选项 → 开发人员模式（已开）✅

### 5.2 npx 全部不可用（Windows + Node 26/npm 12）⚠️LOCAL
- 症状：`npx prisma ...` → `Cannot find module '<cwd>\..\prisma\build\index.js'`
  （批处理 shim 的 `%~dp0` 被置为当前目录）
- 根因：npm exec 的 spawn 在 Node 26 上对 .cmd shim 的调用方式有缺陷（npm 12.2.3 仍存在）
- 处置：`packages/shared/package.json` 7 个脚本 `npx prisma` → `pnpm exec prisma`
  （上游 db:reset 已是 pnpm exec，方向一致，可提上游）。**提 PR 前剔除或单独成 PR**
- 铁律：本机上凡 `npx <workspace包>` 一律改用 `pnpm exec <包>`

### 5.3 CRLF 破坏文件校验 ⚠️LOCAL(已固化)
- 症状：CH 迁移渲染器报 `CLICKHOUSE_HISTORICAL_FINAL_NEWLINES must appear once at the end`
- 根因：`core.autocrlf=true` 且无 .gitattributes → .sql 检出为 CRLF，`\}\n$` 不匹配
- 处置：`git config core.autocrlf input`（仓库级）+ 重检出受影响文件
- ✅UPSTREAM：仓库应加 .gitattributes

### 5.4 pnpm 12 skills 审批 ⚠️LOCAL
- 首次 install 会出现 "Packages awaiting approval"（@clickhouse/client 的 agent skills）
- 已批准并记录在 `pnpm-workspace.yaml`（permissions 段，3 行）→ **PR 前剔除**
- `.agents/skills/.gitignore` 为 pnpm 自动生成，可留

### 5.5 cross-spawn 7.1.1 Windows 回归
- 症状：`dotenv -- <bin>` 链路里 `Cannot find module '<cwd>\..\<bin>\...'`
- 根因：7.1.1 安全修复引入回归（%~dp0 错置）；7.1.2 已修
- 处置：`pnpm update cross-spawn -r`（已做，lockfile 变更属正常）

### 5.6 pnpm exec 复杂参数失败
- 症状：`ERR_PNPM_CLI_EXEC_SPAWN ... batch file arguments are invalid`
- 根因：.cmd shim 经 cmd.exe 转义，换行/复杂引号必坏
- 处置：改用 `node --env-file=../../.env -e "..."` 直连 node.exe

## 6. AI Gateway

### 6.1 运行中的实例（官方镜像）
容器 `langfuse-ai-gateway`，--restart unless-stopped，端口 3031，网络 langfuse-network。
重建命令（密钥在根 .env）：
```bash
docker run -d --restart unless-stopped --name langfuse-ai-gateway --network langfuse-network \
  -p 3031:3031 \
  -e LANGFUSE_AI_GATEWAY_LISTEN_ADDRESS=0.0.0.0:3031 \
  -e LANGFUSE_AI_GATEWAY_WEB_URL=http://host.docker.internal:3000 \
  -e LANGFUSE_AI_GATEWAY_ALLOW_HTTP_WEB_URL=true \
  -e LANGFUSE_AI_GATEWAY_REDIS_URL=redis://langfuse-redis:6379 \
  -e LANGFUSE_AI_GATEWAY_REDIS_AUTH=myredissecret \
  -e LANGFUSE_AI_GATEWAY_SERVICE_KEY=<openssl rand -hex 32> \
  -e LANGFUSE_AI_GATEWAY_JWT_PRIVATE_KEY="<openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256>" \
  docker.langfuse.com/langfuse/ai-gateway:4
```
三个必配参数（漏了就起不来）：`LISTEN_ADDRESS`（默认 8080）、`ALLOW_HTTP_WEB_URL=true`、
`SERVICE_KEY`（缺了 startup 直接失败）。
多行 PEM 传给 docker -e：用 node `--env-file` 从 .env 读出到文件再 `$(cat ...)`。

### 6.2 源码构建（产出可推 SWR 的镜像）⚠️LOCAL 补丁
- **坑**：构建容器直连 `static.rust-lang.org` 会无限停滞（39 分钟零输出，主机直连反而 1.1MB/s 正常）
- **已验证不可行**：`--network=host`（Docker VM 的 127.0.0.1 ≠ Windows 回环，mihomo 只听
  Windows loopback → Connection refused）
- **可行方案**（已实施）：`ai-gateway/Dockerfile` 一行补丁
  `static.rust-lang.org/dist` → `mirrors.ustc.edu.cn/rust-static/dist`，直连构建 ~25 分钟成功
- **判活方法**：`netstat` 看 `com.docker.backend → 127.0.0.1:7897` 有无 ESTABLISHED
  判断代理是否真被构建容器使用（host.docker.internal:7897 可用但长连接易断流）
- 构建命令：
```bash
cd /d/orca-workplace/langfuse    # 后台任务的 cwd 不会跟随主会话，必须显式 cd
docker build -f ai-gateway/Dockerfile -t ai-gateway:dev .
```
- 验证：`docker run --rm -p 3032:3032 -e LANGFUSE_AI_GATEWAY_LISTEN_ADDRESS=0.0.0.0:3032 ai-gateway:dev`
  → curl :3032/health

## 7. 华为云 SWR 推送（已验证可用）

```bash
docker tag ai-gateway:dev swr.cn-east-3.myhuaweicloud.com/mlxyypt-test/ai-gateway:dev
docker push swr.cn-east-3.myhuaweicloud.com/mlxyypt-test/ai-gateway:dev
```
- 登录凭据有效（长期令牌，历史命令中曾明文暴露，建议适时在控制台轮换）
- 推拉端到端已验证（digest 一致）
- 注意：三种 compose 端口重叠不能同时跑；`docker-compose.yml` 与 dev.yml 数据卷同名，切换前 `down`

## 8. 项目日常

| 场景 | 命令 |
|---|---|
| 单测（web/worker/shared） | `pnpm --filter <pkg> run test <file>` |
| 类型检查（会连带构建） | `pnpm run tc`（turbo 缓存要看 Cached: 行） |
| lint | `pnpm run lint`（--max-warnings 0，一个 warning 就挂） |
| 清空重来 | `pnpm run nuke` |

**提交 PR 前剔除的本地改动清单**：
1. `packages/shared/package.json`（npx→pnpm exec，7 处）
2. `ai-gateway/Dockerfile`（USTC 镜像一行）
3. `pnpm-workspace.yaml`（permissions 段 3 行 + `minimumReleaseAgeExclude` 移除的 cross-spawn@7.1.1 一行）
4. 仓库 git 配置 `core.autocrlf=input`（不进工作区，但注意别带到别的仓库习惯里）
5. 未跟踪：`.agents/skills/.gitignore`（pnpm 生成，可留）、`setup-audit-2026-12-09/`（本目录）
