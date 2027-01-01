---
title: Production Deployment & Go-Live
description: Production topology, secret generation, Nginx WebSocket/SSE rules, JVM and database tuning, health probes, backup/rollback, and interactive pre-launch checklist for mugsun 1.1.0.
---

# Production Deployment & Go-Live

Most production incidents on day one trace back to missing secrets, broken proxy headers, oversized connection pools, or missing observability.

This playbook distills verified `1.1.0` settings directly from `mugsun-boot` and `mugsun-pc` production configs into a repeatable launch guide.

## Recommended Production Topology

A resilient cluster needs just four core components and scales horizontally across backend replicas via Redis Pub/Sub:

| Tier | Component | Production Baseline |
| --- | --- | --- |
| Edge & console | TLS gateway + `mugsun-pc` (non-root Nginx `uid=101`) | Serves static assets (0 `.map`/0 `eval`), proxies `/api/` with WebSocket & SSE |
| Backend | `mugsun-boot` (1+ replicas with `prod` profile) | Internal port `8080` only; 40s container `stop_grace_period` (20s app drain) |
| Database | PostgreSQL 16 / MySQL 8 / domestic DB (dedicated host) | Strict ACID durability + scheduled backups; isolated `mugsun_track` DB |
| Cache & pub/sub | Redis 7 (primary/replica or sentinel with strong password) | Powers Sa-Token sessions, JetCache broadcast, rate limits, and WS fan-out |
| Object storage | Any of 8 providers (MinIO/RustFS/cloud OSS/local) | Local anonymous `/file/**` disabled in `prod`; private files use signed URLs |

Never publish database or Redis ports to the public internet; expose only your HTTPS 443 entrypoint.

## Secret Generation and Environment Injection

Always run production with `--spring.profiles.active=prod` and inject secrets via environment variables or mounted secret files — never commit plaintext keys.

Generate all GM/T keypairs, an initial password, and the file signing secret on the host with the bundled script:

```bash
# Requires OpenSSL 1.1.1+ with SM2 support; restrict permissions to 0600 and never commit
cd mugsun-boot
./scripts/gen-keys.sh --all > /etc/mugsun/boot.env
echo "MUGSUN_SM4_INDEX_KEY=$(openssl rand -hex 32)" >> /etc/mugsun/boot.env
chmod 600 /etc/mugsun/boot.env
```

Core required environment variables under `prod` (add SMTP, SMS, and PowerJob only when needed):

| Environment Variable | Required | Purpose & Validation |
| --- | --- | --- |
| `SPRING_PROFILES_ACTIVE` | Yes | Set to `prod` (disables Swagger & mock login, enforces `strict-keys`) |
| `JDBC_URL` / `JDBC_USERNAME` / `JDBC_PASSWORD` | Yes | Primary DB credentials; configure `TRACK_JDBC_URL` separately for analytics |
| `REDIS_HOST` / `REDIS_PORT` / `REDIS_PASSWORD` | Yes | Redis connection; special password chars are percent-encoded automatically |
| `MUGSUN_INIT_PASSWORD` | Yes | Initial `admin` password (missing fails startup); must be changed on login |
| `MUGSUN_SM4_KEY` | Yes | 32-char hex master field encryption key (fail-closed if missing or malformed) |
| `MUGSUN_SM4_INDEX_KEY` | Recommended | Dedicated HMAC-SM3 blind-index key; must differ from `MUGSUN_SM4_KEY` |
| `MUGSUN_SM2_PRIVATE_KEY` / `MUGSUN_SM2_PUBLIC_KEY` | Yes | SM2 login/reset/register transport keypair (fail-closed in `prod`) |
| `MUGSUN_API_KEY` | Multi-replica | 32-char hex API payload key; must match across replicas or ephemeral containers |
| `MUGSUN_SIGN_PRIVATE_KEY` / `MUGSUN_SIGN_PUBLIC_KEY` | Multi-replica | Dedicated SM2 audit hash-chain signing keypair; must match across replicas |
| `MUGSUN_FRONT_URL` | Yes | Full `https://` admin console origin for OAuth consent redirects |
| `MUGSUN_OPENAPI_TRUSTED_PROXIES` | Behind proxy | Exact upstream Nginx/gateway CIDRs (e.g. `10.0.0.10/32`); never `0.0.0.0/0` |
| `MUGSUN_FILE_SIGN_SECRET` | Local direct | At least 32 chars when local direct download is enabled; shared across replicas |

