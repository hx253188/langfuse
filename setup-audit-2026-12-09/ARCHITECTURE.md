# Langfuse 系统架构梳理（代码证据版）

- **日期**: 2026-12-10
- **仓库**: `D:\orca-workplace\langfuse`，分支 `dev` @ `5060ca7a0`（v4.95.0 + 4 commits）
- **方法**: 4 个并行只读代理分别取证 web / worker+native / 数据层+部署 / ai-gateway，每条结论
  必须带 `文件:行号`；关键数字（队列数、model 数、router 数等）经主会话独立复核。
  文中"证据"指当前工作区文件的行号，可按附录命令逐条重放验证。
- **读者**: 后续接手团队的工程师。配套文档: [AUDIT.md](AUDIT.md)（环境搭建审计）、[GUIDE.md](GUIDE.md)（操作手册）。
- **对象范围**: 本仓库定义的完整系统（含 monorepo 内的 ai-gateway）。Langfuse Cloud 的
  Terraform/内部编排不在本仓库，不在梳理范围。

---

## TL;DR

1. 系统 = **3 个无状态服务**（web、worker、ai-gateway）+ **4 个有状态存储**（PostgreSQL、
   ClickHouse、Redis、S3/MinIO）。web 与 gateway 天然多副本，worker 靠 BullMQ 竞争消费多副本；
   **扩展的第一约束都在存储层，不在应用层**。
2. 摄入链路是异步的：**web 收 → 原始 payload 先落 S3 → Redis(BullMQ) 队列 → worker 攒批写
   ClickHouse**。可用性绑定 S3 与 Redis；原始 payload 在 S3 意味着整条管道可重放。
3. UI 会话是 JWT cookie（无数据库 session），web 进程内全部是可重建缓存 → **web 无状态结论可靠**。
4. 最大的逻辑单点是 **Redis**：43 个 BullMQ 队列、分布式锁、API key 鉴权缓存、限流、
   gateway 预算计数器全部挂在一个 Redis 上。代码已内置 Cluster/Sentinel/队列分片支持，
   属"配置级"扩展，但故障域没有收敛。
5. 本机 worker 已于 2026-12-10 用**官方镜像容器**补齐（本机无 Rust 工具链，无法跑源码
   `dev:worker`；启动脚本 `setup-audit-2026-12-09/start-worker.sh`）。摄入链路已端到端
   实测验证（web→S3→Redis→worker→CH，trace 约 10 秒落库）。注意：这只解决"运行"，
   **改 worker/native 代码仍需装 Rust 工具链**（rustup + MSVC Build Tools）。

---

## 1. 系统全景图

```mermaid
flowchart LR
  subgraph Clients["接入方"]
    A1["Langfuse SDK / OpenTelemetry SDK"]
    A2["浏览器 UI"]
    A3["用户应用（gateway key）"]
  end

  subgraph Stateless["无状态服务层 —— 均可水平扩展"]
    W["langfuse-web<br/>Next.js 16 + tRPC 11<br/>UI · JWT 鉴权 · 摄入入口<br/>公共 REST ×107 路由<br/>gateway 控制面"]
    WK["langfuse-worker<br/>BullMQ 消费者<br/>43 队列 · native(Rust) 解析<br/>CH 攒批写 · evals · topics 聚类"]
    G["ai-gateway<br/>axum + tokio（Rust）<br/>10 提供商中转 · SSE 直通<br/>usage 捕获"]
  end

  subgraph State["有状态层 —— 扩展的真实约束"]
    PG[("PostgreSQL 17<br/>94 models 主数据")]
    CH[("ClickHouse 26.3<br/>traces · observations · events…")]
    RD[("Redis 7<br/>队列 · 缓存 · 锁 · 限流 · 预算")]
    S3[("S3/MinIO<br/>原始 payload · 媒体 · 导出")]
  end

  subgraph External["外部依赖"]
    P1["LLM 提供商 ×10<br/>OpenAI/Anthropic/Azure/Bedrock/…"]
    TEL["遥测<br/>Sentry · PostHog · OTLP"]
  end

  A1 -- "POST /api/public/ingestion<br/>POST /api/public/otel/v1/traces" --> W
  A2 -- "HTTPS + JWT cookie / tRPC" --> W
  A3 -- "Bearer gateway key" --> G
  G -- "resolve 回调（HMAC 签名）<br/>换取提供商凭据" --> W
  G -- "generation OTLP 上传<br/>（JWT grant ≤15min）" --> W
  G --> P1
  W -- "原始 payload uploadJson" --> S3
  W -- "BullMQ 分片入队" --> RD
  WK -- "竞争消费" --> RD
  WK -- "攒批 1000 行/1000ms" --> CH
  W -- "tRPC 数据面查询" --> CH
  W -- "主数据读写" --> PG
  WK -- "任务数据 / advisory lock" --> PG
  WK -- "媒体 / 导出产物" --> S3
  W -.-> TEL
```

