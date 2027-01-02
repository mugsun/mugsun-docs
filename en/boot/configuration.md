# Configuration

`mugsun-boot` `2.0.0` layers configuration across three files: fail-closed defaults in `application.yml`, profile overrides, and gitignored local overrides in `application-local.yml`.

Boot supports **7 database products**, maintains **6 sets of primary SQL migrations**, and maps them to **4 dialect families**. [Choose a database in Mugsun Start](https://start.mugsun.com).

## Minimal local configuration in 5 lines

::: details Minimal local configuration in 5 lines parameters and examples

For a local PostgreSQL instance with the default development account, run these in the shell where you start Boot. Adjust the database name and address as needed.

```bash
export SPRING_PROFILES_ACTIVE=dev
export MUGSUN_DB_HOST=localhost
export MUGSUN_DB_PORT=5432
export MUGSUN_DB_NAME=mugsun
export MUGSUN_REDIS_HOST=localhost
```

Later files override earlier ones, and environment variables or CLI flags always take top precedence:

| File | Role |
| --- | --- |
| `application.yml` | Shared defaults (API docs and debug switches fail closed by default) |
| `application-dev.yml` / `application-prod.yml` | Profile overrides (`prod` enforces strict keys and security baselines) |
| `config/application-local.yml` | Machine-local overrides (gitignored, loaded last so it overrides module defaults) |

For keys not listed here, consult `mugsun-boot-core/src/main/resources/application*.yml`.

:::

## Find settings by task

| Goal | Section |
| --- | --- |
| Run locally & Redis fallback | [Local development](#local-development) |
| Database, Redis, storage, logging & tracing | [Data sources and cache](#data-sources-and-cache) |
| Initial password, GM/T keys & TOTP MFA | [Security and keys](#security-and-keys) |
| Disable optional modules | [Optional modules](#optional-modules) |
| Allow AI or OSS to reach private hosts | [AI outbound allowlist](#ai-outbound-allowlist) |
| Enable user self-registration | [Self-registration](#self-registration) |
| Behavioral captcha & social login | [Behavioral captcha](#human-verification-behavioral-captcha), [Social login](#social-login) |
| Diagnose blocked startups | [Startup guards and exemption switches](#startup-guards-and-exemption-switches) |
| Minimal production launch | [Production](#production) |

## Local development

::: details Local development parameters and examples

Copy the example file to `config/application-local.yml` and edit as needed:

```bash
cp config/application-local.yml.example config/application-local.yml
```

Run from the repository root. `mvn spring-boot:run` activates `dev` automatically; `java -jar` requires `--spring.profiles.active=dev`.

| Setting / env var | Default | Description |
| --- | --- | --- |
| `MUGSUN_DB_HOST` / `MUGSUN_DB_PORT` / `MUGSUN_DB_NAME` | `localhost` / `5432` / `mugsun` | Local primary DB (override full URL via `MUGSUN_DB_URL`) |
| `MUGSUN_DB_USERNAME` / `MUGSUN_DB_PASSWORD` | `mugsun` / `mugsun` | Local DB credentials |
| `MUGSUN_REDIS_HOST` / `MUGSUN_REDIS_PORT` / `MUGSUN_REDIS_PASSWORD` | `localhost` / `6379` / empty | Local Redis connection |
| `mugsun.redis.mode` | `auto` | Auto-degrades to memory with WARN outside prod if Redis is down; `redis` disables fallback; `fallback` forces it |

Under `dev`, an omitted `MUGSUN_SM4_KEY` persists to a local key file; see [Local development keys](/en/boot/crypto-keys#local-development).

:::

## Data sources and cache

::: details Data sources and cache parameters and examples

Infrastructure and observability variables read under `prod`:

| Variable | Default | Description |
| --- | --- | --- |
| `JDBC_URL` | — | Primary DB JDBC URL (pair with `-Pmysql`, `-Pdameng`, `-Pkingbase`, `-Poracle`, `-Psqlserver`) |
| `JDBC_USERNAME` / `JDBC_PASSWORD` | — | Primary DB credentials |
| `REDIS_HOST` / `REDIS_PORT` / `REDIS_PASSWORD` / `REDIS_DB` | — / `6379` / empty / `0` | Production Redis (JetCache builds and percent-encodes the URI automatically) |
| `FILE_STORAGE_PATH` / `FILE_DOMAIN` | `/var/lib/mugsun/files/` / — | Local storage directory and public file domain |
| `MUGSUN_FRONT_URL` | Required in prod (`http://localhost:3006` in dev) | Admin console origin for OAuth callbacks and WebSocket origin checks |
| `MUGSUN_LOG_FORMAT` | `plain` | Console log format: `plain` or `json` (Spring Boot 4 native ECS JSON) |
| `MUGSUN_LOG_PARTITION_ENABLED` | `true` | Auto-detect & maintain PG monthly log partitions (`PREBUILD_MONTHS=3`, `CRON=0 15 2 * * ?`) |
| `MUGSUN_OTLP_ENABLED` / `MUGSUN_OTLP_ENDPOINT` | `false` / `http://localhost:4318/v1/traces` | Exports HTTP & virtual-thread spans over OTLP HTTP |
| `mugsun.datasource.read-replica.enabled` | `false` | Enables `@ReadOnly` replica routing (`keys`, 2s `write-sticky-ms`, `fallback-to-primary-on-error`) |
| `mugsun.websocket.sender-type` | `redis` | WebSocket fan-out: `redis` (multi-instance Pub/Sub) or `local` (single node) |

When overriding `jetcache.remote.default`, keep `type: redis.lettuce` and `broadcastChannel: mugsun` at the same YAML level—never write an empty map.

:::

## Security and keys

::: details Security and keys parameters and examples

| Variable | Default | Description |
| --- | --- | --- |
| `MUGSUN_INIT_PASSWORD` | — | Initial password for platform `admin`; required in prod and cannot be `123456` |
| `MUGSUN_GM_ENABLED` | `true` | Master GM/T switch: SM2 password transport and SM3 general digest |
| `MUGSUN_SM4_KEY` | Empty | SM4-GCM column encryption key; required outside `dev` |
| `MUGSUN_SM4_INDEX_KEY` | Empty | Dedicated HMAC-SM3 blind index key (recommended 32-byte hex in prod) |
| `MUGSUN_API_KEY` | Empty | SM4-GCM API transport key; auto-persisted to `~/.mugsun` if omitted |
| `MUGSUN_SM2_PRIVATE_KEY` / `MUGSUN_SM2_PUBLIC_KEY` | Empty | SM2 transport keypair; required in `prod` |
| `MUGSUN_SIGN_PRIVATE_KEY` / `MUGSUN_SIGN_PUBLIC_KEY` | Empty | SM2 audit signing keypair; auto-persisted to `~/.mugsun` if omitted |
| `MUGSUN_HOME` | `~/.mugsun` | Directory for auto-generated key files (`mugsun.home`) |
| `MUGSUN_STRICT_KEYS` | `false` (`true` in `prod`) | Refuses startup if `MUGSUN_SM4_KEY` or SM2 transport keys are missing |
| `MUGSUN_TOTP_ISSUER` | `Mugsun` | RFC 6238 TOTP MFA issuer label (`mugsun.auth.totp.issuer`) |
| `MUGSUN_OPENAPI_TRUSTED_PROXIES` | Empty | Trusted reverse-proxy CIDRs; see [Client IP and trusted proxies](/en/boot/open-api#client-ip-and-trusted-proxies) |
| `MUGSUN_FILE_SIGN_SECRET` | Empty | Local file direct-access HMAC secret (≥32 chars); see [Local file access](#local-file-access) |

See [Keys and encryption](/en/boot/crypto-keys) for formats and offline rotation. Password resets, new tenant admins, and imported users each receive random one-time passwords that force a password change on first login.

### When SM-series crypto is off

`MUGSUN_GM_ENABLED` maps to `mugsun.crypto.gm-enabled`. When set to `false`:

- Passwords on login, password change, and registration skip SM2 encryption and rely on HTTPS; the admin console picks up the flag at runtime without rebuilding.
- General digests switch from SM3 to SHA-256; audit log signing keeps using its separate SM2 keypair.
- Password hashing still uses concurrency-bounded **Argon2id** (`KdfBoundedPasswordEncoder`, with transparent BCrypt upgrade), and column encryption remains SM4-GCM.

Disabling GM/T in production triggers a startup guard; keep it enabled for compliance deployments.

:::

## Audit log

::: details Audit log parameters and examples

| Property | Default | Description |
| --- | --- | --- |
| `mugsun.audit.anonymous-max-pending` | `64` | Max queued audit logs for unauthenticated requests; overflow drops with rate-limited WARN |

Authenticated audit writes are never capped by the anonymous queue. Multi-instance hash-chain writes serialize on the chain-head row lock with a unique index preventing forks.

:::

## Local file access

In dev mode, local files are served at `/file/**`: paths under `mugsun/public/` are public, while private objects require a short-lived signature issued by `GET /system/file/download/{id}`.

```yaml
mugsun:
  file:
    local-access:
      public-prefixes: [mugsun/public/]
      sign-secret: ${MUGSUN_FILE_SIGN_SECRET:}
      expire-seconds: 300
```

`prod` disables `/file/**` direct access by default (serving private files via authorized streaming or presigned URLs). If enabled manually in prod, `MUGSUN_FILE_SIGN_SECRET` must be at least 32 characters.

Direct file responses always set `X-Content-Type-Options: nosniff`, force attachment downloads for HTML/SVG/PDF, and add `Content-Security-Policy: sandbox` to HTML/SVG.

## Global inbound XSS protection

Global inbound XSS filtering is disabled by default so plain text stays unmodified (rich text is sanitized separately by `RichTextSanitizer`). Enable it when compliance requires server-side filtering:

```yaml
mugsun:
  security:
    xss:
      enabled: ${MUGSUN_XSS_ENABLED:false}
      mode: ${MUGSUN_XSS_MODE:clean}   # clean | escape | reject
```

The filter covers query parameters, form fields, and JSON bodies without mutating the global Jackson 3 `JsonMapper`. Annotate specific controllers or handlers with `@XssIgnore` to bypass.

## Operation log exclusions

All write endpoints (`POST`, `PUT`, `DELETE`, `PATCH`) write an automatic audit record into the hash chain. High-frequency browser telemetry endpoints are excluded by default:

```yaml
mugsun:
  oper-log:
    exclude-paths:
      - /track/collect
      - /track/replay
      - /track/api-body
      - /csp-report
```

Overriding this list replaces all four defaults, so keep them when appending paths. Methods annotated with `@OperationLog` are always logged.

## Optional modules

::: details Optional modules parameters and examples

| Variable | Default | Description |
| --- | --- | --- |
| `MUGSUN_GIS_ENABLED` | `true` | GIS module switch |
| `MUGSUN_TRACK_ENABLED` | `true` | Analytics module switch |
| `MUGSUN_AI_ENABLED` | `true` | AI module switch (including Spring AI and `/api/mcp`) |
| `POWERJOB_ENABLED` | `false` | PowerJob worker (also set `POWERJOB_SERVER`) |
| `MUGSUN_IP2REGION_ENABLED` | `false` | Offline IP geolocation; see [IP location](#ip-location) |

The three module flags accept only `true` or `false` (case-insensitive, no spaces); invalid values abort startup. See [Two layers of module switches](/en/guide/architecture#two-layers-of-module-switches).

:::

## Knowledge base upload limits

Knowledge base uploads default to 20MB per document and up to 5,000 segments, supporting `pdf`, `docx`, and `pptx` via Apache Tika with magic-byte validation (no OCR):

```yaml
mugsun:
  ai:
    kb:
      max-upload-bytes: 20971520
      max-segments-per-asset: 5000
    spring-ai:
      timeout: 5m   # Timeout for ChatClient.Builder calls (single request or stream chunk gap)
```

Code using `ChatClient.Builder` resolves model URLs and keys from the Model Configuration page; `spring.ai.*` properties are inactive.

## AI outbound allowlist

Model calls, knowledge-base fetches, channel webhooks, remote MCP tools, and workflow HTTP nodes are validated by `OutboundUrlValidator` to block private, loopback, and cloud metadata addresses.

To allow local Ollama, internal LLM servers, or internal MinIO / RustFS instances, add hostnames explicitly:

```yaml
mugsun:
  ai:
    outbound:
      allow-hosts: [localhost, ollama.internal]
      allowed-ports: [80, 443]
  oss:
    outbound:
      allow-hosts: [minio.internal, rustfs.internal]
```

::: details Allowlist rules and blocked ranges
- Configured only at platform level—tenants cannot self-allow private hosts. Supports exact hostnames or `*.example.com` wildcards (not the apex domain).
- Only `http` and `https` are permitted; DNS is re-resolved and checked at connect time to stop DNS rebinding, and 3xx redirects are never followed automatically.
- Private, loopback, link-local, CGNAT, and IPv4-embedded IPv6 ranges are blocked; cloud metadata IPs (`169.254.0.0/16`, `100.100.100.200`, `fd00:ec2::254`) are blocked even if allowlisted.
- Workflow HTTP nodes ignore `allow-hosts` and always block private networks.
:::

## Self-registration

::: details Self-registration parameters and examples

| Property | Values & default | Description |
| --- | --- | --- |
| `mugsun.auth.register.mode` | `OFF` / `OPEN` / `APPROVAL` (prod `OFF`, dev `OPEN`) | `APPROVAL` is reserved and blocks startup |
| `mugsun.auth.register.enabled` | `true` / `false` (shorthand) | Fails startup if conflicting with `mode` |
| `mugsun.auth.register.rate-limit.per-ip` | `10` | Max registration requests per IP per window |
| `mugsun.auth.register.rate-limit.per-account` | `5` | Max requests per username or phone per window |
| `mugsun.auth.register.rate-limit.window-seconds` | `3600` | Rate-limit window in seconds |

When `OFF`, `POST /auth/register` returns 404 and the login page hides the link using `registerMode` from `GET /auth/captcha/config`. Behind a reverse proxy, always set `MUGSUN_OPENAPI_TRUSTED_PROXIES`.

The role assigned on registration is controlled by system parameter `security.register.register-role-code` (seeded as `user` in `V1__baseline.sql`).

:::

## Human verification (behavioral captcha)

::: details Human verification (behavioral captcha) parameters and examples

Login, registration, forgot-password, and SMS code flows require the built-in 5-type behavioral captcha by default. See [Behavioral captcha](/en/boot/captcha) for full tuning:

| Property | Default | Description |
| --- | --- | --- |
| `mugsun.captcha.enabled` | `true` | Global captcha switch |
| `mugsun.captcha.store` | `redis` | `memory` is single-node dev only and fails startup in `prod` |
| `mugsun.captcha.default-types` | All 5 types | Pool of challenge types when a tenant has no custom override |

:::

## Social login

Powered by JustAuth with four providers (`github`, `gitee`, `qq`, `wechat_open`, case-insensitive). Any provider with both `client-id` and `client-secret` configured appears on the login page:

```yaml
mugsun:
  social:
    enabled: true
    type:
      github:
        client-id: <client ID>
        client-secret: <client secret>
        redirect-uri: <registered callback URL>
        scopes: []
```

The admin console requires binding from a signed-in account, whereas mobile `clientType=app` auto-provisions accounts in the default tenant. The `mock` source is forced off in `prod`.

## IP location

::: details IP location parameters and examples

Offline IP geolocation for login logs is off by default. Download `ip2region_v4.xdb` from `lionsoul2014/ip2region` to a local server path before enabling:

| Property | Environment variable | Default | Description |
| --- | --- | --- | --- |
| `mugsun.ip2region.enabled` | `MUGSUN_IP2REGION_ENABLED` | `false` | Enable IPv4 offline geolocation |
| `mugsun.ip2region.xdb-path` | `MUGSUN_IP2REGION_XDB_PATH` | Empty | Absolute path to `ip2region_v4.xdb` on disk |

If the file is missing or unreadable, the backend logs an error and disables lookups without blocking startup.

:::

## Serial numbers and default schema

::: details Serial numbers and default schema parameters and examples

| Property | Default | Description |
| --- | --- | --- |
| `mugsun.serial-number.provider` | `redis` | Generator engine: `redis` (atomic increment on shared Redis) or `db` (row lock) |
| `mugsun.db.default-schema` | Empty | Dedicated business schema for KingbaseES, openGauss, or PostgreSQL (excludes `track_*`) |

:::

## Startup guards and exemption switches

::: details Startup guards and exemption switches parameters and examples

Dangerous settings in production fail fast during startup.

### What counts as production

Evaluated strictly from explicit `spring.profiles.active` (trimmed, lowercased):

- Non-production only when active is non-empty, contains `dev`, `test`, or `local`, and contains none of `prod`, `production`, `prd`, or `staging`.
- Missing active profiles or setting only `spring.profiles.default=dev` are treated as production.

### Settings that stop startup

| Property | Unsafe production value | Exemption switch |
| --- | --- | --- |
| `mugsun.security.init-password` | Missing, blank, or `123456` | None (`InitPasswordHardeningGuard`) |
| `springdoc.api-docs.enabled` | Explicitly `true` in prod | None (`ProdHardeningGuard`) |
| `mugsun.lab.seed-fronttest` | `true` (seeds weak test account) | None (`LabSeedProdGuard`) |
| `mugsun.open-api.sign-required` | `false` | `mugsun.open-api.i-understand-unsigned-requests-are-insecure=true` |
| `mugsun.crypto.gm-enabled` | `false` | `mugsun.crypto.i-understand-plaintext-passwords-rely-on-tls=true` |

Even with the GM/T exemption enabled, `PlaintextPasswordTlsGate` still requires HTTPS (`request.isSecure()`) on login, register, password change, and reset endpoints (behind a proxy, pass `X-Forwarded-Proto` and set `server.forward-headers-strategy=native`).

:::

## Production

Activating `prod` disables API docs and mock social login, enables `strict-keys`, and binds captcha tokens to User-Agent. Minimal launch example:

```bash
export SPRING_PROFILES_ACTIVE=prod
export JDBC_URL=jdbc:postgresql://db:5432/mugsun
export JDBC_USERNAME=mugsun JDBC_PASSWORD='<db password>'
export REDIS_HOST=redis MUGSUN_FRONT_URL=https://admin.example.com
export MUGSUN_INIT_PASSWORD='<initial admin password>'
export MUGSUN_SM4_KEY='<32-char hex key>'
export MUGSUN_SM4_INDEX_KEY='<64-char hex blind index key>'
export MUGSUN_SM2_PRIVATE_KEY='<64-char hex private key>'
export MUGSUN_SM2_PUBLIC_KEY='<130-char hex public key>'
# Also pin these in ephemeral containers or multi-instance clusters
export MUGSUN_API_KEY='<32-char hex key>'
export MUGSUN_SIGN_PRIVATE_KEY='<64-char hex private key>'
export MUGSUN_SIGN_PUBLIC_KEY='<130-char hex public key>'
java -jar mugsun-boot.jar
```

Generate all GM/T keys with `scripts/gen-keys.sh`; see [Generate keys](/en/boot/crypto-keys#generate-keys).

## Next steps

<div class="ms-cards">

- [Keys and encryption](/en/boot/crypto-keys) Key formats, SM4-GCM column crypto, and offline rotation.
- [Behavioral captcha](/en/boot/captcha) Challenge types, rate limits, error codes, and private assets.
- [Security checklist](/en/boot/security-checklist) Read-only pre-launch checks and compliance report.

</div>