::: warning Never delete secret volumes while keeping database volumes
If you adopt the split-secret volume layout from `docker-compose.full.yml`, the DB password is written only during initial bootstrap; regenerating secrets without resetting DB credentials causes auth failures.
:::

## Nginx Reverse Proxy, WebSocket, and SSE Rules

The bundled `mugsun-pc` non-root Nginx image (`docker/nginx/default.conf.template`) ships production-ready defaults.

If you manage your own Nginx or edge load balancer, ensure `/api/` includes these headers and timeouts:

```nginx
# Placed inside http {} (e.g. top level of conf.d/*.conf)
map $http_upgrade $connection_upgrade {
  default upgrade;
  ''      close;
}

# Placed inside server {}
location /api/ {
  proxy_pass http://mugsun-boot:8080/;
  proxy_http_version 1.1;
  proxy_set_header Host $host;
  proxy_set_header X-Real-IP $remote_addr;
  proxy_set_header X-Forwarded-For $remote_addr;
  proxy_set_header X-Forwarded-Proto $scheme;
  proxy_set_header Upgrade $http_upgrade;
  proxy_set_header Connection $connection_upgrade;
  proxy_read_timeout 300s;
  proxy_buffering off;
}
```

- `Upgrade`, `Connection`, and `proxy_http_version 1.1` are required for WebSocket notifications to connect.
- `proxy_buffering off` and a `300s` read timeout prevent premature cuts on SSE AI streaming and large CSV exports.
- When another gateway sits in front of `mugsun-pc`, align both `MUGSUN_GATEWAY_CIDRS` and `MUGSUN_OPENAPI_TRUSTED_PROXIES`.

## JVM, Connection Pool, and Database Tuning

These baselines were validated across 10M-row endurance runs; see [Performance benchmarks](/en/guide/benchmark) for full evidence:

```bash
java -Xms2g -Xmx4g \
  -XX:+UseZGC -XX:+ZGenerational \
  -Djdk.tracePinnedThreads=full \
  -jar mugsun-boot.jar --spring.profiles.active=prod
```

| Tuning Area | Recommended Baseline | Rationale |
| --- | --- | --- |
| Container & cold start | `jarmode=tools` layers + JDK 21 AppCDS (`/app/app.jsa`) | Built into `mugsun-boot` and `mugsun-cloud` Dockerfiles; cuts cold start by ~50% |
| JVM heap & GC | `-Xms2g -Xmx4g`, Generational ZGC or G1GC | Smooth GC cycles; `-Djdk.tracePinnedThreads=full` catches virtual-thread pinning |
| HikariCP pool | `maximum-pool-size = 32 ~ 64` per replica | Follow `cores × 2 ~ 4`; oversized pools (e.g., 500) cause DB context-switch collapse |
| Read/write splitting | `@ReadOnly` + 2s write stickiness + `ReadReplicaHealthTracker` | Routes reads to standby replicas; evicts dead replicas in `2.41 s` with `0` HTTP 500s |
| Monthly log partitions (PG) | `scripts/pg-enable-log-partitions.sql` + `LogPartitionManager` | Native monthly RANGE partitioning on 5 log tables with millisecond `DROP PARTITION` |
| DB durability config | Apply templates in `mugsun-boot/deploy/db-tuning/` | Keeps strict ACID on while sustaining fast 10M-row index plans |
| Graceful shutdown | Container `stop_grace_period: 40s` (60s for DB) | Prevents killing in-flight transactions or audit hash-chain commits |