版本与形态证据：web 为 Next.js standalone 输出（`web/next.config.mjs:209`，`web/Dockerfile:307,333-337`）；
worker 为 `pnpm deploy` 独立产物、`node worker/dist/index.js` 启动（`worker/Dockerfile:206,259`）；
两者同为 UBI9 基座（`web/Dockerfile:1`、`worker/Dockerfile:17`）。生产示例编排 `docker-compose.yml`
共 7 个服务、无 replicas 字段（`docker-compose.yml:9-10,130-131,179-185,215-275`）；K8s 部署走外部
helm chart（`README.md:118` 指向 langfuse 官方 charts，本仓库不含 manifest）。

---

## 2. 组件清单与核心职责

| 组件 | 代码位置 | 技术栈 | 核心职责（证据） |
|---|---|---|---|
| **web** | `web/` | Next.js 16.4.6 / React 19 / tRPC 11 / next-auth 4（`web/package.json:146-147,113`） | ① UI（tRPC 挂 `/api/trpc/[trpc]`，`web/src/pages/api/trpc/[trpc].ts:19-21`）；② 公共 REST 摄入与查询 API（`web/src/pages/api/public/**` 108 个 .ts 文件，含 v1/v2/otel/scim 前缀）；③ gateway 控制面（`web/src/pages/api/internal/ai-gateway/v1/{resolve,models,spend-limit-alerts,spend-limit-usage}.ts`） |
| **worker** | `worker/` | Node + BullMQ + Express（`worker/src/app.ts:133-144`）+ Rust napi 插件 | ① 43 个队列的消费者（注册表 `worker/src/app.ts`，队列名契约 `packages/shared/src/server/queues.ts:514-557`）；② OTel 解析/编码走 Rust（`worker/src/features/otel-ingestion/prepareOtelBatch.ts:8`、`processRustOtelEvents.ts:10`）；③ ClickHouse 攒批写（`worker/src/services/ClickhouseWriter/index.ts:89-101`）；④ evals / topics 聚类 / 批量导出 / 数据保留 |
| **ai-gateway** | `ai-gateway/` | Rust, axum 0.8.9 + tokio（`ai-gateway/Cargo.toml:9,29`） | LLM 调用中转面：`/openai/v1/*`、`/anthropic/v1/*` 等（`ai-gateway/src/http.rs:44-59`），原样中转 JSON/SSE 不改写提供商字节（`ai-gateway/README.md:3-17`），捕获 usage 后经 OTLP 上报为 Langfuse generation；自身**零凭据零配置**，全部凭据与租户策略由 web 在 resolve 时下发（`ai-gateway/src/resolution/mod.rs:28-31`） |
| **shared** | `packages/shared/` | TS | 领域模型、Prisma/CH 客户端、**队列契约权威**（`packages/shared/src/server/queues.ts`：43 个 QueueName + zod payload schema + 分片/Redis 封装）、PromptService、存储服务 |
| **native** | `packages/native/` | Rust napi-rs | `prepare_otel_json` / `encode_clickhouse_events`（摄取热路径）、`cluster_topic_embeddings`（topics 聚类，`packages/native/src/topics.rs:32-36`） |
| **ee** | `ee/` | TS | 企业功能（billing/CHB、SSO 等扩展点），web 依赖之；依赖方向 web→shared,ee（AGENTS.md） |

**关键数字**（均经主会话独立复核）：

