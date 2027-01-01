---
title: Architecture
description: Repository responsibilities, storage, security boundaries, and two-layer module switches in mugsun 2.0.0.
---

# Architecture

mugsun offers a modular monolith (`mugsun-boot`) and microservices (`mugsun-cloud`). The console and mobile app use the same client contracts across both deployments.

Compared to splitting a dozen microservices on day one, a modular single JAR eliminates registry and distributed-transaction ops overhead while still scaling horizontally via Redis.

<ArchDiagram />

Boot requires only PostgreSQL and Redis by default. Profiles support MySQL, openGauss, Dameng DM8, and KingbaseES.

## Repository roles

| Repository | Responsibility | Delivery |
| --- | --- | --- |
| [mugsun-boot](/en/boot/) | Core monolith plus optional analytics, GIS, and AI modules with Flyway migrations | Single JAR, HTTP `8080` |
| [mugsun-cloud](/en/cloud/) | 6 core + 4 optional autonomous services, 8 isolated DBs, Outbox, and Cell routing | Separate services or a combined Cell, gateway `8080` |
| [mugsun-pc](/en/pc/) | Admin console with backend-driven menus, routes, and button permissions | SPA, dev port `3006` |
| [@mugsun/track-web](/en/track/) | Browser product analytics SDK, decoupled from admin console | npm `@mugsun/track-web` |
| [mugsun-core](/en/core/) | Shared response wrapper, error handling, cache, lock, and 17 Starters | Maven Central `com.mugsun` |
| [ms-ui](/en/uniappx/) | uni-app x Vapor-mode component library, backend-agnostic | [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui) |
| [mugsun-app](/en/app/) | Five-platform mobile app starter with auth, compliance, offline queue, and AI scaffolds | 12-page starter shell (`mock` / `rest` / `mugsun-boot`) |
| [mugsun-start](/en/start/) | Four-mode scaffolding, local containers, and live preview | [start.mugsun.com](https://start.mugsun.com) / Docker / CLI |

`mugsun-boot` runs on JDK 25, Spring Boot 4.1, and Jackson 3, pulling `mugsun-core 2.0.0` directly from Maven Central.

The console and mobile app use HTTP and WebSocket without depending on Java code or `mugsun-core`.

## Storage and single-baseline migrations

Default deployments separate the primary business database `mugsun` from the analytics database `mugsun_track`.

- After frozen `V1__baseline.sql`, six dialects ship matching `V18` performance indexes and `V19` per-tenant audit chain migrations.
- Analytics ships `T1__baseline.sql` and `T5__track_perf_indexes.sql` for PostgreSQL and MySQL 8, with monthly partitioning on PostgreSQL.
- On PostgreSQL, `scripts/pg-enable-log-partitions.sql` upgrades the five high-volume main log tables to native monthly partitions.
- Redis powers Sa-Token sessions, JetCache distributed caching, distributed locks, dynamic rate limits, and WebSocket broadcast.
- `@ReadOnly` read/write splitting via `mugsun-starter-datasource` (`2.0.0`) combines 2s write-sticky primary routing and active replica health checks for zero-500 failover on standby outages.

`mugsun-boot` enforces acyclic domain boundaries via `DomainModuleBoundaryGuardTest` using JDK AST scanning.

## Monolith to microservices evolution

Start with `mugsun-boot` to reduce operational overhead. Consider [mugsun-cloud](/en/cloud/) when teams need independent domain releases or tenant-specific deployments.

| Dimension | Monolith (`mugsun-boot`) | Microservices (`mugsun-cloud`) |
| --- | --- | --- |
| Process topology | 1 executable JAR (optional modules trimmed by profile) | 6 required core + 4 optional services (25 modules) |
| Data ownership | Main DB + Track DB with `@ReadOnly` read/write split | 8 isolated domain databases + Transactional Outbox |
| Code maintenance | Domain boundary tests prevent cycles in `com.mugsun.boot.*` | Domain services maintain `com.mugsun.cloud.*` independently |
| Scaling primitives | Horizontal replicas + Redis Pub/Sub + PG log partitions | `MUGSUN_SYSTEM_ROLE`, Cell gateway, minimal K8s profile |

Before switching, compare HTTP responses, access decisions, and WebSocket handshakes. See [Boot and Cloud architecture guardrails](/en/guide/boot-cloud-parity) for acceptance checks and the shared domain proposal.

See [Xinchuang & multi-DB](/en/guide/xinchuang) for database verification tiers and switching commands.

## Security isolation and built-in integrations

Authentication, multi-tenancy, row-level data scope, and API permissions are all enforced server-side.

- Auth & crypto: Sa-Token sessions, concurrency-bounded Argon2id password hashing, TOTP MFA, and SM2/SM3/SM4-GCM GM/T crypto.
- Multi-tenancy: three isolation modes — shared `tenant_id` column, dedicated schema, and dedicated database.
- Row & API scope: six `@DataScope` rules combined with `sys_api_scope` path allow-lists.
- Audit & protection: SM3 hash-chain plus SM2 signatures on operation logs, and Redis-synced dynamic rate limiting.

See [Security & quality](/en/guide/security) for the defense-in-depth layout and MLPS 2.0 Level 3 self-checks.

| Integration | Count | Supported providers |
| --- | --- | --- |
| Object storage | 8 | Local, MinIO, RustFS, Aliyun OSS, Tencent COS, Huawei OBS, Qiniu, S3-compatible |
| SMS channels | 6 | Aliyun, Tencent Cloud, Huawei Cloud, Qiniu, Yunpian, CTYun |
| Report datasets | 5 | `user_status`, `tenant_user`, `dept_user`, `role_user`, `user_growth_7d` |

`SysReportController` only queries registered read-only datasets and never executes arbitrary SQL submitted from clients.

## Two layers of module switches {#two-layers-of-module-switches}

Analytics, GIS, and AI support two layers of switches: Maven profiles at build time and environment variables at runtime.

```bash
# Package core only (omit analytics, GIS, and AI)
./mvnw -pl mugsun-boot-server -am package -DskipTests -Pbasic,'!full'
```

| Profile | Effect |
| --- | --- |
| `full` (default) | Includes core plus analytics, GIS, and AI |
| `basic` | Includes `mugsun-boot-core` only (must pair with `'!full'`) |
| `gis-only` `track-only` `ai-only` | Core plus one optional module (must pair with `'!full'`) |
| `mysql` `dameng` `kingbase` `oracle` `sqlserver` | Adds the matching JDBC driver and migration support |

Disable any bundled module at startup without rebuilding the JAR:

- `MUGSUN_TRACK_ENABLED=false`: disables analytics (environment variable only).
- `MUGSUN_GIS_ENABLED=false`: disables GIS (also toggleable via `gis.module.enabled`).
- `MUGSUN_AI_ENABLED=false`: disables AI (also toggleable via `ai.module.enabled`).

Disabled modules return 404 and disappear from menus while preserving existing role grants if re-enabled later.

| Value | Env var and yml | System parameter |
| --- | --- | --- |
| Unset | Enabled | Enabled |
| Empty string | Startup fails | Enabled |
| `true` / `false` | Enabled / disabled | Enabled / disabled |
| Anything else | Startup fails | Rejected on save |

In `mugsun-pc`, set `VITE_ENABLE_GIS`, `VITE_ENABLE_TRACK`, or `VITE_ENABLE_AI` to `false` and rebuild to strip frontend modules.

## End-to-end request conventions

- The development proxy or Nginx strips the `/api` prefix and forwards requests to Boot or the Cloud gateway.
- WebSocket clients connect to `/ws/message` with a single-use ticket. Close the old connection and request a new ticket when switching backends.
- Session tokens travel in the `Authorization` header (without `Bearer`) and default to `sessionStorage`.
- `@mugsun/track-web` posts events to `/track/collect` using `appKey` with no user session token.
- Open API and the built-in AI MCP Server (`McpServerController`) enforce API Key or OAuth2 authentication.

## Next steps

<div class="ms-cards">

- [Microservices overview](/en/cloud/) Explore `mugsun-cloud` 6 core + 4 optional topology, 8 DBs, and Cell routing.
- [Performance benchmarks](/en/guide/benchmark) See how this architecture behaves at 10M rows and 200 VUs.
- [Security & quality](/en/guide/security) Explore GM/T crypto, tenant isolation, and CI quality gates.
- [Xinchuang & multi-DB](/en/guide/xinchuang) Review the 7-database matrix and ARM64 validation.

</div>