See [Xinchuang & multi-DB](/en/guide/xinchuang) for non-PG profiles and [Microservices Deployment](/en/cloud/deploy) for minimal Kubernetes Helm deploys.

## Health Probes, Structured Logs, and Scheduled Security Checks

![Server monitor showing live JVM heap, threads, and runtime health](/screenshots/features/monitor.png)

| Signal | Endpoint / Variable | Production Guidance |
| --- | --- | --- |
| Liveness & readiness | `GET /actuator/health/liveness` & `/readiness` | Public probe endpoints; console container exposes `GET /healthz` |
| Prometheus metrics | `GET /actuator/prometheus` | Requires login + `sys:monitor:list`; never expose publicly |
| Structured JSON logs | `MUGSUN_LOG_FORMAT=json` | Emits native Spring Boot 4 ECS JSON with `traceId`; error logs kept 90 days |
| OTLP tracing | `MUGSUN_OTLP_ENABLED=true` & `MUGSUN_OTLP_ENDPOINT` | Exports HTTP and `@Async` virtual-thread spans to Tempo or OTel Collector |
| Audit chain verify | `GET /system/oper-log/verify` (or Operation Log UI) | Schedule daily verification of the SM3+SM2 chain to catch any tampered ID |
| MLPS Level 3 check | `GET /system/security/compliance-report` | Verify `ProdHardeningGuard`, Argon2id, SM4-GCM, and TOTP status after deploys |

::: details Why is the mail health indicator disabled by default?
`application.yml` sets `management.health.mail.enabled=false` so `/actuator/health` does not report 503 when SMTP is not configured. Re-enable it after configuring a live mail server.
:::

## Backup, Rollback, and Zero-Surprise Upgrades

1. Take full snapshots of `mugsun`, `mugsun_track`, and secret files before every release.
2. Dry-run incremental Flyway migrations and smoke tests in staging before rolling out production replicas.
3. Roll back by restoring the previous image together with the pre-upgrade database snapshot rather than downgrading mutated schemas in place.
4. To rotate `MUGSUN_SM4_KEY`, back up first and follow `Sm4KeyMigrationTool` in [Keys and encryption](/en/boot/crypto-keys#migrate).

## Interactive Pre-Launch Checklist

Tick each item as you verify it — progress saves automatically in your local browser storage:

- [ ] Launched with `SPRING_PROFILES_ACTIVE=prod`; `springdoc` and mock social login are disabled
- [ ] Generated unique secrets via `scripts/gen-keys.sh --all` and changed the initial `admin` password
- [ ] Configured a dedicated `MUGSUN_SM4_INDEX_KEY` distinct from `MUGSUN_SM4_KEY`
- [ ] Shared `MUGSUN_API_KEY`, SM2 audit signing keys, and `MUGSUN_FILE_SIGN_SECRET` across all replicas
- [ ] Restricted `MUGSUN_OPENAPI_TRUSTED_PROXIES` and `MUGSUN_GATEWAY_CIDRS` to exact proxy CIDRs (no `0.0.0.0/0`)
- [ ] Configured Nginx `/api/` with WebSocket `Upgrade`/`Connection` headers and `proxy_buffering off`
- [ ] Isolated database and Redis on a private network with `deploy/db-tuning/` templates and automated backups
- [ ] Wired `/actuator/health/readiness`, `MUGSUN_LOG_FORMAT=json`, and scheduled audit chain verification
- [ ] Checked `GET /system/security/compliance-report` and completed the read-only [Security checklist](/en/boot/security-checklist)

## Next steps

<div class="ms-cards">

- [Security checklist](/en/boot/security-checklist) Run copy-paste read-only `curl` checks before going public.
- [Configuration](/en/boot/configuration) Full reference of backend environment variables and startup guards.
- [Docker deployment (Console)](/en/pc/deploy-docker) Non-root Nginx hardening, gateway CIDRs, and CSP setup.
- [Error reference](/en/guide/errors#startup) Diagnose production startup guards and database migration checks fast.

</div>