| 数字 | 值 | 证据 |
|---|---|---|
| BullMQ 队列名 | **43** | `grep` 逐行数 `QueueName` 枚举，`queues.ts:514-557` |
| Prisma model | **94** | `grep -c "^model "` schema.prisma（定义区 21-2711 行） |
| tRPC router | **73** | `web/src/server/api/root.ts:81-155` 注册键逐行数 |
| 公共 REST 路由文件 | **108**（1 个为生成 protobuf，实际 ~107） | `find web/src/pages/api/public -name "*.ts"` |
| ClickHouse 迁移 | **61 组**（0001–0061，canonical 单源渲染） | `packages/shared/clickhouse/migrations/canonical/` |
| LLM 提供商（gateway） | **10** | `ai-gateway/src/resolution/contracts.rs:49-62` |
| worker 顶层队列消费器 | **25** | `ls worker/src/queues/*Queue.ts` |

---

## 3. 三条核心链路

### 3.1 摄入链路（写入面，最重要）

```mermaid
sequenceDiagram
  participant SDK as Langfuse / OTel SDK
  participant Web as langfuse-web
  participant S3 as S3（event bucket）
  participant R as Redis（BullMQ）
  participant WK as langfuse-worker
  participant CH as ClickHouse

  SDK->>Web: POST /api/public/ingestion 或 /api/public/otel/v1/traces（Basic API key）
  Web->>Web: 鉴权（Redis 缓存）→ 限流（仅 Cloud 启用）→ 校验
  Web->>S3: uploadJson 原始 payload（失败即整批中止）
  Web->>R: 入队 IngestionQueue-{shard}（attempts=6 指数退避）
  R->>WK: 竞争消费（默认并发 20/队列）
  WK->>WK: Rust prepare/encode（native 插件）
  WK->>CH: 应用层攒批（1000 行或 1000ms）+ async_insert
  CH-->>WK: 插入确认（wait_for_async_insert=1，拿得到 CH 报错）
  WK->>R: ack，派生后续任务（trace-upsert / topics / eval …）
```

证据：入口 `web/src/pages/api/public/ingestion.ts:59,263-267` 与
`web/src/pages/api/public/otel/v1/traces/index.ts:29-37`；**web 不直接写 CH 的
traces/observations**——先 S3 后入队：`packages/shared/src/server/ingestion/processEventBatch.ts:276-278`
（S3 上传失败即中止）、`:332-336`（BullMQ 入队，shardingKey=`${projectId}-${eventBodyId}`）、
Redis 缺失直接抛错 `:325-327`；分片队列命名与重试 `packages/shared/src/server/redis/ingestionQueue.ts:41-74`；
worker 侧应用层攒批 `worker/src/services/ClickhouseWriter/index.ts:89-101,186`；
async_insert 为 client 级默认、web/worker 共用 `packages/shared/src/server/clickhouse/client.ts:270-271`。

**设计含义**：原始 payload 先落 S3（event bucket，前缀 `events/`，`.env.dev.example:167-174`），
队列里只存 fileKey 引用（payload schema `queues.ts:28` 含 S3 fileKey/bucketPrefix）→
任何阶段的失败都可从 S3 重放，这是整条管道可恢复性的根基。

### 3.2 LLM 调用链路（gateway 面）

```mermaid
sequenceDiagram
  participant App as 用户应用
  participant G as ai-gateway
  participant W as langfuse-web（控制面）
  participant P as LLM 提供商

  App->>G: Bearer gateway key（仅格式校验，本地不验）
  G->>W: POST /api/internal/ai-gateway/v1/resolve（HMAC 签名）
  W->>W: 验签 → 解密凭据 → 速率/预算检查 → 发 ES256 JWT grant
  W-->>G: 提供商连接 + 限流参数 + ingestion grant（JWT ≤15min）
  G->>P: 中转 JSON/SSE（不改写字节，流式注入 include_usage 取回 usage）
  G->>W: 捕获的 generation 经 OTLP 上传（用 JWT grant）
```

证据：gateway 路由 `src/http.rs:44-59`；key 仅格式校验 `src/http.rs:557-589`；
resolve 回调常量 `src/resolution/mod.rs:28-31`；HMAC 签名 `src/resolution/signing.rs:5-13`，
web 侧验签 `web/src/features/ai-gateway/server/auth/gatewayRequestSignatureVerifier.ts:116-151,331-362`
（5 分钟时间窗 + 新旧双 key 轮换）；JWT grant 自签自验都在 web（签发
`web/src/features/ai-gateway/server/resolveService.ts:46-73`，验签
`.../auth/ingestionTokenVerifier.ts:24-38`），**gateway 只读 claims 不验签**（`ai-gateway/README.md:970-973`）。
流式为直通 + 增量 SSE 解码捕获 usage（`src/transport/mod.rs:148-199`、`src/capture/sse.rs`）。

