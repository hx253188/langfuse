#!/usr/bin/env bash
# 用官方 worker 镜像补齐本地摄入链路（本机无 Rust 工具链时的替代运行方式）。
# 原理：从仓库 .env 白名单提取 worker 所需变量（纯文本解析，不做 shell 展开，
# 跳过多行值如 gateway PEM），把主机地址翻译成容器网络地址（四个存储都在
# langfuse-network 上，容器名互通），再以官方镜像启动 worker 容器。
#
# 版本说明：镜像 tag 4 = v4.95.0，与本地 dev 检出（4.95.0 + 4 commits）之间迁移改动为 0，
# schema 兼容已验证（git diff 240e2d083..5060ca7a0 无 migrations 变更）。
#
# 用法: bash setup-audit-2026-12-09/start-worker.sh
# 停止: docker rm -f langfuse-worker
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

ENV_FILE=$(mktemp)
trap 'rm -f "$ENV_FILE"' EXIT

# 1) 白名单提取：worker 需要的变量前缀（其余如 web 的 NEXTAUTH_*、gateway 的 PEM 一律不传）
ALLOW_RE='^(DATABASE_URL|DIRECT_URL|PORT|SALT|LANGFUSE_SALT|ENCRYPTION_KEY|NEXTAUTH_SECRET|LANGFUSE_TELEMETRY_ENABLED|LANGFUSE_LOG_LEVEL|LANGFUSE_LOG_FORMAT|CLICKHOUSE_|REDIS_|LANGFUSE_S3_|LANGFUSE_INGESTION_|LANGFUSE_CLICKHOUSE_|QUEUE_CONSUMER_|LANGFUSE_EVAL|LANGFUSE_LLM_AS_JUDGE|LANGFUSE_CODE_EVAL|LANGFUSE_EXPERIMENT|LANGFUSE_TRACE_UPSERT|LANGFUSE_TRACE_DISPATCH|LANGFUSE_TOPICS|LANGFUSE_OTEL_|LANGFUSE_WORKER|LANGFUSE_EVENT_PROPAGATION|LANGFUSE_EVENTS_DISPATCH|LANGFUSE_DATASET|LANGFUSE_BATCH|LANGFUSE_BLOB|LANGFUSE_POSTHOG|LANGFUSE_MIXPANEL|LANGFUSE_WEBHOOK|LANGFUSE_DATA_RETENTION|LANGFUSE_USAGE|LANGFUSE_METERING|LANGFUSE_MAX_HISTORIC)'

while IFS= read -r line || [ -n "$line" ]; do
  line="${line%$'\r'}"
  [ -z "$line" ] && continue
  [[ "$line" =~ ^[[:space:]]*# ]] && continue
  key="${line%%=*}"
  val="${line#*=}"
  # 去成对包裹引号；仍含引号说明是多行值（PEM 等），worker 不需要，跳过
  val="${val%\"}"; val="${val#\"}"
  [[ "$key" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]] || continue
  [[ "$val" == *'"'* ]] && continue
  [[ "$key" =~ $ALLOW_RE ]] || continue
  printf '%s=%s\n' "$key" "$val" >> "$ENV_FILE"
done < .env

# 2) 覆盖为主机名 → 容器网络地址（追加在文件末尾，docker 后写生效）
cat >> "$ENV_FILE" <<'EOF'
DATABASE_URL=postgresql://postgres:postgres@langfuse-postgres:5432/postgres
DIRECT_URL=postgresql://postgres:postgres@langfuse-postgres:5432/postgres
CLICKHOUSE_URL=http://langfuse-clickhouse:8123
REDIS_HOST=langfuse-redis
REDIS_PORT=6379
PORT=3030
EOF
for v in LANGFUSE_S3_EVENT_UPLOAD_ENDPOINT LANGFUSE_S3_MEDIA_UPLOAD_ENDPOINT LANGFUSE_S3_BATCH_EXPORT_ENDPOINT; do
  printf '%s=http://langfuse-minio:9000\n' "$v" >> "$ENV_FILE"
done

# 3) 幂等启动
docker rm -f langfuse-worker >/dev/null 2>&1 || true
docker run -d --restart unless-stopped --name langfuse-worker \
  --network langfuse-network \
  -p 127.0.0.1:3030:3030 \
  --env-file "$ENV_FILE" \
  docker.langfuse.com/langfuse/langfuse-worker:4

echo "worker 容器已启动。"
echo "  日志:   docker logs -f langfuse-worker"
echo "  健康:   curl http://localhost:3030/health"
echo "  停止:   docker rm -f langfuse-worker"
