---
title: Microservices Overview
description: Autonomous domain microservices in mugsun-cloud — 6 core + 4 optional services, 8 isolated databases, Transactional Outbox, per-tenant audit chains, PostgreSQL monthly partitions, and Cell-Based routing.
---

# Microservices Overview

[mugsun-cloud](https://github.com/mugsun/mugsun-cloud) is the autonomous domain-microservices edition of mugsun, keeping 100% API and WebSocket compatibility with the `mugsun-pc` admin console.

Cloud builds with JDK 25 and runs on Java 25. The default split topology has 6 core and 4 optional services under `com.mugsun.cloud.*`.

Every service owns its domain code under `src/main/` with zero `src/boot/` mirrors and zero copy-sync scripts.

Eight isolated domain databases and Transactional Outbox event decoupling are enabled by default, paired with Cell-Based gateway routing for 10M-row multi-tenant scale.

## Choose a deployment model

| Situation | Start with | Deployment |
| --- | --- | --- |
| Small or midsize project, or a single team | [mugsun-boot](/en/boot/) by default | Build and deploy one application |
| Multiple teams releasing domains separately | mugsun-cloud Split | Separate services and databases by domain |
| Tenants need isolated groups of services | mugsun-cloud Cell | Route each tenant to its assigned cell |
| An independent service with its own domain model | [mugsun-core](/en/core/) | Import the BOM and select Starters |

## Where to start

<div class="ms-cards">

- [Deploy & Governance](/en/cloud/deploy) Docker AOT, minimal K8s Helm profile, MELT observability, and chaos benchmarks.
- [Architecture](/en/guide/architecture) Compare the modular monolith `mugsun-boot` and `mugsun-cloud` boundaries.
- [Core Libraries](/en/core/) Review Spring Boot `4.1.4`, `mugsun-starter-datasource`, and Outbox foundations.
- [Xinchuang & Multi-DB](/en/guide/xinchuang) Six-dialect migrations and ARM64 domestic database tuning guides.

</div>

## Service topology (6 core + 4 optional)

In split deployments, `auth`, `system`, `flow`, `resource`, and `log` use executable `*-exec.jar` files with the `exec` classifier.

Alternatively, `mugsun-cloud-cell.jar` combines those five services in one process on port `8100`. The gateway still runs separately on `8080`.

The table lists the services and ports for split deployments. The admin console connects through the gateway.

| Tier | Service | Port | Physical DB | Core Responsibilities |
| --- | --- | ---: | --- | --- |
| Core | `mugsun-gateway` | 8080 | None | WebFlux edge gateway, routing, rate limits, canary lanes, Cell isolation, WS guard |
| Core | `mugsun-auth` | 8100 | `mugsun_auth` | Login/register, behavioral captcha, TOTP MFA, social login, OAuth2, sessions |
| Core | `mugsun-system` | 8101 | `mugsun_system` | RBAC, tenants, notices, workbench, reports, codegen, forms, jobs, WS, cloud console |
| Core | `mugsun-log` | 8105 | `mugsun_log` | Six log types, per-tenant SM3+SM2 audit chain verification, partition cleanup |
| Core | `mugsun-resource` | 8109 | `mugsun_resource` | Streaming file upload/download, multi-cloud OSS configs, avatars, SMS delivery |
| Core | `mugsun-flow` | 8110 | `mugsun_flow` | Warm-Flow process design, tasks, approvals, countersign, AI pre-review nodes |
| Optional | `mugsun-gis` | 8102 | `mugsun_gis` | 2D/3D layers, spatial features, scenes, and PostGIS/JTS analysis |
| Optional | `mugsun-track` | 8103 | `mugsun_track` | Product analytics ingestion, funnels, retention, error issues, session replay |
| Optional | `mugsun-ai` | 8104 | `mugsun_ai` | Model gateway, pgvector RAG KB, app canvas, `/v1/**`, authenticated MCP Server |
| Optional | `mugsun-admin` | 8200 | None | Spring Boot Admin monitor (direct authenticated port, not routed via gateway) |

Notices, workbench, reports, codegen, online forms, and scheduled jobs live inside `mugsun-system`, eliminating 4 low-traffic micro-fragment processes.

All 652 endpoints and `/ws/message` stay 100% drop-in compatible with `mugsun-pc`.

## Module layering and compile-time guards

The modules form a dependency DAG enforced by Maven Enforcer and architecture tests:

```text
mugsun-cloud-contracts (107 classes, pure JDK SPI / DTO / events, 0 framework deps)
        ↑
mugsun-cloud-config    (Nacos Config / log redaction / CIDR / demo gate, no web stack)
        ↑
mugsun-cloud-rpc       (Spring 7 @HttpExchange / HttpServiceProxyFactory / HMAC / mTLS / lane / bulkhead)
        ↑
mugsun-cloud-api/*     (8 cross-service API modules depending only on contracts + rpc)
        ↑
mugsun-cloud-common    (84 lean runtime classes, 0 Mappers / 0 @Table)
        ↑
mugsun-cloud-services/* (Autonomous domain services owning entities, Mappers, and 6-dialect DDL)
```

- `mugsun-cloud-contracts` carries zero Spring or persistence dependencies; all 8 `*-api` modules forbid depending on `common`.
- `mugsun-cloud-common` shrank from 305 to 84 classes, guarded by `CommonLayerPurityTest`.
- `NoBootSyncDirGuardTest` and `NoBootPackageGuardTest` enforce zero `src/boot/` mirrors and zero legacy packages.

## Eight isolated databases and Transactional Outbox

Each domain connects exclusively to its own physical database with autonomous six-dialect Flyway migrations guarded by `MigrationLock`:

- Seven primary domains own `V1`, `V2`, and tenant audit chain migrations under `db/migration{,-mysql,-dm,-og,-oracle,-sqlserver}/<domain>/`.
- `mugsun-track` owns `T1__baseline.sql` and `T5__track_perf_indexes.sql` under `db/track/migration{,-mysql}/`.
- Table ownership is declared in `scripts/split-db-ownership.json` and verified by `check_domain_db_isolation.py --all-dialects`.

Cross-service cleanup no longer performs synchronous remote calls inside database transactions. Instead, it uses Transactional Outbox with idempotent consumers:

| Domain Event | Publisher | Consumers | Reliability & Idempotency |
| --- | --- | --- | --- |
| `TenantDeletedEvent` | `mugsun-system` | `auth`, `ai`, `flow`, `resource`, `gis`, `track` | Atomic `sys_tx_outbox` write + `IdempotentConsumerGuard` per consumer |
| `FeedbackDeletedEvent` | `mugsun-system` | `resource` | Local commit succeeds immediately; attachment cleanup runs asynchronously |
| `UserRevokedEvent` | `mugsun-system` | `auth` | Kicks active sessions and revokes tokens asynchronously after deactivation |

The governance dashboard exposes `/system/cloud/outbox/summary` and `/system/cloud/outbox/replay` for one-click dead-letter replay.

## Scale-ready architectural primitives

### Per-tenant audit hash chains and PostgreSQL monthly partitions

- All six dialects add `sys_oper_log_tenant_chain`, giving each tenant an independent row lock, chain head hash, and truncation anchor to eliminate global single-row lock contention.
- On PostgreSQL, five high-volume log tables in `mugsun_log` (`sys_api_log`, `sys_error_log`, `sys_oper_log`, `sys_login_log`, `sys_usual_log`) use native monthly `RANGE` partitioning.
- Startup and `LogPartitionMaintenanceJob` pre-create three months ahead plus a `default` partition, and retention cleanup executes millisecond `DROP PARTITION` while preserving per-tenant anchors.

### Event-driven shared state sync (Redis Pub/Sub)

`SharedStateSyncTask` replaces high-frequency 1-second polling with instant version broadcasts on Redis Pub/Sub channel `mugsun:shared-state:events`.

Measured cross-replica `DataScope` rule propagation completes in `172–220 ms`, backed by a jittered 5-minute fallback reconciliation loop with automatic resubscribe.

### Web vs. Worker role separation (`MUGSUN_SYSTEM_ROLE`)

`mugsun-cloud-system` separates online traffic from background schedulers through `MUGSUN_SYSTEM_ROLE`:

| Value | Behavior | Best For |
| --- | --- | --- |
| `all` (default) | Serves online HTTP/WS and background jobs in one process | Local dev and compact deployments |
| `web` | Online HTTP/WS only; forcefully disables PowerJob and heavy schedulers; registers in discovery | High-availability serving and HPA autoscaling |
| `worker` | Runs all 6 PowerJob processors and background jobs with `register-enabled=false` | Isolated batch processing without competing for serving CPU |

### Cell-Based multi-tenant gateway routing

Enable `MUGSUN_GATEWAY_CELLS=true` to hot-reload `mugsun-gateway-cells.yaml` from Nacos for strict tenant cell isolation:

```yaml
default-cell: shared
cells:
  - name: cell-vip-a
    tenants: ["vip001", "vip002"]
    strict: true
  - name: cell-shard-1
    shard-weight: 64
    strict: false
```

- `CellFilter` strips client-spoofed `X-Mugsun-Cell` headers at the edge and forwards only the gateway-computed cell tag.
- When a `strict: true` cell has zero healthy instances, the gateway returns `503` directly with zero leakage to `shared`.
- Authenticated requests carrying a bare `Authorization` token without `X-Tenant-Id` resolve their tenant via Redis (`MUGSUN_GATEWAY_RATE_LIMIT_REDIS_URI`).
- Cell routing composes orthogonally with canary lanes (`mugsun-gateway-lanes.yaml`): select Cell first, then `base` vs. `canary` inside that Cell.

### Read/write splitting and Zero-Trust 2.0

- Read/write splitting, Transactional Outbox (`MugsunOutboxAutoConfiguration`), and OTLP tracing consume Maven Central `mugsun-core` `2.0.0` starters directly (`mugsun-starter-datasource`, `mugsun-starter-tx`, `mugsun-starter-trace`), with `CloudInfrastructureConfig` providing thin SPI adapters for tenant routing, write-sticky actors, and Micrometer metrics.
- Internal `/inner/**` RPC enforces HMAC-SHA256 mutual signing, Nonce replay protection, and `strict-allowlist=true` by default, with optional mTLS.
- The gateway WebSocket guard rejects unauthorized `Origin` headers with `403` (zero 101 upgrades) and missing tickets with `401`.

## Next steps

<div class="ms-cards">

- [Deploy & Governance](/en/cloud/deploy) Docker Compose, AOT, minimal K8s Helm profile, and MELT stack setup.
- [Architecture](/en/guide/architecture) Shared security, storage, and module conventions across Boot and Cloud.
- [Benchmarks](/en/guide/benchmark) 10M-row single-node proofs and multi-replica chaos results.
- [Core Libraries](/en/core/) Spring Boot `4.1.4` baseline and shared `mugsun-starter-datasource`.

</div>