### 3.3 查询链路与后台任务面（概要）

- **UI 查询**：浏览器 → tRPC 73 个 router（`root.ts:81-155`）→ CH 聚合查询 + PG 主数据。
  重聚合（dashboard、trace 列表过滤）全部压在 ClickHouse 上；表设计以 project_id 为
  ORDER BY 首列（见 §7-6）。
- **后台任务**（worker 内，由 shared 侧安装 BullMQ Job Scheduler）：blobStorage 每 20 分钟、
  用量计量每小时、数据保留/CoreDataS3Export 每日、死信重试每 10 分钟、eventPropagation 每分钟
  （`packages/shared/src/server/redis/*Queue.ts` 各文件 cron 定义）；另有进程内周期 runner 用
  Redis 锁跨实例互斥（`worker/src/utils/PeriodicExclusiveRunner.ts:21-47,102-133`），
  topics 夜间重拟合每 5 分钟 tick、按项目错峰到指定 UTC 小时
  （`worker/src/features/topics/nightlyRefit.ts:319-332`）。
- **限流**：`RateLimiterRedis`（rate-limiter-flexible），org 粒度，**self-host 默认不启用**
  （`web/src/features/public-api/server/RateLimitService.ts:4,52-54,134-147`；开关
  `web/src/env.mjs:641`），Redis 出错时 fail-open 继续处理（`:169-173`）。

---

## 4. 系统边界

### 4.1 进程/信任边界

| 边界 | 机制 | 证据 |
|---|---|---|
| 用户 → web（UI） | next-auth v4 **JWT cookie session**（无数据库 session；adapter 只管用户落库），Credentials + Email + 13 种 SSO | `web/src/server/auth.ts:845-848`（strategy:"jwt"）、`:1297-1302`（cookie 名）、`:1286`；session 回调每请求查 PG 组装 orgs/projects `:893-948` |
| SDK → web（REST） | HTTP Basic `publicKey:secretKey`（或 Bearer），鉴权结果有 Redis 缓存 | `web/src/features/apiKey/helpers/parseAuthorizationHeader.ts:1-20`；`web/src/features/public-api/server/enforceAuth.ts:84-108`；缓存 `web/src/features/apiKey/authenticatorCache.ts:22-40` |
| gateway key → gateway | 仅格式校验（≤8192 字节 ASCII graphic），**真实鉴权在 web resolve** | `ai-gateway/src/http.rs:557-589` |
| gateway → web（控制面） | HMAC(service_key) 签名 + 5 分钟时间窗，支持双 key 轮换 | `src/resolution/signing.rs:5-13`；web 验签 `gatewayRequestSignatureVerifier.ts:116-151` |
| gateway → web（上传面） | web 签发 ES256 JWT grant（claims: org/project/ingestion_mode，TTL 15min），web 在摄入时验签 | `resolveService.ts:46-73`；`ingestionTokenVerifier.ts:24-38` |
| worker 内部互斥 | Redis SET NX / Lua 原子 claim / Postgres advisory lock（未用 redlock 库） | `packages/shared/src/server/otel/OtelIngestionProcessor.ts:4174`；`topics/cost-estimate.ts:127-137`；`topics/postgres.ts:306` |

### 4.2 本仓库与外部世界的分界

- **入**：OTel/Langfuse SDK 摄入（HTTP）、UI 流量、gateway key 调用、SCIM。
- **出**：LLM 提供商（经 gateway 或 eval LLM 调用）、S3 兼容存储（四后端可选：
  S3/Azure/GCS/OCI，`packages/shared/src/server/services/StorageService.ts:479-502`）、
  webhook/集成（PostHog、Mixpanel、blob storage）、遥测上报（Sentry/PostHog/OTLP，
  `web/instrumentation-client.ts:36-39`、`web/src/observability.config.ts:1,105`）。
- **数据主权分界**：租户数据（traces/observations/scores）只存在于本系统四个存储内；
  gateway 不落盘任何提供商响应，遥测缓冲无持久投递（`ai-gateway/README.md:486`）。

---

## 5. 状态分析矩阵（是否可水平扩展的判定依据）

