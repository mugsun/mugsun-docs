---
title: FAQ
description: Fast symptom-to-fix lookup for Docker setup, port conflicts, multi-DB switching, analytics privacy, multi-instance deployment, and benchmarks.
---

# FAQ

If you have an exact error string or status code, check the searchable [Error reference](/en/guide/errors) first.

## Quick Symptom Triage

| Symptom | Jump to |
| --- | --- |
| Running the JAR without `dev` exits immediately | [Process exits without `dev` profile](#process-exits-without-dev) |
| Port 5432 or 6379 is already in use | [Port 5432 or 6379 conflict](#port-conflict) |
| Startup fails with `Migration checksum mismatch` | [Migration checksum mismatch](#checksum) |
| Encrypted APIs fail after backend restart | [Decryption fails after restart](#transport-key) |
| Switching to MySQL, openGauss, DM8, or KingbaseES fails | [How to switch databases](#switch-db) |
| Opening a new browser tab asks to sign in again | [Why new tabs require login](#new-tab-login) |
| Multi-instance pushes miss users or download links break | [Multi-instance WS & file signing](#multi-instance) |
| WebSocket fails or AI SSE buffers behind Nginx | [Nginx WebSocket and SSE headers](#nginx-ws) |
| Need to rotate `MUGSUN_SM4_KEY` in production | [How to rotate `MUGSUN_SM4_KEY`](#sm4-rotate) |
| Want to reproduce benchmark runs locally | [How to reproduce benchmarks](#repro-bench) |

## Product and Licensing

### What projects is mugsun built for?

Enterprise admin systems and SaaS platforms that need private hosting, multi-tenancy, workflows, and RBAC, with analytics, GIS, and AI toggled on demand.

See [Introduction](/en/guide/introduction) for boundaries and adoption paths.

### Can I use mugsun commercially for free? Is anything paywalled?

Yes. `mugsun-boot`, `mugsun-pc`, `@mugsun/track-web`, `mugsun-core`, and `ms-ui` are 100% MIT-licensed for commercial or closed-source use with zero paywalls.

`mugsun-pc` builds on `art-design-pro` (MIT); keep the repository `NOTICE` file when redistributing.

### Is there a live online demo?

`ms-ui` ships an [interactive H5 demo](/en/demo#ms-ui) you can use right in the browser or via QR code.

The public read-only admin console demo is live at <https://demo.mugsun.com> (visitor `demo` / `MugsunDemo2026!`; write, upload, and AI routes are blocked). For full read/write access, three Docker commands run the full stack locally via [Live demo](/en/demo#local).

### Where is the `ms-ui` source, component count, and required HBuilderX version?

Source is open under MIT at [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui) (`v1.1.4`), containing 137 core components, 6 compliance components, and 8 addons (151 total) plus 9 scene templates.

It requires `HBuilderX 5.38+` (recommended `5.39+`) in Vapor mode; this site hosts all 151 interactive component pages and 9 scene guides under [ms-ui overview](/en/uniappx/).

## Startup, Build, and Multi-Database

### Do I need JDK or Node installed for the Docker quickstart?

No. `docker-compose.full.yml` in [Getting started](/en/guide/getting-started) pulls prebuilt multi-arch GHCR images by default and launches the entire stack without local compilation.

### Do I need to build `mugsun-core` locally first?

No. `mugsun-core 2.0.0` is published on Maven Central and downloaded automatically when building `mugsun-boot`.

Only run `mvn clean install -DskipTests` in `mugsun-core` when testing local edits to `mugsun-core` itself.

### What is the minimal dependency set to develop locally from source?

Only **PostgreSQL 16** and **Redis 7** are required — a single `docker compose up -d` in `mugsun-boot` launches both.

PowerJob, MinIO, external vector stores, and SMS providers are all optional and not required for local development.

### Why did `docker compose up -d` not start the backend?

The two Compose files serve different purposes:

| Command | Services started |
| --- | --- |
| `docker compose up -d` | PostgreSQL (5432) and Redis (6379) only, for running from source |
| `docker compose -f docker-compose.full.yml up -d` | Pulls GHCR prebuilt images for backend, console, PostgreSQL, and Redis (add `--build` to rebuild from source) |

### Port 5432 or 6379 is already in use? {#port-conflict}

Compose and the backend read the same environment variables, so overriding ports works without editing yml files:

```bash
export MUGSUN_DB_PORT=55432 MUGSUN_REDIS_PORT=56379
docker compose up -d
java -jar mugsun-boot-server/target/mugsun-boot.jar --spring.profiles.active=dev
```

For remote databases or Redis, set `MUGSUN_DB_HOST`, `MUGSUN_DB_URL`, or `MUGSUN_REDIS_HOST`; see [Configuration](/en/boot/configuration).

### Why does the process exit immediately when launched without `dev`? {#process-exits-without-dev}

This is an intentional fail-closed guard: launching without `dev`, `test`, or `local` enforces production checks and blocks weak or missing passwords and SM4/SM2 keys.

Pass `--spring.profiles.active=dev` locally, or look up the exact guard message in [Error reference](/en/guide/errors#startup).

### Startup fails with `Migration checksum mismatch for migration version 1`? {#checksum}

The database was initialized by a pre-`1.0.0` snapshot whose migration history does not match frozen single-baseline `V1__baseline.sql`.

| Situation | Resolution |
| --- | --- |
| Dev database (disposable data) | Run `docker compose down -v && docker compose up -d`, then restart backend |
| Data must be kept | Back up and export data manually, recreate an empty DB, migrate, then import |

Never edit checksums directly in Flyway's history table, or baseline tables and composite indexes will be missing. See [Backend upgrade](/en/boot/upgrade#baseline).

### How do I switch to MySQL or domestic databases? {#switch-db}

Rebuild with the target Maven profile (`-Pmysql`, `-Pdameng`, `-Pkingbase`, `-Poracle`, or `-Psqlserver`).

For openGauss 6.0, load `db/migration-og/V1__baseline.sql` via `gsql` and prepend `opengauss-jdbc:6.0.0` on startup; see [Xinchuang & multi-DB](/en/guide/xinchuang).

### How do I omit analytics, GIS, or AI?

Modules support two layers of switches:

- Build time: pass `-Pbasic,'!full'` to package `mugsun-boot-core` only.
- Runtime: keep the full JAR and set `MUGSUN_TRACK_ENABLED=false`, `MUGSUN_GIS_ENABLED=false`, or `MUGSUN_AI_ENABLED=false`.

See [Architecture](/en/guide/architecture#two-layers-of-module-switches).

## Admin Console and Analytics

### Why does opening a new tab ask me to sign in again? {#new-tab-login}

Session tokens live in `sessionStorage` per tab and clear when closed, limiting long-lived token theft if XSS occurs.

Non-sensitive preferences such as language remain in `localStorage`; see [Development](/en/pc/development#where-the-session-is-stored).

### Does session replay record form input values?

No. Autocapture never reads input values, and `@mugsun/track-web 1.0.0` enables `maskAllInputs: true` by default in replay.

All inputs are masked as `***` out of the box, and password or sensitive fields are never recorded. See [Privacy](/en/track/privacy#turning-on-masking-and-filtering).

### Are tokens in URLs sent to the analytics server?

No. Sensitive query and hash parameters (`token`, `access_token`, `code`, etc.) are automatically redacted to `***`.

See the full list under [URL redaction](/en/track/privacy#url-redaction).

### Is it safe to expose `appKey` in browser code?

Yes. `appKey` is a public application identifier, not a secret. The server enforces IP rate limits, payload caps, and schema validation; see [Integration health](/en/track/first-event#integration-health).

## Deployment, Multi-Instance, and Benchmarks

### Why do encrypted APIs fail decryption after backend restart? {#transport-key}

The backend rotated its API transport key while open browser tabs still encrypted requests with the previous key.

Without `MUGSUN_API_KEY`, the backend saves an auto-generated key under `~/.mugsun/api-transport.key`. Unmounted container volumes or mismatched keys across replicas trigger this error.

Refresh the browser to recover immediately, and inject a shared `MUGSUN_API_KEY` across production instances.

### Why do multi-instance pushes miss users or file links fail intermittently? {#multi-instance}

Check these three common multi-instance settings:

| Symptom | Cause and fix |
| --- | --- |
| Some users miss live WebSocket messages | Keep `mugsun.websocket.sender-type=redis` so pushes broadcast via Redis Pub/Sub |
| Local file download links fail on some replicas | Configure the same `MUGSUN_FILE_SIGN_SECRET` (`>= 32` chars) on every instance |
| Startup fails after overriding JetCache config | Keep `type: redis.lettuce` and `broadcastChannel: mugsun`; avoid mismatched manual `uri` |

Special characters in Redis passwords (`@`, `:`, `/`, `?`, `#`, `%`) are percent-encoded automatically.

### Why does the Scheduled Tasks page say the scheduler is unreachable?

The default full-stack Compose does not run PowerJob Server. Deploy PowerJob Server separately and set `POWERJOB_ENABLED=true`; see [Scheduled tasks](/en/boot/features/job).

### Why can heavy login bursts return HTTP 503?

`1.0.0` uses concurrency-bounded Argon2id (`KdfBoundedPasswordEncoder`) with a fair semaphore to prevent Virtual Thread memory exhaustion; see [Security & quality](/en/guide/security).

### WebSocket fails or AI streaming buffers behind custom Nginx? {#nginx-ws}

Custom `/api/` proxy blocks often omit upgrade headers or leave response buffering enabled, breaking WebSocket handshakes and delaying SSE chunks.

Add `proxy_http_version 1.1`, `Upgrade`/`Connection`, `proxy_buffering off`, and `proxy_read_timeout 300s`; copy the verified config from [Production & go-live](/en/guide/production).

### Non-root Docker container reports `Permission denied` on mounted volumes?

`mugsun-pc` runs on `nginx-unprivileged` (`uid=101`), so bind-mounted host folders must grant ownership or write permissions to that UID.

When using `docker-compose.full.yml`, never delete secret volumes while keeping database volumes, or regenerated DB passwords will fail authentication.

### How do I rotate `MUGSUN_SM4_KEY` safely in production? {#sm4-rotate}

Do not simply swap the environment variable and restart — `Sm4KeySelfCheck` rejects startup if existing ciphertexts cannot decrypt.

Back up the database offline first, then re-encrypt all protected columns with `Sm4KeyMigrationTool`; see [Keys and encryption](/en/boot/crypto-keys#migrate).

### How does Redis fallback vs. strict mode work across dev and prod?

In `dev`, `mugsun.redis.mode=auto` falls back locally if Redis is down, while production always requires live Redis and ignores fallback flags.

To require Redis in development too, set `mugsun.redis.mode=redis`; see [Configuration](/en/boot/configuration).

### How can I reproduce the performance benchmarks? {#repro-bench}

`mugsun-boot` includes the ready-to-run mixed read/write script `scripts/perf/k6-prod-benchmark.js` and five strict-ACID tuning templates under `deploy/db-tuning/`.

See [Performance benchmarks](/en/guide/benchmark) for full methodology, hardware disclosures, and commands.
