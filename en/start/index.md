---
title: Project generator
description: "mugsun-start 1.1.0 project generator (start.mugsun.com): Swiss editorial spec sheet, full-canvas source inspector, four project types, 7 database dialects, optional local containers, and CLI."
---

# Project generator

[mugsun-start](https://github.com/mugsun/mugsun-start) is the official Mugsun scaffold generator (catalog `v1.1.0`), live at [start.mugsun.com](https://start.mugsun.com).

Configure project type, coordinates, database, modules, and optional local containers on a single-screen Swiss spec sheet, then inspect code and steps on demand.

The generator service runs on JDK 25, Spring Boot 4, and Jackson 3 with zero database or session state, usable online or self-hosted.

![mugsun-start English Swiss spec sheet showing project type, coordinates, database, modules, local containers, and bottom action dock](/readme/start-wizard-en.png)

## Online usage and CLI

Open [start.mugsun.com](https://start.mugsun.com) directly to generate all four active project types, or call the hosted service from `curl` and the CLI.

::: code-group

```bash [cURL (hosted)]
# Download a standalone service with selected starters
curl -fSL -o demo-service.zip \
  'https://start.mugsun.com/starter.zip?type=starter-service&artifactId=demo-service&starters=web,i18n,trace,doc'

# Download a full-stack workspace (PG 16 + AI + RustFS object storage + PowerJob)
curl -fSL -o acme-erp.zip \
  'https://start.mugsun.com/starter.zip?type=fullstack&groupId=com.acme&artifactId=acme-erp&database=postgresql&modules=ai&infraServices=minio,powerjob'

# Unzip, generate random local secrets, and start containers
unzip acme-erp.zip && cd acme-erp && ./scripts/init-env.sh && docker compose up -d

# Check live service and upstream archive readiness
curl -fsS https://start.mugsun.com/healthz
```

```bash [Run from source (GitHub)]
git clone https://github.com/mugsun/mugsun-start.git

# 1. Start the generator service (JDK 25, default :8090)
cd mugsun-start/server && ./mvnw spring-boot:run

# 2. Start the web wizard in another terminal (Node.js 22 + pnpm 11, default :3093)
cd mugsun-start/web && pnpm install
echo 'VITE_API_BASE=http://localhost:8090' > .env.local
pnpm dev
```

```bash [Run from source (Gitee CN mirror)]
git clone https://gitee.com/mugsun/mugsun-start.git

# 1. Start the generator service with Aliyun Maven Wrapper mirror
export MVNW_REPOURL=https://maven.aliyun.com/repository/public
cd mugsun-start/server && ./mvnw spring-boot:run

# 2. Start the web wizard with npmmirror
cd mugsun-start/web
pnpm config set registry https://registry.npmmirror.com
pnpm install
echo 'VITE_API_BASE=http://localhost:8090' > .env.local
pnpm dev
```

:::

## Four project types

Project types, platform versions, pruning rules, and local container definitions live in a single declarative `catalog/catalog.json` shared by the server, web UI, and CLI.

| Type ID | Name | Description | Upstream source archives |
| --- | --- | --- | --- |
| `fullstack` | Full-Stack Platform (default) | Tailored `mugsun-boot` + `mugsun-pc` workspace with optional `mugsun-app` client and custom biz module | `boot`, `pc` (optional `app`) |
| `backend` | Backend Platform | Modular `mugsun-boot` backend with selective modules, 7 dialects, custom biz module, and optional `mugsun-app` | `boot` (optional `app`) |
| `starter-service` | Standalone service | The generated Spring Boot `4.1.4` project imports `com.mugsun:mugsun-bom:2.0.0` and offers 17 starters | None (offline generation) |
| `mobile-app` | Cross-Platform Mobile App | Pre-initialized `mugsun-app` (uni-app x Vapor) five-platform project aligned with all `init-app.mjs` options | `app` |

The catalog specifies source archives for `boot 1.1.0`, `pc 1.1.0` and `app 1.1.0`.

`cloud` ([mugsun-cloud](/en/cloud/) 6 core + 4 optional autonomous microservices) is reserved in `catalog/catalog.json` as `planned` and currently returns `400`.

### Starters for standalone services

Pass comma-separated IDs to `--starters`. For example, `--starters web,mybatis,datasource` adds support for read/write splitting.

| ID | Maven artifactId | Purpose |
| --- | --- | --- |
| `web` | `mugsun-starter-web` | Web requests and error handling |
| `i18n` | `mugsun-starter-i18n` | Message translation |
| `xss` | `mugsun-starter-xss` | Request sanitization |
| `excel` | `mugsun-starter-excel` | Streaming Excel import and export |
| `holidays` | `mugsun-starter-holidays` | Chinese holidays and workdays |
| `mybatis` | `mugsun-starter-mybatis` | MyBatis-Flex persistence |
| `datasource` | `mugsun-starter-datasource` | Read/write splitting |
| `cache` | `mugsun-starter-cache` | Multi-level caching |
| `lock` | `mugsun-starter-lock` | Distributed locking |
| `mq` | `mugsun-starter-mq` | Local messaging and Redis Streams |
| `tx` | `mugsun-starter-tx` | Outbox and Seata transactions |
| `trace` | `mugsun-starter-trace` | Distributed tracing |
| `observability` | `mugsun-starter-observability` | Metrics and Actuator access control |
| `doc` | `mugsun-starter-doc` | OpenAPI documentation |
| `http` | `mugsun-starter-http` | Declarative HTTP clients |
| `cloud` | `mugsun-starter-cloud` | Service discovery and load balancing |
| `test` | `mugsun-starter-test` | Integration testing (test scope) |

## Key capabilities

### Physical module pruning

`fullstack` and `backend` always include six core platform capabilities (RBAC & multi-tenancy, GM/T security & audit, workflow, low-code, Open API, and ops).

The three optional business modules (`gis`, `track`, and `ai`) can be combined freely without Maven single-profile limitations.

- Backend pruning deletes unselected module directories, coupled tests, and Surefire executions, then rewrites root `pom.xml` and `mugsun-boot-server/pom.xml`.
- Admin console pruning deletes `modules/gis`, `modules/track`, or `modules/ai`, strips matching npm dependencies, and updates `VITE_ENABLE_*` flags.

### Dedicated `<artifactId>-biz` business module

For `fullstack` and `backend`, the generator keeps core `com.mugsun.boot` packages and `V1__baseline.sql` untouched.

Instead, it adds a dedicated `<artifactId>-biz` Maven module using your custom `groupId`, `artifactId`, and `bizPackage`.

The module registers components via `AutoConfiguration.imports` and includes a `@SaCheckLogin` `/biz/info` sample endpoint plus a Jackson 3 unit test.

### Seven database dialects and compatibility guards

Seven database dialects are supported out of the box, generating matching JDBC dependencies, `mugsun-dialect.yml`, JDBC URL templates, and Docker Compose files.

| Dialect ID | Database | Default port | Migration mode | Analytics DB |
| --- | --- | ---: | --- | --- |
| `postgresql` | PostgreSQL 16 (default) | `5432` | Auto Flyway (`db/migration`) | Supported |
| `mysql` | MySQL 8.4 (8.0+) | `3306` | Auto Flyway (`db/migration-mysql`) | Supported |
| `dameng` | Dameng DM8 | `5236` | Auto Flyway (`db/migration-dm`) | Separate DB |
| `opengauss` | openGauss 6 | `5432` | Generates `scripts/init-db.sh` (`gsql` + `db/migration-og`) | Separate DB |
| `kingbase` | KingbaseES 9 | `54321` | Generates `scripts/init-db.sh` (`ksql` + `db/migration`) | Separate DB |
| `oracle` | Oracle 23c (19c+) | `1521` | Auto Flyway (`db/migration-oracle`) | Separate DB |
| `sqlserver` | SQL Server 2022 | `1433` | Auto Flyway (`db/migration-sqlserver`) | Separate DB |

When options hit dialect constraints, generation stays non-blocking while surfacing structured notices and writing safe defaults:

- Enabling `track` on a non-PG/MySQL database emits `TRACK_UNSUPPORTED_DATABASE`, sets `MUGSUN_TRACK_ENABLED=false`, and documents `TRACK_JDBC_URL`.
- Selecting `opengauss` or `kingbase` emits `FLYWAY_MANUAL_INIT_REQUIRED`, disables Flyway, and bundles an executable `scripts/init-db.sh`.
- Enabling `gis` or `ai` on a non-PG dialect emits `DIALECT_EXTENSION_FALLBACK` noting Java spatial / keyword search fallback.
- Selecting `mybatis`, `cache` or `cloud` adds the corresponding test configuration.

### Optional local containers and secret bootstrap

By default, generated Docker Compose starts only your chosen database and Redis. Add up to 5 optional local containers via `infraServices` (CLI flag `--infra`):

| ID | Service | Image & local ports | Applicable types |
| --- | --- | --- | --- |
| `minio` | Object Storage (RustFS · S3 / MinIO) | `rustfs/rustfs:1.1.0` (`:9000` / `:9001`) | `fullstack`, `backend` |
| `powerjob` | Distributed Scheduler (PowerJob 5.1) | `powerjob/powerjob-server:5.1.0` (`:7700`) | `fullstack`, `backend` |
| `observability` | Observability Stack (Grafana suite) | Prometheus, Tempo, Loki, Alloy, Grafana (`:3000`) | `fullstack`, `backend` |
| `mailpit` | Local Email Testing (Mailpit) | `axllent/mailpit:v1.24` (`:8025` / `:1025`) | `fullstack`, `backend` |
| `nacos` | Registry & Config (Nacos 3) | `nacos/nacos-server:v3.0.3` (`:8848`) | `starter-service` with `cloud` |

All container ports bind to `127.0.0.1` only, and enabling add-on containers requires `deliveryOptions.dockerCompose` to be `true`:

- `scripts/init-env.sh` idempotently generates random strong passwords into `.env`, pre-creates `logs` directories, and syncs `REDIS_PASSWORD`.
- Local container wiring lives in the `!test & !prod` document of `mugsun-dialect.yml`, keeping test and production profiles clean.
- Selecting `minio`, `powerjob`, or `observability` surfaces live setup notices and lists local console URLs under Local Services.

### Mobile app integration (`mugsun-app`)

Generate a standalone `mobile-app` or toggle `includeApp` on `fullstack` / `backend` to scaffold a pre-configured `mobile/` client alongside the backend.

Every field aligns with `mugsun-app/scripts/init-app.mjs`, covering display name, `appSlug`, backend adapter (`mugsun-boot`, `rest`, `mock`), API URL, and store compliance settings.

HarmonyOS `harmonyBundleName` enforces a 3-segment reverse domain and rejects `com.example.*` prefixes before store submission.

### Full-canvas inspector and instant ZIP download

Click "Inspect Source & Steps" in the bottom dock to open the full-canvas inspector with three tabs: "Source & Files", "Run Steps", and "CLI & Share".

- "Source & Files" provides syntax highlighting, gold gutter diff bars, `256 KiB` UTF-8 safe preview, and key-file pre-warming via `previewFileCache`.
- The browser caches immutable upstream bundles in Cache API and splices lightweight overlays in a Web Worker without recompression.
- When Worker or Cache API is unavailable, downloads fall back seamlessly to `/api/v1/generate/prepare` and native `GET /starter.zip?rev=...`.
- `/starter.zip` sorts entries in POSIX order with a fixed timestamp and preserves `0755` permissions on `mvnw` and `*.sh`; delivery files toggle individually.
- On `*.mugsun.com`, shares the 64px unified navigation bar and pre-paint theme/language cookies across subdomains (defaulting to dark without white flash).
- Ships opt-in, env-driven 51.LA V6 and Microsoft Clarity analytics (disabled by default, zero hardcoded IDs, `data-clarity-mask` on form inputs).

## Local development

The current open-source repository contains `server/` and `web/`, ready for local backend and wizard development.

::: code-group

```bash [GitHub]
git clone https://github.com/mugsun/mugsun-start.git

# 1. Start the generator service (JDK 25, default :8090)
cd mugsun-start/server && ./mvnw spring-boot:run

# 2. Start the web UI (Node.js 22 + pnpm 11, default :3093)
cd ../web && pnpm install
echo 'VITE_API_BASE=http://localhost:8090' > .env.local
pnpm dev
```

```bash [Gitee (CN mirror)]
git clone https://gitee.com/mugsun/mugsun-start.git

# 1. Start the generator service (JDK 25, default :8090)
export MVNW_REPOURL=https://maven.aliyun.com/repository/public
cd mugsun-start/server && ./mvnw spring-boot:run

# 2. Start the web UI (Node.js 22 + pnpm 11, default :3093)
cd ../web && pnpm config set registry https://registry.npmmirror.com
pnpm install
echo 'VITE_API_BASE=http://localhost:8090' > .env.local
pnpm dev
```

:::

The Docker service binds `127.0.0.1:8090` as a non-root read-only container (`512m` limit), shipping security headers and static cache rules.

Behind Nginx or Caddy, overwrite `X-Mugsun-Client-IP` on the reverse proxy and set `MUGSUN_START_PUBLIC_URL` to your public URL.

Without mounted upstream archives, `/healthz` reports `DEGRADED` (HTTP `200`) while `starter-service` remains fully operational offline.

::: details Source modes, rate-limit settings, and web build variables
`server/` selects upstream template sources via `MUGSUN_START_SOURCES_MODE` (`local-dir`, `archive-dir`, or `remote-url`):

- `local-dir` (default): point `MUGSUN_START_SOURCE_BOOT`, `*_PC`, and `*_APP` to local checkouts.
- `archive-dir`: mount `.tar.gz` snapshots and `.sha256` sidecars generated by `prepare-archives.sh` read-only.
- `remote-url`: fetch and verify release tarballs via `MUGSUN_START_SOURCE_*_URL` and optional `*_SHA256`.

`IpRateLimitFilter` limits dynamic endpoints per IP per 60s (`20` generate, `60` preview, `240` preview-file), trusting loopback and private proxy CIDRs.

Tune limits and trusted proxy CIDRs via `MUGSUN_START_RATE_LIMIT_*`; `SecurityHeadersFilter` attaches standard security headers to all responses.

In `web/`, `pnpm dev` falls back to built-in mock data when `VITE_API_BASE` is unset.

Production `pnpm build` requires setting either `VITE_API_BASE` (`/` for same-origin) or `VITE_USE_MOCK=1`.
:::

## HTTP API and CLI options

### Endpoints

| Endpoint | Description |
| --- | --- |
| `GET /api/v1/metadata` | Returns full `catalog.json` (`v1.1.0`) metadata plus `sourcesReady`, with `ETag` and `304` support |
| `POST /api/v1/preview` | Returns directory tree, summary, `keyFiles`, notices, next steps, and CLI / `curl` commands (warms file cache) |
| `POST /api/v1/preview/file` | Previews a single text file (up to `256 KiB`; rejects binaries and path traversal; dedicated `240`/min bucket) |
| `POST /api/v1/generate/prepare` | Validates and pre-warms ZIP, returning canonical `GET /starter.zip?rev=...` URL and exact byte size |
| `POST /api/v1/generate/overlay` | Returns lightweight overlay files and kept-entry allowlists for Web Worker local ZIP splicing |
| `GET /api/v1/bundles/{repo}/{rev}.zip` | Immutable upstream static bundle (`Cache-Control: public, max-age=31536000, immutable`) |
| `GET /starter.zip`, `POST /starter.zip` | Streams a deterministic ZIP (Query, JSON, or form; returns `429` + `Retry-After` over limit) |
| `GET /healthz` | Returns service health (`UP` / `DEGRADED` / `DOWN`), catalog version, and source readiness |

Every response carries a 26-char ULID `X-Request-Id` and security headers; rate-limited routes emit `X-RateLimit-*` and localized errors without stack leaks.

### Common CLI flags

These flags apply to the hosted service and upcoming CLI; the current open-source repo contains `server/` and `web/`.

The CLI connects to `https://start.mugsun.com` by default; override with `--endpoint` (alias `--server`) or `MUGSUN_START_ENDPOINT`:

| Flag | Short | Description |
| --- | --- | --- |
| `--type <id>` | `-t` | Project type: `fullstack`, `backend`, `starter-service`, or `mobile-app` |
| `--group-id` / `--artifact-id` | `-g` / `-a` | Maven coordinates and project directory identity |
| `--package-name` / `--biz-package` | `-p` / — | Base package (`starter-service`) or custom business package (`fullstack` / `backend`) |
| `--database <db>` | `-d` | One of the 7 database dialect IDs (default `postgresql`) |
| `--modules` / `--starters` | `-m` / `-s` | Comma-separated platform modules or `mugsun-core` starters (repeatable) |
| `--infra <list>` | — | Comma-separated optional local containers (`minio`, `powerjob`, `observability`, `mailpit`, `nacos`) |
| `--include-app` / `--app-*` | — | Bundle `mugsun-app` and configure name, slug, adapter, and store compliance |
| `--no-docker-compose` / `--no-dockerfile` / `--no-github-ci` | — | Disable individual delivery or CI files |
| `--endpoint <url>` | — | Generator server URL (supports `--server`, `MUGSUN_START_ENDPOINT`, `MUGSUN_START_URL`) |
| `--dry-run` / `--yes` / `--force` | — / `-y` / `-f` | Preview without writing, skip prompts, or extract into a non-empty directory |

See the [mugsun-start README](https://github.com/mugsun/mugsun-start) for local setup and endpoint details.

## Current status and limitations

- Check `sourcesReady` in the response to `GET /api/v1/metadata` to see which archives are ready on your instance.
- The `create-mugsun` CLI is not published on npm yet; build it from `cli/` in the repository and it connects to `https://start.mugsun.com` by default.
- The `cloud` ([mugsun-cloud](/en/cloud/)) project type is reserved as `planned` and cannot be generated yet.
- For self-hosting, `fullstack`, `backend`, and `mobile-app` require mounted upstream archives, while `starter-service` works offline with zero snapshots.

## Next steps

<div class="ms-cards">

- [Getting started](/en/guide/getting-started) Start the full stack locally with three Docker commands.
- [Core libraries](/en/core/) Learn how to import the BOM and configure each starter.
- [Xinchuang & multi-DB](/en/guide/xinchuang) Review seven-database dialect support and domestic DB setup.
- [Backend overview](/en/boot/) Inspect `mugsun-boot` module layout and development conventions.

</div>