| 组件 | 有状态？ | 状态存放 | 进程崩溃丢什么 | 多副本可行性 | 证据 |
|---|---|---|---|---|---|
| **web** | **无状态** | — | 无（全部在 PG/CH/Redis/S3） | ✅ 任意多副本，无需粘性 | JWT session（auth.ts:845-848）；进程内仅有 Redis 缓存与连接单例（authenticatorCache.ts、`gatewayResolveCache.ts:28`、`v4TransitionCache.ts:3-6`），无 lru/node-cache 类不可丢业务状态（取证 grep 无命中）；次副本可关 init 脚本（`web/src/instrumentation.ts:30-32`） |
| **worker** | **无状态**（作业状态在 Redis） | BullMQ 状态 → Redis；CH 写缓冲 → 内存 | **内存中未 flush 的 CH 批**（默认最多 1000 行/1000ms）；BullMQ 未 ack 作业会重新投递，数据可从 S3 重放 | ✅ 竞争消费 + 分片 + Redis 锁互斥 | `ClickhouseWriter/index.ts:89-101,186`（缓冲）、`:590-594`（requeue 标记）；`shutdown.ts:45-165` 优雅停机全链；多实例标识 `WORKER_HOST_ID` 仅用于日志（`hostId.ts:12-29`）；启动错峰 `worker/src/index.ts:14` |
| **ai-gateway** | **无状态** | spend 计数器 → Redis；其余内存 | 内存遥测缓冲（无持久投递，by design）与 spend 写回积压（内存上限） | ✅ 无粘性；Redis Cluster 就绪（同 key hash tag） | Redis 唯一用途是 spend 计数（`src/config.rs:39-45`、`src/spend/store.rs:221-344`）；优雅 drain `src/server.rs:74-105`、SIGTERM `main.rs:139-159` |
| **PostgreSQL** | 有状态（主数据） | 94 models | — | 单写者；Prisma datasource **单 endpoint**，`directUrl` 仅迁移用 | `packages/shared/prisma/schema.prisma:13-18` |
| **ClickHouse** | 有状态（分析数据） | 61 组 canonical 迁移 | — | 单机 ↔ 集群同源：SQL 内 `{CLICKHOUSE_CLUSTER_CLAUSE}`/`{CLICKHOUSE_REPLICATION_PREFIX}` 占位符渲染两种形态 | `canonical/0001_traces.up.sql:1,23`；渲染脚本 `prepare-migrations.mjs:17-27,252-278` |
| **Redis** | 有状态（队列+缓存+锁） | BullMQ 作业、prompt cache epoch、eval 规则缓存、限流计数、gateway spend、trace-dispatch zset | 未持久化的队列作业 | 支持单机/Cluster/Sentinel/TLS 四形态；队列 key 带 hash tag `{prefix:queueName}` | `packages/shared/src/server/redis/redis.ts:111,154,206,296,353-367` |
| **S3/MinIO** | 有状态（对象） | 原始 payload、媒体、导出、blob 集成 | — | 天然可换云托管后端 | `.env.dev.example:120-178`（三桶/前缀）；StorageService 四后端 |

**结论**：应用层三件套都可以"直接加副本"；一切扩展瓶颈收敛到四个存储的部署形态。

---

## 6. 水平扩展能力现状（代码已支持的部分）

| 手段 | 怎么开 | 证据 |
|---|---|---|
| web 多副本 | 直接加副本 + LB；次副本设 `NEXT_PUBLIC_LANGFUSE_RUN_NEXT_INIT=false`（只跳过初始化脚本，CH 认证每个副本仍各自初始化） | `web/src/instrumentation.ts:4-8,25,30-32,52-60` |
| worker 多副本 | 直接加实例：BullMQ 竞争消费；启动抖动错峰 `LANGFUSE_WORKER_STARTUP_JITTER_MAX_MS`；周期 runner Redis 锁互斥；SIGTERM 排空 | `worker/src/index.ts:14`；`PeriodicExclusiveRunner.ts:102-133`；`shutdown.ts:45-165` |
| 队列分片 | 10 个 `LANGFUSE_*_QUEUE_SHARD_COUNT` env（默认 1），分片键 sha256 mod，ingestion 分片键 `${projectId}-${eventBodyId}` | `packages/shared/src/server/redis/sharding.ts:9-19`；`processEventBatch.ts:335-336`；`packages/shared/src/env.ts:255-372` |
| 嘈杂租户隔离 | secondary 队列（ingestion/otel/eval 各一条），按项目 ID 白名单切换 | `queues.ts:526-529`；`worker/src/env.ts:212` |
| 按角色裁剪 worker | 每个消费者有 `QUEUE_CONSUMER_*_IS_ENABLED` env 开关 + 每队列独立并发 env | `worker/src/app.ts:438-449`；`.env.dev.example:84`；并发默认值见 §7-4 |
| CH 读副本 | `CLICKHOUSE_READ_ONLY_URL` / `CLICKHOUSE_EVENTS_READ_ONLY_URL` | `.env.dev.example:49-50` |
| Redis 高可用 | `REDIS_CLUSTER_NODES` / `REDIS_SENTINEL_NODES` / TLS | `redis.ts:111,154,206`；`.env.dev.example:188-200` |
| CH 集群化 | canonical 迁移渲染 clustered 变体（`pnpm --filter=shared run ch:migrations:materialize`） | `prepare-migrations.mjs:252-278`；`packages/shared/package.json:279-280` |
| gateway 多副本 | 直接加实例（无状态 + spend 在 Redis）；drain 支持滚动发布 | §5；`src/server.rs:74-105` |
| 对象存储云托管 | StorageService 四后端（S3/Azure/GCS/OCI） | `StorageService.ts:479-502` |

