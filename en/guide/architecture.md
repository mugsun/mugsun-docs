# Architecture

The open-source release centers on `mugsun-boot`, a modular backend packaged as one executable JAR, paired with the `mugsun-pc` single-page admin console.

<ArchDiagram />

At runtime the backend needs only PostgreSQL and Redis, and also supports MySQL and domestic databases.

## Repository layout

| Repository | Responsibility | What it exposes |
| --- | --- | --- |
| [mugsun-boot](/en/boot/) | Business features and three optional modules; Flyway owns the schema | HTTP, port `8080` by default |
| [mugsun-pc](/en/pc/) | Admin console; menus and button permissions come from the backend | Port `3006` in development |
| [@mugsun/track-web](/en/track/) | Browser analytics SDK | npm package `@mugsun/track-web` |
| [mugsun-core](/en/core/) | Shared library: response body, errors, API crypto and starters | Maven coordinates `com.mugsun` |
| [ms-ui](/en/uniappx/) | uni-app x component library with no backend dependency | [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui) |
| [mugsun-start](/en/start/) | Project generator (in development) | Spring Initializr |

`mugsun-boot` depends on `mugsun-core` `1.0.0` from Maven Central, running on Spring Boot 4.1 and Jackson 3.

The admin console calls backend HTTP endpoints directly and does not depend on `mugsun-core`.

## Data storage and migrations

The default deployment uses one main database (`mugsun`) and a dedicated analytics database (`mugsun_track`), both managed by Flyway.

The main database ships single-baseline migration scripts (`V1__baseline.sql`) across six dialects: PostgreSQL, MySQL, openGauss, Dameng DM8, KingbaseES and Oracle/SQL Server.

The analytics database uses its own baseline script (`T1__baseline.sql`) on PostgreSQL with monthly partitioned event tables.

Redis backs login sessions, JetCache remote caching, distributed locks, dynamic rate-limit counters and multi-instance WebSocket broadcasts.

## Permissions, tenants and built-in guards

Accounts, roles, menus, data permissions and API scopes are enforced on the backend; the frontend renders only what the backend authorizes.

Multi-tenancy uses a shared schema isolated by `tenant_id`, with tenant context enforced at the MyBatis layer across queries and writes.

Security and common platform features live inside `mugsun-boot-core`:

- Dynamic rate limiting: counts globally or by IP, user or tenant, sharing Redis buckets across instances with live reload broadcasts.
- Inbound XSS filtering: off by default (`mugsun.security.xss.enabled=false`), opt-in with `@XssIgnore` exemptions.
- Holiday calendar: schema managed by the Flyway baseline, exposed via `HolidayService` for workday checks and offsets.
- Reports: `SysReportController` reads only registered dataset ports and never accepts custom SQL from clients.

| Capability | Built-in providers |
| --- | --- |
| Object storage (7) | Local, MinIO, Aliyun OSS, Tencent COS, Huawei OBS, Qiniu, S3-compatible |
| SMS gateways (6) | Aliyun, Tencent, Huawei, Qiniu, Yunpian, CTYun |

Five built-in read-only datasets are registered for Reports and the workbench:

| Key | Meaning |
| --- | --- |
| `user_status` | Users by status |
| `tenant_user` | Users per tenant (platform super admin only) |
| `dept_user` | People per department |
| `role_user` | Grants per role |
| `user_growth_7d` | New users over the last 7 days |

## Optional modules {#two-layers-of-module-switches}

Maps, analytics and AI have two layers of switches. Build-time profiles decide what enters the JAR, and startup variables can still turn off a packaged module.

```bash
./mvnw -pl mugsun-boot-server -am package -DskipTests -Pbasic,'!full'
```

| Profile | Modules in the JAR |
| --- | --- |
| `full` (default) | core, gis, track, ai |
| `basic` | core only |
| `gis-only` `track-only` `ai-only` | core plus one optional module |
| `kingbase` `dameng` `mysql` | Adds that JDBC driver on top of the selection above |

`basic` and the three single-module profiles must also include `'!full'`.

Set the matching environment variable to `false` to turn a module off without rebuilding.

The variables are `MUGSUN_GIS_ENABLED`, `MUGSUN_TRACK_ENABLED` and `MUGSUN_AI_ENABLED`.

After a module is turned off, its APIs return 404 and its menus disappear. Grants already stored on roles remain and work again when the module is turned back on.

Maps and AI can also be toggled with system parameters `gis.module.enabled` and `ai.module.enabled`. Analytics uses the environment variable only.

| Value | Environment variable and yml | System parameter |
| --- | --- | --- |
| Unset | On | On |
| Empty string | Startup fails | On |
| `true` / `false` | On / off | On / off |
| Anything else | Startup fails | Rejected on save |

The admin console build variables are `VITE_ENABLE_GIS`, `VITE_ENABLE_TRACK` and `VITE_ENABLE_AI`.

Set one to `false` and rebuild.

## Other repositories

The admin console `mugsun-pc` sends requests to `/api`. In development the proxy strips that prefix and forwards to the backend.

The token is sent in the `Authorization` header with no `Bearer` prefix. Menus and buttons come from the backend, and the console does not store tenant rules.

The analytics SDK `mugsun-track` batches events in the browser and posts them to `/track/collect` with an application key and no login token.

The project generator `mugsun-start` has its own pages and `/api/v1`. It generates project skeletons and does not share login or tenants with the backend.

The landing site `mugsun-site` is static and does not call backend APIs.

The component library `mugsun-uniappx-ui` (ms-ui) provides cross-platform UI components only and does not call mugsun APIs.

`mugsun-core` (`1.0.0`) is the shared library providing the BOM, core utilities and Spring Boot 4 starters.

`mugsun-skills` holds public engineering workflow skills for coding assistants and is not part of the runtime.

## Next steps

<div class="ms-cards">

- [Getting started](/en/guide/getting-started) Run the whole system locally with Docker.
- [Backend overview](/en/boot/) See what `mugsun-boot` ships with and how to start it.
- [Benchmarks](/en/guide/benchmark) Inspect real 10M-row multi-database benchmark results.
- [Reports](/en/boot/features/report) See how the five built-in analytics datasets work.

</div>
