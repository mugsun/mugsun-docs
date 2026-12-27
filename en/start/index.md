---
title: Project generator
description: "mugsun-start 1.0.0 project generator (start.mugsun.com): four project types, physical module pruning, 7 database dialects, Explore preview, CLI, and single-container Docker self-hosting."
---

# Project generator

[mugsun-start](https://github.com/mugsun/mugsun-start) is the official project scaffold generator for mugsun `1.0.0`, live online at [start.mugsun.com](https://start.mugsun.com).

Choose a project type, database dialect, and optional modules in the browser to preview generated source files and download a deterministic ZIP.

The generator service runs on JDK 21, Spring Boot 4, and Jackson 3 with zero database or session state, usable directly online or self-hosted.

![mugsun-start English wizard UI showing four project types, seven database dialects, module selection, and directory preview](/readme/start-wizard-en.png)

## Online usage and CLI

Open [start.mugsun.com](https://start.mugsun.com) directly to generate all four active project types, or call the hosted service from `curl` and the CLI.

::: code-group

```bash [cURL (hosted)]
# Download a standalone service with selected starters
curl -fSL -o demo-service.zip \
  'https://start.mugsun.com/starter.zip?type=starter-service&artifactId=demo-service&starters=web,i18n,trace,doc'

# Download a full-stack workspace (PostgreSQL 16 + AI module)
curl -fSL -o acme-erp.zip \
  'https://start.mugsun.com/starter.zip?type=fullstack&groupId=com.acme&artifactId=acme-erp&database=postgresql&modules=ai'

# Check live service and upstream archive readiness
curl -fsS https://start.mugsun.com/healthz
```

```bash [create-mugsun CLI]
# Build the thin CLI client from source (Node.js 22+; defaults to https://start.mugsun.com)
git clone https://github.com/mugsun/mugsun-start.git
cd mugsun-start/cli && pnpm install && pnpm build

# Interactive wizard (connects to start.mugsun.com by default)
node dist/cli.js

# Non-interactive preview (prints tree and warnings without writing files)
node dist/cli.js order-svc --type starter-service \
  --starters web,i18n,mybatis,doc --dry-run --yes
```

:::

## Four project types

All project types, platform versions, and pruning rules live in a single declarative `catalog/catalog.json` shared by the server, web wizard, and CLI.

| Type ID | Name | Description | Upstream source archives |
| --- | --- | --- | --- |
| `fullstack` | Full-Stack Platform (default) | Tailored `mugsun-boot` + `mugsun-pc` workspace with optional `mugsun-app` client and custom biz module | `boot`, `pc` (optional `app`) |
| `backend` | Backend Platform | Modular `mugsun-boot` backend with selective modules, 7 dialects, custom biz module, and optional `mugsun-app` | `boot` (optional `app`) |
| `starter-service` | Standalone Service | Greenfield Spring Boot 4 service on Maven Central `com.mugsun:mugsun-bom:1.0.0` with 16 cherry-pickable starters | None (works offline) |
| `mobile-app` | Cross-Platform Mobile App | Pre-initialized `mugsun-app` (uni-app x Vapor) five-platform project aligned with all `init-app.mjs` options | `app` |

`cloud` (`mugsun-cloud` microservices suite) is reserved in `catalog/catalog.json` as `planned` and currently returns `400`.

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

When options hit dialect constraints, generation stays non-blocking while surfacing structured warnings and writing safe defaults:

- Enabling `track` on a non-PG/MySQL database emits `TRACK_UNSUPPORTED_DATABASE`, sets `MUGSUN_TRACK_ENABLED=false`, and documents `TRACK_JDBC_URL`.
- Selecting `opengauss` or `kingbase` emits `FLYWAY_MANUAL_INIT_REQUIRED`, disables Flyway, and bundles an executable `scripts/init-db.sh`.
- Enabling `gis` or `ai` on a non-PG dialect emits `DIALECT_EXTENSION_FALLBACK` noting Java spatial / keyword search fallback.
- Selecting `mybatis`, `cache`, `cloud`, or `test` in `starter-service` auto-wires test-scoped H2, mock cache, or offline test config so `mvnw test` passes offline.

### Mobile app integration (`mugsun-app`)

Generate a standalone `mobile-app` or toggle `includeApp` on `fullstack` / `backend` to scaffold a pre-configured `mobile/` client alongside the backend.

Every field aligns with `mugsun-app/scripts/init-app.mjs`, covering display name, `appSlug`, backend adapter (`mugsun-boot`, `rest`, `mock`), API URL, and store compliance settings.

HarmonyOS `harmonyBundleName` enforces a 3-segment reverse domain and rejects `com.example.*` prefixes before store submission.

### Live Explore preview and deterministic ZIP

Before downloading, open "Explore" in the wizard to search the directory tree, jump to key files, and inspect real generated source code.

- Single-file preview supports up to `256 KiB` with safe UTF-8 truncation and blocks binary files and path traversal.
- `/starter.zip` writes entries in sorted POSIX order with a fixed timestamp (`2026-01-01T00:00:00Z`) and preserves `0755` permissions on `mvnw` and `*.sh`.
- Delivery add-ons (`dockerCompose`, `dockerfile`, `githubCi`) default to enabled and can be toggled individually.

## Self-hosting and local deployment

For air-gapped intranets or custom templates, run your own generator instance via single-container Docker or from local source.

::: code-group

```bash [Single-container Docker (recommended)]
git clone https://github.com/mugsun/mugsun-start.git && cd mugsun-start/deploy
# Optional: fetch release tarballs or pack sibling repos for fullstack / backend / mobile-app
# ./prepare-archives.sh --mode release
# Then uncomment ./archives:/app/archives:ro in docker-compose.yml
docker compose up -d --build
curl -s http://127.0.0.1:8090/healthz
```

```bash [Run from source]
git clone https://github.com/mugsun/mugsun-start.git

# 1. Start the generator service (JDK 21, default :8090)
cd mugsun-start/server && ./mvnw spring-boot:run

# 2. Start the web wizard (Node.js 22 + pnpm 11, default :3093)
cd ../web && pnpm install
echo 'VITE_API_BASE=http://localhost:8090' > .env.local
pnpm dev
```

```bash [Point CLI at self-hosted server]
# Override the default hosted endpoint via --server / --endpoint or MUGSUN_START_ENDPOINT
node dist/cli.js --server http://127.0.0.1:8090
```

:::

The Docker Compose service binds `127.0.0.1:8090` by default as a non-root user with `read_only: true` and a `512m` memory limit, ready behind Nginx or Caddy.

Without mounted upstream archives, `/healthz` reports `DEGRADED` (HTTP `200`) while `starter-service` remains fully operational with zero external dependencies.

::: details Source modes and web build variables
`server/` selects upstream template sources via `MUGSUN_START_SOURCES_MODE` (`local-dir`, `archive-dir`, or `remote-url`):

- `local-dir` (default): point `MUGSUN_START_SOURCE_BOOT`, `MUGSUN_START_SOURCE_PC`, and `MUGSUN_START_SOURCE_APP` to local checkouts.
- `archive-dir`: mount `.tar.gz` snapshots and `SHA256SUMS` generated by `deploy/prepare-archives.sh --mode local|release` read-only.
- `remote-url`: fetch and verify release tarballs via `MUGSUN_START_SOURCE_*_URL` and optional `*_SHA256`.

In `web/`, `pnpm dev` uses built-in mock data when `VITE_API_BASE` is unset.

Production `pnpm build` requires setting either `VITE_API_BASE` (`/` for same-origin) or `VITE_USE_MOCK=1`, otherwise the build fails.
:::

## HTTP API and CLI options

### Endpoints

| Endpoint | Description |
| --- | --- |
| `GET /api/v1/metadata` | Returns full `catalog.json` metadata plus `sourcesReady`, with `ETag` and `304` support |
| `POST /api/v1/preview` | Returns directory tree, summary, `keyFiles`, warnings, next steps, and CLI / `curl` commands |
| `POST /api/v1/preview/file` | Previews a single generated text file (up to `256 KiB`; rejects binaries and path traversal) |
| `GET /starter.zip`, `POST /starter.zip` | Streams a deterministic ZIP (Query, JSON, or form; returns `429` + `Retry-After` over concurrency cap) |
| `GET /healthz` | Returns service health (`UP` / `DEGRADED` / `DOWN`), catalog version, and source readiness |

Every response carries a 26-char ULID `X-Request-Id` header, localizes errors via `Accept-Language`, and never leaks host paths or stack traces.

### Common CLI flags

The CLI connects to `https://start.mugsun.com` by default; override with `--server`, `--endpoint`, or `MUGSUN_START_ENDPOINT` / `MUGSUN_START_URL`:

| Flag | Short | Description |
| --- | --- | --- |
| `--type <id>` | `-t` | Project type: `fullstack`, `backend`, `starter-service`, or `mobile-app` |
| `--group-id` / `--artifact-id` | `-g` / `-a` | Maven coordinates and project directory identity |
| `--package-name` / `--biz-package` | `-p` / — | Base package (`starter-service`) or custom business package (`fullstack` / `backend`) |
| `--database <db>` | `-d` | One of the 7 database dialect IDs (default `postgresql`) |
| `--modules` / `--starters` | `-m` / `-s` | Comma-separated platform modules or `mugsun-core` starters (repeatable) |
| `--include-app` / `--app-*` | — | Bundle `mugsun-app` and configure name, slug, adapter, and store compliance |
| `--no-docker-compose` / `--no-dockerfile` / `--no-github-ci` | — | Disable individual delivery or CI files |
| `--dry-run` / `--yes` / `--force` | — / `-y` / `-f` | Preview without writing, skip prompts, or extract into a non-empty directory |

See [docs/api-contract.md](https://github.com/mugsun/mugsun-start/blob/main/docs/api-contract.md) in `mugsun-start` for full request schemas, error codes, and CLI mappings.

## Current status and limitations

- [start.mugsun.com](https://start.mugsun.com) is live publicly with all four active project types and `1.0.0` upstream archives ready.
- The `create-mugsun` CLI is not published on npm yet; build it from `cli/` in the repository and it connects to `https://start.mugsun.com` by default.
- The `cloud` (`mugsun-cloud`) project type is reserved as `planned` and cannot be generated yet.
- For self-hosting, `fullstack`, `backend`, and `mobile-app` require mounted upstream archives, while `starter-service` works offline with zero snapshots.

## Next steps

<div class="ms-cards">

- [Getting started](/en/guide/getting-started) Launch the full mugsun `1.0.0` stack locally with three Docker commands.
- [Core libraries](/en/core/) Explore all 16 Spring Boot 4 starters available in `starter-service`.
- [Xinchuang & multi-DB](/en/guide/xinchuang) Review seven-database dialect support and domestic DB setup.
- [Backend overview](/en/boot/) Inspect `mugsun-boot` module layout and development conventions.

</div>