---

## 7. 性能与并发瓶颈（按证据强度排序）

> 每条格式：机制（事实+证据）→ 影响（推导，标注）→ 现有缓解（事实+证据）。

**1. 摄入可用性 = web × S3 × Redis 三者相乘（最硬的依赖）**
- 机制：web 收到事件后**同步**先传 S3（失败整批中止，`processEventBatch.ts:276-278`），再入
  BullMQ 队列（Redis 未初始化直接抛错，`:325-327`）。两步都在请求路径上。
- 影响（推导）：S3 或 Redis 不可用 = 摄入 5xx。SDK 侧有重试兜底，但吞吐随存储抖动波动。
- 缓解：队列 attempts=6 指数退避（`ingestionQueue.ts:41-74`）；原始 payload 已在 S3，Redis
  恢复后可重放；数据不丢，只延迟。

**2. Redis 是最大的逻辑单点**
- 机制：43 个队列（每队列独立连接与 helper，`src/server/redis/` 下 ~46 个 `*Queue.ts`）、
  API key 鉴权缓存（`authenticatorCache.ts:22-40`）、prompt 缓存 epoch
  （`PromptService/index.ts:275-299`）、eval 规则缓存（`evalJobConfigCache.ts:34-87`）、
  限流（`RateLimitService.ts:134-147`）、分布式锁、gateway spend 计数
  （`src/spend/store.rs`）——全部在一个 Redis 上。
- 影响（推导）：Redis 抖动波及摄入（入队失败）、鉴权（缓存 miss 后直查 PG）、限流（fail-open
  失去保护）、gateway（spend 计数失败有 500ms 超时+熔断，`store.rs:19-23`）。
- 缓解：连接层支持 Cluster/Sentinel/TLS；连接超时看门狗 `REDIS_SOCKET_TIMEOUT_MS`；
  限流 fail-open；spend 熔断。**故障域未收敛是事实**（Cluster 只解决容量与部分可用性，
  逻辑上仍是一个 Redis 状态面）。

**3. worker→CH 双层缓冲的丢失窗口（小，但要知道）**
- 机制：ClickhouseWriter 每表内存队列攒批（1000 行或 1000ms flush，`index.ts:89-101,186`），
  底层再叠 CH async_insert（`client.ts:270-271`）。作业 ack 与 CH 落盘解耦。
- 影响（推导）：进程被 kill -9 时内存批丢失——但 BullMQ 未 ack 作业重投递 + S3 原始 payload
  重放 → **最终不丢数据，只多一次延迟**。
- 缓解：requeue 机制（`index.ts:590-594`）；优雅停机先 `ClickhouseWriter.shutdownAll()` 再断连
  （`shutdown.ts:142`）；可靠性敏感路径（audit-log-relay）显式关 async insert 同步写
  （`worker/src/features/audit-log-relay/index.ts:313`）。

**4. UI 每请求一次 PG 往返（web 侧最热路径）**
- 机制：next-auth session 回调每个请求查 PG 重新组装 orgs/projects（`auth.ts:893-948`）；
  Prisma 单 endpoint，无读副本路径（`schema.prisma:13-18`）。
