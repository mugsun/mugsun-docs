# Read-only demo mode

Read-only demo mode publishes a public mugsun instance where visitors can sign in and browse every screen without altering business data.

Enforcement spans two layers: the backend rejects non-allowlisted writes, and database connections switch to least-privilege accounts so even bypassed writes fail at the database level.

::: warning PostgreSQL only
Read-only demo mode currently supports PostgreSQL only; other database dialects are not enabled. To run the full stack locally, see [Live demo](/en/demo).
:::

## Prepare accounts and sample data {#prepare}

Once demo mode is active, no accounts can be created or passwords changed. Prepare everything under normal mode first:

1. Start normally via [Getting started](/en/guide/getting-started), sign in as `admin`, and change the initial password.
2. Create a visitor account with read-only permissions.
3. Sign in once as the visitor and set the public password (skipping this blocks the visitor on forced first-login password change).
4. Leave `security.password.expire-days` at `0` and seed the data you want to showcase.

## Turnkey public demo deploy kit {#turnkey-deploy}

The `deploy/demo/` kit (designed for `demo.mugsun.com`) pulls prebuilt multi-arch GHCR `1.1.0` images with zero local Maven or Node compilation:

```bash
git clone https://github.com/mugsun/mugsun-boot.git && cd mugsun-boot
./deploy/demo/deploy-demo.sh --domain demo.mugsun.com
```

- Bundles a `Caddyfile` for automatic HTTPS, HSTS, security headers, and edge `X-Forwarded-For` stripping.
- Minimum sizing is `2 vCPU / 4 GB RAM` (`4 vCPU / 8 GB RAM` recommended); `--local` runs domain-free local smoke tests.
- Writes `0600`-mode `~/.mugsun-demo.env` outside the repo with three random 32-char low-privilege DB passwords; reruns are idempotent.
- Reset cleanly with `./deploy/demo/reset-demo.sh --env-file ~/.mugsun-demo.env` (add `--soft` for zero-downtime log and Redis DB 4 cleanup).

## Deploy with Docker {#docker}

Layer `docker-compose.demo.yml` on top of `docker-compose.full.yml` to share the existing data volumes.

<div class="ms-steps">

### Generate three low-privilege database passwords

Use alphanumeric strings of at least 16 characters stored outside the repository:

```bash
umask 077
for name in RO LOG TRACK; do
  echo "MUGSUN_DEMO_${name}_DB_PASSWORD=$(openssl rand -hex 16)"
done > ~/mugsun-demo.env
echo "MUGSUN_DEMO_FRONT_URL=https://demo.example.com" >> ~/mugsun-demo.env
```

### Start the overlaid stack

```bash
docker compose --env-file ~/mugsun-demo.env \
  -f docker-compose.full.yml -f docker-compose.demo.yml up -d
```

Pulls prebuilt GHCR images by default; add `--build` when rebuilding from source.

</div>

The stack runs four stages in sequence: `boot-migrate` (owner account runs migrations and exits) → `demo-accounts` (idempotently creates three restricted accounts) → `boot` (starts with `prod,demo`) → `pc` (enforces blocking CSP posting reports to `/api/csp-report`).

