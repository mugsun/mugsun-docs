# Backend overview

[mugsun-boot](https://github.com/mugsun/mugsun-boot) is the mugsun backend, built directly on `mugsun-core` `2.0.0` from Maven Central and packaged as a single executable JAR on Spring Boot 4.1, JDK 25, Jackson 3, and virtual threads.

Rather than a bare-bones CRUD starter, it ships production-ready RBAC, three multi-tenant isolation modes, GM/T cryptography, 8 object-storage providers, and live MLPS 2.0 Level 3 self-checks out of the box.

GIS, product analytics, and AI (Spring AI `2.0.3` plus an authenticated MCP Server) live in three optional modules that trim cleanly out of the JAR via Maven profiles when unused.

![Menu management page in the admin console](/readme/system-menu.png)

Boot supports **7 database products**, maintains **6 sets of primary SQL migrations**, and maps them to **4 dialect families**. [Choose a database in Mugsun Start](https://start.mugsun.com).

## Where to start

<div class="ms-cards">

- [Getting started](/en/guide/getting-started) Launch the full stack with Docker Compose or run from source.
- [Your first API](/en/boot/tutorial/first-api) Add a `GET /hello` endpoint and call it with a token.
- [Code generation](/en/boot/codegen/) Turn a table or AI data model into backend code, admin console pages, and menu SQL.
- [Features overview](/en/boot/features/) Explore 16 built-in features including workflow, storage, audit chains, and rate limiting.

</div>

## Quick launch

Requires JDK 25 LTS, Maven 3.9+, and Docker. `mugsun-core` `2.0.0` is downloaded automatically from Maven Central during build.

[Set database, Redis and initial admin passwords](/en/guide/ai-workflow#boot) in the shell running Compose. Start the backend in that same shell.

::: code-group

```bash [Run from source (GitHub)]
git clone https://github.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose up -d --wait    # Local PostgreSQL and Redis
./mvnw -pl mugsun-boot-server -am package -DskipTests
java -jar mugsun-boot-server/target/mugsun-boot.jar --spring.profiles.active=dev
```

```bash [Run from source (Gitee CN mirror)]
git clone https://gitee.com/mugsun/mugsun-boot.git && cd mugsun-boot
export MVNW_REPOURL=https://maven.aliyun.com/repository/public
MUGSUN_PG_IMAGE=registry.cn-beijing.aliyuncs.com/mugsun/postgis-pgvector:16-3.4 docker compose up -d --wait
./mvnw -pl mugsun-boot-server -am package -DskipTests
java -jar mugsun-boot-server/target/mugsun-boot.jar --spring.profiles.active=dev
```

```bash [Docker stack (GitHub · GHCR prebuilt)]
git clone https://github.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose -f docker-compose.full.yml up -d
docker compose -f docker-compose.full.yml run --rm init show
```

```bash [Docker stack (Gitee CN mirror)]
git clone https://gitee.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose -f docker-compose.full.yml -f docker-compose.cn.yml up -d --build
docker compose -f docker-compose.full.yml run --rm init show
```

:::

`docker-compose.full.yml` pulls prebuilt multi-arch GHCR images (`2.0.0`) by default; add `--build` to rebuild from modified source code.

A response from `curl http://localhost:8080/ping` confirms startup; dev API docs are available at <http://localhost:8080/swagger-ui/index.html>.

Always build and run from the repository root with `-am`. Launching the JAR without an active profile triggers production startup guards.

## Check architecture and migrations {#guards}

`ArchUnitArchitectureGuardTest` uses ArchUnit to inspect bytecode for layer violations and remote calls inside transactions.

`SqlAstMigrationGuardTest` uses JSqlParser to check column widths, defaults and soft-delete unique indexes in primary and analytics DDL.

Run both tests with the [full-stack guide](/en/guide/ai-workflow#checks). On a parse error, use the file and line in the report to locate the migration statement.

## Five modules and optional trimming

| Module | Role | Disable env var |
| --- | --- | --- |
| `mugsun-boot-core` | Always-on core: users, RBAC, tenancy, security, workflows, forms, reports, storage, audit | Always on |
| `mugsun-boot-gis` | Optional GIS: layers, scenes, spatial analysis, vector tiles, and basemap proxy | `MUGSUN_GIS_ENABLED` |
| `mugsun-boot-track` | Optional analytics: event ingestion, funnels, retention, journeys, error issues, replay | `MUGSUN_TRACK_ENABLED` |
| `mugsun-boot-ai` | Optional AI: Spring AI `2.0.3`, models, knowledge bases, orchestration, authenticated MCP Server | `MUGSUN_AI_ENABLED` |
| `mugsun-boot-server` | Executable launcher packaging all four modules by default | Entry point |

To package only the core module, switch Maven profiles (see [Architecture](/en/guide/architecture#two-layers-of-module-switches) for single-module profiles such as `-Pgis-only,'!full'`):

```bash
./mvnw -pl mugsun-boot-server -am package -DskipTests -Pbasic,'!full'
```

### Package Rename and Pruning CLI {#customize-cli}

A zero-dependency Python 3 script at `scripts/customize.py` generates a standalone project with your own Maven coordinates and Java root package:

```bash
python3 scripts/customize.py \
  --group-id com.acme.erp --artifact-id acme-erp --name "Acme ERP" \
  --package com.acme.erp --modules ai --db postgresql --output /tmp/acme-erp
```

- Supports `--modules all|none|gis,track,ai`, `--db` (single dialect or `all`), `--dry-run`, `--interactive`, and `--force`.
- Rewrites Maven coordinates and Java root packages while preserving upstream `com.mugsun:mugsun-bom` dependencies.
- Updates `AutoConfiguration.imports`, `@MapperScan`, `logback-spring.xml`, `Dockerfile`, and the Helm chart in place.
- For the turnkey public demo deployment kit (GHCR + Caddy 2 auto-HTTPS + reset script), see [Read-only demo mode](/en/boot/demo-mode#turnkey-deploy).

## Built-in capabilities

| Area | What ships in 2.0.0 |
| --- | --- |
| [Permissions & attachments](/en/boot/permissions) | Sa-Token RBAC, menu/button codes, private attachments, and direct upload allowlist |
| [Data permissions](/en/boot/datascope/) | Six `@DataScope` row rules plus `sys_api_scope` interface scoping |
| [Multi-tenancy](/en/boot/tenant/) | Three isolation modes: row `tenant_id`, dedicated schema, and dedicated database |
| [Workflow](/en/boot/features/workflow) | Built on Warm-Flow with gateways, parallel approvals, countersign, and AI pre-review |
| [Code generation](/en/boot/codegen/) | Import existing tables or model with AI to generate backend, admin console pages, and menu SQL |
| [Open platform & MCP](/en/boot/open-api) | OAuth2 (including PKCE), API keys, and authenticated `/api/mcp` server with audit logging |
| [Object storage](/en/boot/features/storage) | Eight providers: `local`, `minio`, `rustfs`, `aliyun`, `tencent`, `huawei`, `qiniu`, `s3` |
| [Crypto & security](/en/boot/crypto-keys) | SM4-GCM storage/transport, HMAC-SM3 blind index, Argon2id, TOTP MFA, per-tenant audit chain |
| [Logs & monthly partitions](/en/boot/features/log) | Six log tables, per-tenant chain verification, `scripts/pg-enable-log-partitions.sql`, batched purge |
| Read/write split & AppCDS | `@ReadOnly` replica failover via `mugsun-starter-datasource` `2.0.0` (zero 500s), layered AppCDS (~50% faster cold start), AST boundary guard |
| [Scheduled jobs](/en/boot/features/job) | PowerJob integration alongside lightweight `@Scheduled` tasks |

See [Features overview](/en/boot/features/) for dynamic rate limiting, rule chains, forms, reports, messaging, and holidays.

## Spring AI and live MCP Server

`mugsun-boot-ai` integrates Spring AI `2.0.3` model abstractions and `ChatClient` (`MugsunChatModel`, `MugsunEmbeddingModel`, `ChatClient.Builder`).

Application code can inject `ChatClient.Builder` directly using standard Spring AI idioms while still resolving per-tenant models from the console and enforcing `OutboundUrlValidator` SSRF checks.

It also runs a live authenticated MCP Server (`POST /api/mcp` via `McpServerController` and `McpAuthFilter`):

- Enforces API Key or OAuth2 bearer auth (`ai:mcp:invoke` permission), tenant isolation, and Bucket4j rate limiting.
- Exposes only enabled tools in the caller's tenant and records every `tools/call` in the tamper-evident audit chain with outbound SSRF validation.

Maven Enforcer still blocks unauthenticated Spring AI MCP auto-configuration and vendor HTTP starters so no outbound call bypasses security checks.

## Seven-database support matrix

PostgreSQL and KingbaseES share SQL scripts. They belong to the PostgreSQL family with openGauss. DM and Oracle form the Oracle family. MySQL and SQL Server each have their own family.

For `v2.0.0`, the primary SQL sequence is `V1 → V18 → V19 → V20 → V21`. The tracking database advances to `T7`. See the [upgrade guide](/en/boot/upgrade).

The table distinguishes tested databases from dialect support.

| Tier | Database | Maven profile / bootstrap | Verification status |
| --- | --- | --- | --- |
| Tier 1 (Live-verified) | PostgreSQL 16 (PostGIS + pgvector) | Built-in default, Flyway auto | 10.07M rows, 103 pages benchmarked |
| Tier 1 (Live-verified) | MySQL 8.4 (8.0+) | `-Pmysql`, Flyway auto | 10.07M rows, 91 pages & permanent CI |
| Tier 1 (Live-verified) | openGauss 6.0 (ARM64) | `gsql` import baseline; prepend `opengauss-jdbc:6.0.0`, disable Flyway | 10.07M rows, 91 pages verified |
| Tier 1 (Live-verified) | Dameng DM8 (ARM64) | `-Pdameng`, Flyway auto | 10.07M rows, 91 pages verified |
| Tier 1 (Live-verified) | KingbaseES V9 (ARM64) | `-Pkingbase`, shares PG baseline | 10.07M rows, 91 pages verified |
| Tier 2 (Dialect-supported) | Oracle 23c (19c+) | `-Poracle`, `migration-oracle/V1__baseline.sql` | Full baseline DDL, dialect & static guards |
| Tier 2 (Dialect-supported) | SQL Server 2022 | `-Psqlserver`, `migration-sqlserver/V1__baseline.sql` | Full baseline DDL, dialect & static guards |

Outside PostgreSQL, GIS falls back to in-app JTS and GeographicLib calculations, and AI knowledge bases fall back to keyword search or external Milvus.

See [Xinchuang & multi-database](/en/guide/xinchuang), [Security & quality](/en/guide/security), and [Benchmarks](/en/guide/benchmark) for full details.

## Current limitations

- PostGIS and pgvector extensions are PostgreSQL-only; PostgreSQL or MySQL 8 is recommended for the tracking database.
- PowerJob distributed tasks require a separate PowerJob Server with `POWERJOB_ENABLED=true`.
- Production requires Redis; in dev mode without Redis, `RedisDevFallbackEnvironmentPostProcessor` degrades automatically with a warning.

## Before going live

<div class="ms-cards">

- [Configuration](/en/boot/configuration) Environment variables and startup guards grouped by topic.
- [Keys and encryption](/en/boot/crypto-keys) SM4-GCM, blind indexes, SM2 keys, and Argon2id password storage.
- [Security checklist](/en/boot/security-checklist) Read-only verification commands and live MLPS 2.0 Level 3 report.
- [Upgrade guide](/en/boot/upgrade) Single-baseline migration and breaking security defaults.

</div>