- 影响（推导）：UI QPS 直接转化为 PG QPS；PG 是 web 副本扩容后的第一个顶到的存储。
- 缓解：API key 鉴权有 Redis 缓存（`authenticatorCache.ts`），但 session 回调没有。

**5. Topics 聚类的 CPU 尖峰**
- 机制：Rust 注释明说 "This is CPU-bound and synchronous"（`topics.rs:31`）；整个 embedding
  矩阵一次性传入子进程，**不分批**，靠 450 秒死线 SIGKILL 兜底（`numeric.ts:57-75`）；topics
  队列默认并发 20（`worker/src/env.ts:190-194`）→ 理论上单机可同时跑 20 个矩阵拟合。
- 影响（推导）：worker 节点 CPU 被瞬时打满，挤压同机的摄入消费。
- 缓解：子进程隔离（killable）；夜间重拟合按项目错峰到不同 UTC 小时（`nightlyRefit.ts:319-332`）；
  相同摘要只排布一次去重（`topics.rs:82-84`）。

**6. ClickHouse 查询面的形状**
- 机制：traces 主键 `(project_id, toDate(timestamp))`、ORDER BY `(project_id, toDate(timestamp), id)`
  （`canonical/0001_traces.up.sql:23-32`）；v4 events 更细：分钟桶 + xxHash32(trace_id)
  （`0040_create_events_core.up.sql:113-116`）。
- 影响（推导）：租户内时间扫描天然高效；但跨租户/全局查询与按 trace_id 点查不是主键前缀，
  依赖分区裁剪。dashboard 重聚合全在 CH——查询负载只能靠读副本或集群化摊。
- 缓解：读副本 env 已备（`.env.dev.example:49-50`）；`ReplacingMergeTree(is_deleted)` +
  轻量更新开关（`.env.dev.example:490`）减少改写放大。

**7. gateway 的控制面依赖 web resolve（5s 超时）**
- 机制：gateway 零凭据，每次冷调用都要 web resolve 换凭据（`resolution/mod.rs:28-31,136-150`，
  超时 5s）。
- 影响（推导）：web 不可用 = 新调用无法解析（已有 grant 的上传仍可继续，JWT 15 分钟 TTL）。
- 缓解：web 侧 resolve 结果有 Redis 缓存（`gatewayResolveCache.ts:28`）；连接池预热
  （`resolution/mod.rs:47,204-206`）。

**8. 请求体/超时上限（固定值，配置时要知道）**
- tRPC body 4.5MB、maxDuration 240s（`[trpc].ts:9-16`）；ingestion body 4.5MB
  （`ingestion.ts:61-67`）；OTel 摄入默认上限 512MB（`web/src/env.mjs:740-744`）；
  gateway 最大请求 16MB、执行 600s、stall 120s（`src/config.rs:67,83-84`）。

---

## 8. 未来扩展思路（按启动成本分档，每条绑定代码事实）

### T0 —— 配置/加副本即可（代码已支持，零开发）

1. **web 加副本**（JWT 无粘性 + 次副本 init 开关，§6）。
2. **worker 加副本**（BullMQ 竞争消费；配合每队列并发 env 调形：ingestion 20 / otel 5 /
   trace-upsert 25 / topics 20 / eval 5，`worker/src/env.ts:142-299`）。
3. **队列分片调大**：高吞吐场景调 `LANGFUSE_INGESTION_QUEUE_SHARD_COUNT` 等 10 个 env。
4. **嘈杂项目隔离**：把高吞吐项目切到 secondary 队列（白名单 env，§6）。
5. **CH 读副本**：设 `CLICKHOUSE_READ_ONLY_URL` 把查询分走。
6. **gateway 加副本**：LB 后多实例，spend 在共享 Redis。

### T1 —— 已有扩展点，需要部署架构跟进（零到少量开发）

7. **Redis Cluster/Sentinel**：连接层就绪（hash tag 前缀保证队列 key 落同槽，`redis.ts:353-367`）；
   需要真部署一套集群并验证 43 个队列的作业迁移。
8. **ClickHouse 集群化**：canonical 迁移一键渲染 clustered 变体（`prepare-migrations.mjs:252-278`）；
   上游发布镜像已内置 materialize 步骤（`web/Dockerfile:243-245`）。这是"从单机到分布式"
   的官方路径。