Port `8088` binds to `127.0.0.1` by default; place an HTTPS reverse proxy in front for public traffic (see [Real IP and reverse proxies](#real-ip)).

## Manual deployment {#manual}

<div class="ms-steps">

### Migrate with the owner account

```bash
java -jar mugsun-boot-server/target/mugsun-boot.jar \
  --spring.profiles.active=prod --mugsun.demo.migrate-only=true
```

### Create the three restricted accounts

Replace `{{RO_PASSWORD}}`, `{{LOG_PASSWORD}}`, `{{TRACK_PASSWORD}}`, `{{BIZ_DB}}`, `{{TRACK_DB}}`, and `{{OWNER}}` in `docs/demo/sql/demo-accounts.sql` and run as superuser.

### Launch with restricted credentials

Inject `JDBC_USERNAME`/`JDBC_PASSWORD` (`mugsun_demo_ro`), `TRACK_JDBC_USERNAME`/`TRACK_JDBC_PASSWORD` (`mugsun_demo_track`), and `MUGSUN_DEMO_LOG_DB_PASSWORD`, then launch:

```bash
java -jar mugsun-boot-server/target/mugsun-boot.jar --spring.profiles.active=prod,demo
```

</div>

Demo mode never runs migrations itself; on startup it verifies schema versions on both databases and aborts on any mismatch.

## Allowed requests and rejection codes {#requests}

| Request category | Policy |
| --- | --- |
| `GET`, `HEAD`, `OPTIONS` | Allowed (exports, downloads, and SSE are concurrency-capped) |
| Login, logout, behavioral captcha, `POST /system/track/ask` | Allowed with per-IP rate limiting |
| `POST /csp-report` | Anonymous, per-IP rate-limited, sanitized into a dedicated log file |
| Analytics ingest `/track/collect`, `/track/replay`, `/track/api-body` | Blocked by default (see [Analytics ingestion](#track-collect)) |
| `/open/**`, `/oauth2/**`, `/v1/**`, `/api/mcp`, `/system/ai/**`, `/system/crypto/**`, `/auth/social/**` | Blocked for all methods (`GET /auth/social/sources` excepted) |
| All other write methods and override headers (`X-HTTP-Method-Override`, `_method`) | Rejected |
| WebSocket | Server push only; inbound client messages other than heartbeats are dropped |

### Rejection responses {#responses}

| HTTP status | `errorCode` | When returned |
| --- | --- | --- |
| `403` | `DEMO_READONLY` | Write request blocked ("Demo environment is read-only") |
| `429` | `DEMO_RATE_LIMITED` | Login, analytics ingest, or CSP report exceeded per-IP limit |
| `429` | `DEMO_BUSY` | Concurrent export, download, or SSE cap reached |
| `503` | `DEMO_CAPACITY` | Tracking database reached its size cap |

Verify read-only enforcement in seconds after launch (`GET` returns `200`, while any write returns `403` with `DEMO_READONLY`):

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8088/api/ping
curl -s -w '\n%{http_code}\n' -X POST http://127.0.0.1:8088/api/system/user/submit \
  -H "Authorization: $VISITOR_TOKEN" -H 'Content-Type: application/json' -d '{}'
```

### Tunable rate and concurrency limits {#request-limits}

| Environment variable | Default | Description |
| --- | --- | --- |
| `MUGSUN_DEMO_LOGIN_PER_IP_PER_MINUTE` | `20` | Login attempts per IP per minute |
| `MUGSUN_DEMO_CSP_PER_IP_PER_MINUTE` | `30` | CSP violation reports per IP per minute |
| `MUGSUN_DEMO_TRACK_PER_IP_PER_MINUTE` | `120` | Analytics ingest requests per IP per minute |
| `MUGSUN_DEMO_HEAVY_CONCURRENCY` | `2` | Concurrent export/download/SSE requests per instance |
| `MUGSUN_DEMO_WS_ALLOWED_ORIGINS` | Admin console origin | Allowed origins for WebSocket handshakes |

## Database accounts and remaining writes {#accounts}

| Account | Least privileges | Purpose |
| --- | --- | --- |
| `mugsun_demo_ro` | `SELECT` on all business tables | All business reads |
| `mugsun_demo_log` | `INSERT` on 5 log tables, `SELECT` on oper-log & chain-head, `UPDATE(update_time)` on chain-head | Runtime and audit logging (must target primary DB) |
| `mugsun_demo_track` | `SELECT` and `INSERT` on all tracking tables | Analytics reads and append-only ingestion |

### What still gets written {#writes}

| Data | Target | Notes |
| --- | --- | --- |
| Login, API, error, and operation logs | Primary DB (`mugsun_demo_log`) | Failures log WARN without breaking requests |
| Sessions, captcha, lockouts, rate limits | Redis (default DB 4 via `MUGSUN_DEMO_REDIS_DB`) | Redis is mandatory |
| Analytics events | Tracking DB (`mugsun_demo_track`) | Append-only when ingestion is enabled |

### Disabled features {#disabled}

Write-side startup/scheduled jobs, two-factor auth, SMS/email/in-app dispatch, social login, and all AI/MCP endpoints are automatically turned off.

### Known limits {#limits}

- Because `mugsun_demo_track` lacks `UPDATE`, session metrics reflect only the first batch reported.
- Redis outages disable rate limits and break sign-in; enabling anonymous analytics exposes dashboards to untrusted input.

## Real IP and reverse proxies {#real-ip}

Demo mode trusts `X-Forwarded-For` only from loopback by default; the Compose file pre-configures the admin console container IP `172.30.88.10`.

For custom proxies, list exact proxy CIDRs in `MUGSUN_OPENAPI_TRUSTED_PROXIES` (and `MUGSUN_GATEWAY_CIDRS` if another gateway sits in front; see [Docker deployment](/en/pc/deploy-docker#gateway)). Never trust an entire private range.

## Analytics ingestion {#track-collect}

Visitor telemetry ingestion is off by default. Set `MUGSUN_DEMO_TRACK_COLLECT=true` to enable; the backend checks tracking DB size every 5 minutes:

| Environment variable | Default | Action above threshold |
| --- | --- | --- |
| `MUGSUN_DEMO_TRACK_WARN_MB` | `2048` | Logs a WARN alert |
| `MUGSUN_DEMO_TRACK_MAX_MB` | `4096` | Returns `503` (`DEMO_CAPACITY`) until size drops |

## Connection pools and upgrades {#connections}

The three demo pools default to 13 connections total (`MUGSUN_DEMO_DB_POOL_MAX=5`, `MUGSUN_DEMO_LOG_POOL_MAX=4`, `MUGSUN_DEMO_TRACK_POOL_MAX=4`), leaving headroom for migrations and backups under `max_connections=30`.

### Upgrading {#upgrade}

Run `migrate-only=true` with the owner account first (direct PG or PgBouncer session mode). To migrate without stopping the demo instance, shrink the temporary migration pools:

```bash
java -jar mugsun-boot-server/target/mugsun-boot.jar \
  --spring.profiles.active=prod --mugsun.demo.migrate-only=true \
  --mybatis-flex.datasource.primary.maximum-pool-size=4 \
  --mybatis-flex.datasource.track.maximum-pool-size=3
```

## Access log retention {#access-log}

Demo mode rotates `mugsun-boot-access.log` daily with gzip compression (logging route template, IP, status, latency, user ID, and `traceId`, omitting query strings and bodies), retaining 200 days by default and enforcing a 180-day floor.

| Environment variable | Default | Description |
| --- | --- | --- |
| `MUGSUN_DEMO_ACCESS_LOG_PATH` | Log directory | Mount on persistent storage (`boot-logs` volume in Compose), uid `10001` |
| `MUGSUN_DEMO_ACCESS_LOG_MAX_HISTORY` | `200` | Retention days (values below 180 clamp to 180 with WARN) |
| `MUGSUN_DEMO_ACCESS_LOG_MIN_FREE_SPACE` | `10GB` | Hourly free-space check; logs WARN below threshold |

::: details Storage permissions, disk sizing, and async queue settings
#### Storage location and permissions {#access-log-storage}
Directory mode `0750`, file mode `0640`, readable only by ops/compliance staff; back up off-host weekly and delete once past retention.

#### Disk sizing reference {#access-log-disk}
Each line is ~200B (~20B gzipped): 1M requests/day over 200 days uses ~4GB, 5M requests/day ~20GB (size for 2x peak and expand volumes rather than deleting files under 180 days).

#### Async write queue {#access-log-async}
`mugsun.demo.access-log.offer-timeout-ms` defaults to `50` and `drop-warn-interval-ms` to `60000`; dropped lines increment metric `mugsun.demo.access_log.dropped`.
:::

## Not yet built in {#todo}

Before publishing an internet-facing demo, add as needed: daily sample-data reset, profanity filtering, output escaping for anonymous ingest, and custom read-only modal prompts in the admin console.

## Next steps

<div class="ms-cards">

- [Live demo](/en/demo) Local Docker quickstart and interactive `ms-ui` mobile preview.
- [Security checklist](/en/boot/security-checklist) Read-only pre-launch checks.
- [Docker deployment](/en/pc/deploy-docker) Admin console container and gateway CIDRs.
- [Content Security Policy](/en/pc/csp) Blocking CSP configuration used in demo mode.

</div>