9. **worker 按角色拆分**：用 `QUEUE_CONSUMER_*_IS_ENABLED` 把实例分成"摄入型 worker"与
   "计算型 worker"（evals/topics），避免 §7-5 的 CPU 尖峰挤压摄入消费。
10. **对象存储换云**：S3→Azure/GCS/OCI 仅 env 切换（`StorageService.ts:479-502`）。

### T2 —— 架构级，需要开发或等上游

11. **PG 读扩展**：Prisma datasource 单 endpoint，无内置读写分离（`schema.prisma:13-18`）。
    现实路径：连接池代理（pgbouncer）+ 热点读缓存化。首要候选就是 §7-4 的 session 回调——
    给 orgs/projects 组装结果加一层短 TTL 缓存即可显著降 PG QPS（属应用开发）。
12. **web 角色拆分（UI/摄入分离）**：OSS 代码**没有**摄入专用角色开关（取证确认 env.mjs 无
    INGESTION_ONLY/WEB_ROLE 类变量）；若摄入流量与 UI 流量互相干扰，需自行引入角色 env
    或参考上游部署形态。拆分点天然存在：摄入入口只有 `ingestion.ts` 与 `otel/v1/traces`
    两个路由 + 对应 worker 队列。
13. **摄入可用性与 S3 解耦**：§7-1 的同步 S3 依赖可改为"本地 buffer + 异步补传"（开发量大），
    或接受现状（SDK 重试兜底，payload 不丢）。
14. **多区域/多租户物理隔离**：代码内无支持（单一 CH/PG 假设遍布 repository 层）；如需要，
    走多套独立部署而非改造。

---

## 9. 本机部署映射（2026-12-10 实测）

| 项 | 状态 | 证据 |
|---|---|---|
| web | ✅ 运行中（PID 34540，:3000），`/api/public/health` → `{"status":"OK","version":"4.95.0"}` | netstat + curl 实测 |
| ai-gateway | ✅ 官方镜像容器运行中（:3031），`/health` ok；本地构建镜像 `ai-gateway:dev` 未投运（SWR 用途） | docker ps + curl 实测 |
| worker | ✅ **官方镜像容器**运行中（:3030，`--restart unless-stopped`，启动脚本 `setup-audit-2026-12-09/start-worker.sh`），`/api/health` → `{"status":"ok"}`；版本 4.95.0 与本地 schema 兼容（`git diff 240e2d083..5060ca7a0` 迁移改动为 0） | docker ps + curl 实测 |
| PG / CH / Redis / MinIO | ✅ 四容器 Up（healthy） | docker ps |
| 端到端摄入 | ✅ 实测验证：`POST /api/public/ingestion`（种子 key `pk-lf-1234567890`）→ HTTP 207 / event 201 → ~10s 后 trace 在 CH 可查 | 2026-12-10，trace `audit-e2e-1796871202`，`SELECT count() FROM traces WHERE id=...` = 1 |

> 运维备注：①worker 以容器运行后，本机摄入链路完整；但要**开发 worker/native 代码**仍需
> rustup + MSVC Build Tools（未装）。②v3 摄入 API 已弃用（响应带 `_deprecation` 横幅，
> Cloud 侧 2026-11-16 起除 score 外关闭）——本机写 trace/observation 应使用
> `POST /api/public/otel/v1/traces`，score 用 `POST /api/public/scores`。

---

## 10. 附录：数字复核命令

```bash
# 队列数（应输出 43）
sed -n '514,557p' packages/shared/src/server/queues.ts | grep -cE '= "'
# Prisma model 数（94）
grep -c "^model " packages/shared/prisma/schema.prisma
# tRPC router 数（73）
sed -n '81,155p' web/src/server/api/root.ts | grep -cE '^\s+\w+: \w+Router'
# 公共 REST 路由文件数（108）
find web/src/pages/api/public -name "*.ts" | wc -l
# worker 顶层消费器文件数（25）
ls worker/src/queues/*Queue.ts | wc -l
# CH canonical 迁移组数（61）
ls packages/shared/clickhouse/migrations/canonical/*.up.sql | wc -l
```

**取证分工留痕**：4 个并行只读代理（web / worker+native / 数据层+部署 / ai-gateway），
主会话独立复核 TL;DR 之外的全部关键计数与 §5 矩阵判定。行号对应 `dev @ 5060ca7a0`
工作区，上游合入后行号会漂移，以符号名（函数/常量/env 名）为准检索。
