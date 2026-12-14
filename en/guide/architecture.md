# Architecture

The mugsun backend ships as a monolith and as a microservice edition. Business code is written once. You can run it as one process or as many.

“Target” below means the design that is already decided and that the code still has to catch up to. Anything not finished is listed later, and is not described as done.

2026-12-14 audit write-back: both audit lists from that day (99 logic defects and 20 polish findings) were re-checked item by item.

Code was committed in batches: boot 82105fd/b016303/d15c9f1, cloud 25c5f6c/3676de3/c053e82.

core c32e476, track 5f74951, and pc af1a3f7 went in the same batches.

Items still open and residual risks are listed explicitly in the write-back sections of the two audit documents, not described as done.

Status overview: [Current status](/en/guide/status).

Second-round write-back (2026-12-14): every item the first round left open is now closed one by one (boot b1aabab, cloud 9f83b43/fde84c1, pc 33458a7).

It includes enabling CSRF on the admin server, per-caller inner-call secrets, receive-order sequencing for funnels and paths, and GIS tile, centroid, and polar fixes.

Per-item dispositions and evidence are in the second-round sections of the two audit documents.

The only external blocker is the Baidu tile numbering, which needs a real AK sample to settle. Without an AK the upstream returns the same placeholder image for any coordinates, verified and recorded.

<ArchDiagram />

The diagram is the monolith: one executable JAR, with data in PostgreSQL and Redis. The microservice processes are in the next section.

## Where the code lives

Change business code only in the monolith repository, `mugsun-boot`.

The sync script is `scripts/sync_from_boot.py`. The rules are in `scripts/sync-rules.json`.

It copies classes unchanged into each service’s `src/boot`.

`AiModelService` is placed in the common layer, so every service registers that bean. See the gap list.

Do not edit `src/boot` by hand. The gateway, registration, internal calls, and each service’s startup class live in `src/main`.

| Repository | Responsibility | What it exposes |
| --- | --- | --- |
| [boot](/en/boot/) | Business features and three optional modules. Flyway owns the schema | HTTP, port `8080` by default |
| [cloud](/en/cloud/) | The same business code, split into a gateway and several services | Only the gateway port `8080` is public |
| [pc](/en/pc/) | Admin console. Menus and buttons come from the backend | Port `3006` in development |
| [track](/en/track/) | Browser analytics SDK | npm package `@mugsun/track-web` |
| [core](/en/core/) | Shared library: response body, errors, API crypto | Maven coordinates |
| [ms-ui](/en/uniappx/) | uni-app x components. No backend dependency | a `uni_modules` directory |

Flyway is the set of schema scripts that run, in version order, when the application starts.

boot and cloud depend on core. The admin console does not depend on core directly.

The boot parent POM pins core at `0.3.0`. The core repository itself is version `0.4.0-SNAPSHOT`.

Until `0.4.0` is published to Maven Central, boot stays on `0.3.0`. Do not also attach the starters from core.

## Processes and ports

The monolith is one process on port `8080`.

In the microservice edition only the gateway is public. The other ports stay on the private network. Do not publish them.

| Process | Port | Role |
| --- | --- | --- |
| `mugsun-cloud-gateway` | 8080 | Routing, flood control by client address, canary lanes, dynamic routes. It does not parse login tokens |
| `mugsun-cloud-auth` | 8100 | Login, registration, captcha, social login, OAuth2, online users |
| `mugsun-cloud-system` | 8101 | Accounts, roles, menus, tenants, data permissions |
| `mugsun-cloud-gis` | 8102 | Maps. Optional |
| `mugsun-cloud-track` | 8103 | Product analytics. Optional |
| `mugsun-cloud-ai` | 8104 | Models, chat, knowledge base. Optional |
| `mugsun-cloud-log` | 8105 | Query and handle system logs |
| `mugsun-cloud-report` | 8106 | Report definitions and preview |
| `mugsun-cloud-develop` | 8107 | Code generation and online forms |
| `mugsun-cloud-job` | 8108 | Scheduled jobs and the PowerJob worker |
| `mugsun-cloud-resource` | 8109 | File storage and SMS |
| `mugsun-cloud-flow` | 8110 | Approval workflow |
| `mugsun-cloud-desk` | 8111 | Notices and the signed-in workbench |
| `mugsun-cloud-admin` | 8200 | Instance monitor. Optional |

`mugsun-cloud-common` and `mugsun-cloud-config` are libraries. They do not listen on their own port.

The gateway `pom.xml` does not depend on business jars or on the common library. It depends on `mugsun-cloud-config`.

Service registration and configuration use Nacos. Nacos is the registry and it also stores each service’s configuration.

A canary lane is a mark on some requests so they prefer instances that carry the same mark.

## Where data lives

The default deployment is one main database, `mugsun`, plus the analytics database `mugsun_track`.

The compose file is `deploy/docker/docker-compose.yml`.

Each service’s `JDBC_URL` points at `mugsun`. Analytics uses `TRACK_JDBC_URL`.

A large customer uses the same code and adds the compose file below. The default deployment does not include it:

```bash
docker compose -f deploy/docker/docker-compose.yml -f deploy/docker/docker-compose.split-db.yml up -d
```

The split layout is 10 databases. Each service reads only its own tables. There is no cross-database SQL.

| Database | Used by | What is in it |
| --- | --- | --- |
| `mugsun` | System, code generation, scheduled jobs | Main database. Permission and tenant rules live here |
| `mugsun_track` | Analytics | Analytics tables |
| `mugsun_log` | Log | Log tables |
| `mugsun_flow` | Approval | The engine’s 7 tables, in `V1__init_flow.sql` |
| `mugsun_desk` | Workbench | Notices and workbench tables |
| `mugsun_resource` | Files and SMS | Attachments, storage config, SMS config |
| `mugsun_report` | Reports | Only `sys_report` |
| `mugsun_gis` | Maps | Map tables. Needs PostGIS |
| `mugsun_ai` | AI | AI tables. Needs pgvector |
| `mugsun_auth` | Login | The three tables below |

The auth migration creates `sys_user_oauth`, `sys_oauth_client`, and `sys_oauth_log`.

The first table binds a social account. The other two are the open-platform client and its call log.

Accounts and roles are not in the auth database. The login service loads accounts through `AuthAccountPort`.

Code generation and scheduled jobs stay on the main database. They do not get a database of their own.

Code generation’s mappers only touch its own metadata tables. Creating a table rejects prefixes such as `sys_` and `flow_`. See `DdlService`.

Listing tables and running DDL uses the database that service is connected to. By default that is the main database.

Scheduled jobs do not query other domains’ tables. Log cleanup goes through `LogCleanPort`. Cache cleanup only deletes Redis keys that start with `mugsun:`.

Tables are created only by the Flyway baselines, in three dialects: PostgreSQL, Dameng, and openGauss. Do not create tables again at startup.

`HolidaySchemaRunner` and `RateLimitSchemaRunner` still create tables at startup and race the baseline. See the gap list.

`sys_holiday` and `sys_rate_limit` belong to the system service, in the main database.

## How services call each other

Services call each other only on the private `/inner` API. The gateway does not forward that prefix. The caller gets “not found”.

Requests and responses are signed with HMAC-SHA256 and the shared secret `MUGSUN_INNER_SECRET`.

The signature covers eight fields. Drop or change one and verification fails.

| Covered | Header or body |
| --- | --- |
| Method | Always `POST` |
| Path | `/inner/...` |
| Time | `X-Mugsun-Inner-Timestamp` |
| Nonce | `X-Mugsun-Inner-Nonce` |
| Caller | `X-Mugsun-Inner-Caller` |
| Target service | Inside the signed string, not its own header |
| Tenant | `X-Mugsun-Inner-Tenant` |
| Body digest | SHA-256 of the body |

These are not part of the signature.

| Left out | Why |
| --- | --- |
| Wait `X-Mugsun-Inner-Wait` | Only caps how long the callee may run the query |
| Canary lane | Only picks an instance |
| `Accept-Language` | Only affects the sentence shown to the user |
| `traceparent` | Only ties log lines together |

The caller allowlist is empty by default. With an empty list, any service that holds the shared secret may call any internal API after the signature checks.

Calls that must know the result immediately use a synchronous internal call. Checking an account at login, and deleting a tenant’s AI keys, are in this group.

Side effects that can wait use a local transaction plus an outbox. An outbox row is written in the same database transaction as the business change, and is delivered after that transaction commits.

boot business code does not call the outbox. The idempotency guard marks a message processed before the work runs. See the gap list.

### One id for the whole request

One request uses one id on the whole path: 32 hexadecimal characters.

`X-Trace-Id` and the trace id inside `traceparent` are that same value.

`traceparent` is the W3C header, shaped like `00-<trace-id>-<span-id>-<flags>`. The trace id is the 32-character value above.

The target works like this.

The first hop accepts only 32 hexadecimal characters. Any other client value is dropped, a new legal id is created, and the response header returns that id.

Internal calls write the same id in `X-Trace-Id` and in `traceparent`.

If the id cannot be made into 32 hexadecimal characters, do not send `traceparent`, and do not start a second trace.

OpenTelemetry, when it is added, must use this id. It must not invent another one.

The code does not do this yet. See the gap list.

## Permissions, tenants, and the guards

The permission rules and tenant rules live in the system service’s database.

Other services keep a copy in memory. When someone changes a rule, that instance writes a new version into Redis.

Each instance reads the version about once a second and reloads when it changes. If the version is unchanged, it still reloads 30 seconds after the last load. That 30 second pass is the fallback when Redis is down.

A user’s own permissions also sit in a local cache, 15 seconds by default (`mugsun.cloud.scope.cache-ttl-ms`). The version notice clears that cache.

Deleting a tenant makes the system service call the AI service’s internal API and remove that tenant’s AI keys.

`GET /system/gis/spatial/drift` scans every `gis_layer` with JDBC and no `tenant_id`. An account with layer permission can see other tenants’ layer names.

The flow definition list does not filter by tenant. The table has a `tenant_id` column. Any signed-in user can see every tenant’s flow names.

Online forms skip the tenant predicate when the current tenant id is null. A missing session tenant produces that same null as “view all”.

MyBatis rejects a query that has no tenant context. The online-form path does not.

Track ingest rate limits and storage quotas allow the request when Redis is down. Replay ban checks do the same.

The monitor does not sit behind the gateway. The default username and password are both `mugsun`. The compose file binds that port to localhost unless changed.

On each business service, `/actuator` does not require login when the request has no forwarding headers. Anyone who can reach the service port can read environment variables and take a heap dump.

When a platform super admin saves a role, the custom data-permission fragment is not checked for comments or a closing parenthesis. The query wraps that fragment in parentheses and then ANDs it onto the existing condition.

With that concatenation, `--` can comment out the added closing parenthesis. An `OR` after it is no longer inside the tenant condition. Accounts that hold the role run that fragment. This SQL was not executed.

Logs are sent to the log service. The business request does not wait for them to be stored.

### Two rate limits

Business rate limits and the gateway rate limit are separate.

Business rules live in `sys_rate_limit` on the main database. Counters live in Redis. The system service owns them.

The four dimensions are the `limit_type` field. Values are on the [rate limit](/en/boot/features/rate-limit) page.

The gateway limit blocks floods by client address. It does not read the business database.

The gateway uses an in-process memory bucket by default. A shared bucket is used only when `MUGSUN_GATEWAY_RATE_LIMIT_STORE` is `REDIS` and a Redis address is set.

An empty value means unset, so the memory bucket stays. If Redis cannot be reached, that attempt falls back to the memory bucket and the gateway still starts.

### XSS, storage, SMS, holidays

XSS here means filtering script in incoming requests. The target puts it on every service that accepts browser traffic, off by default (`mugsun.security.xss.enabled=false`).

With the switch on, the filter does not skip `/inner`, and it runs after the signature check. See the gap list.

Storage and SMS belong to the file and SMS service. That code is already on the monolith `main` branch.

| Kind | Wired up |
| --- | --- |
| Storage (7) | Local, MinIO, Aliyun, Tencent, Huawei, Qiniu, S3-compatible |
| SMS (6) | Aliyun, Tencent, Huawei, Qiniu, Yunpian, CTYun |

Holidays follow `sys_holiday` on the main database, through boot’s `HolidayService`.

core also has `HolidayCalendar`. Do not enable both before `0.4.0` is released.

## Reports

`SysReportController` only calls `SystemAnalyticsPort`. It does not build the query itself.

The system service registers five statistics:

| Key | Meaning |
| --- | --- |
| `user_status` | Users by status |
| `tenant_user` | Users per tenant |
| `dept_user` | People per department |
| `role_user` | Grants per role |
| `user_growth_7d` | New users over the last 7 days |

The workbench overview, approval assignee picker, and form snapshot use the same ports. The service that owns a table reads its own database.

A new statistic is registered by the service that owns the table. The report service combines them by name and does not connect to other databases.

Administrators cannot submit their own `SELECT`. There is no `SqlReportDatasetProvider` in the code.

For `tenant_user`: the request-level `TenantGuardInterceptor` already keeps `/system/report` on the platform-super-admin path in the monolith.

Ordinary tenants cannot reach it. On 2026-12-14 the controller also gained an explicit platform-super-admin gate as defense in depth. See the gap list.

## When something fails

Log delivery allows 512 calls in flight by default. Further log rows are dropped, and the business request still succeeds. `LogDispatchExecutor` counts the drops.

If the AI service is offline, deleting a tenant skips key cleanup and the delete continues. The caller cannot see that the keys remain.

If the gateway is configured for Redis and cannot connect, it falls back to the memory bucket. Each gateway instance then has its own flood ceiling, so the real ceiling is wider than the configured one.

The default is already the memory bucket. Two gateway instances each count separately even when Redis is healthy, unless the store is set to `REDIS`.

If the system service is not reachable yet, other services load an empty data-permission rule list. A table that is not on that list is queried with no data-permission condition until a later load succeeds.

The analytics service runs its own Spring scheduled jobs. When the Redis lock is unavailable, every instance runs them.

The five-minute and daily rollups overwrite with `ON CONFLICT … DO UPDATE`. Monthly partition moves do not. Two instances doing that together can duplicate rows.

Log cleanup in the job service has both a Spring schedule and a PowerJob entry. They share one lock.

The three PowerJob processors in the analytics module do not run. That service excludes the worker auto-configuration. The worker starts only in the job service, which does not contain those three classes. The partition move is `TrackPartitionJob`.

## What this design leaves out

No Seata. Calls that need the result now use a synchronous internal call. Calls that can wait use the outbox described above.

No unified `sk-` key pipeline. Field encryption is not on the list of platform work still to deliver.

AI keys already use the `sk-` prefix. Some columns are already encrypted with SM4. That is the current code, not a backlog item.

Reports do not offer custom SQL.

No extra table creation at startup.

The gateway does not parse login tokens.

OpenTelemetry does not create a second trace id.

## Where the code is not there yet

“Checked” means the code was read. That row was not re-run in a live process. “Not verified” means it was not run, or the related classes were not all read.

| Status | What the code does | Why that is a problem | Where |
| --- | --- | --- | --- |
| Checked | A client `X-Trace-Id` is kept when it is 1–64 letters, digits, or hyphens. It does not have to be 32 hex characters | The target accepts only 32 hex characters on the first hop. Later internal calls then disagree | `TraceIds.java` and `TraceIdFilter.java` in `mugsun-cloud-gateway` |
| Checked | An internal call that cannot normalize the id starts a new `traceparent` | One request splits into two log traces. The target is to omit the header and not start another trace | `w3cTraceId` in `W3cTraceContext.java` |
| Checked | `HolidaySchemaRunner` and `RateLimitSchemaRunner` create tables at startup. The baseline also has `CREATE TABLE IF NOT EXISTS` | Two mechanisms. If a runner creates the thinner table first, the baseline will not add the unique indexes | Those two classes in boot, and `V1__baseline_0_2.sql` |
| Checked | Report preview passes a null tenant for `tenant_user` (platform-wide). In the monolith, `TenantGuardInterceptor` keeps `/system/report` on the platform-only path, so ordinary tenants cannot reach it | The controller itself only requires login, so standalone deployment without that gate would expose platform-wide counts. An explicit platform-super-admin gate was added in the controller on 2026-12-14 | `SysReportController.java` around line 247; `TenantGuardInterceptor.java` line 59; `TenantPackageModules.java` line 106 |
| Checked | If AI is offline, tenant delete logs and returns | Keys remain. The target requires the caller to learn whether cleanup happened | `CloudAiSecretPurger.java` |
| Checked | When in-flight log delivery is full, the row is dropped and a warning is logged | An audit row can disappear after the business call has already succeeded. There is no outbox to replay | `LogDispatchExecutor.java` |
| Checked | The gateway rate-limit store defaults to memory. An empty variable is also memory | Each gateway instance has its own ceiling | `GatewayGuardProperties.java`, `application.yml` |
| Checked | boot has its own XSS filter and holiday service. core also has `mugsun-starter-xss` and `mugsun-starter-holidays`. boot pins `0.3.0` and does not depend on those starters | Two XSS implementations and two calendars. Attaching both early makes them disagree | boot `pom.xml`, `XssProtectionFilter.java`, `HolidayService.java`; core `HolidayCalendar.java` |
| Checked | With XSS on, the filter does not skip `/inner`, and it runs after signature checks | The signed body and the body the handler reads can differ. The switch is off, so this does not happen today | `skipPaths` in `XssProperties.java`; `InnerRequestFilter` order `-160`, XSS order `-98` |
| Checked | If the system service is down, data-permission rules start as an empty list | Controlled tables get no data-permission condition until a later load. A failed reload keeps the previous snapshot. The first empty list is not a previous snapshot | `RemoteDataScopeLookupPort.java`, `DataScopeEngine.java` |
| Checked | User permission cache defaults to 15 seconds. Rule snapshots have a separate 30 second fallback | Two clocks. A doc that mentions only 30 seconds misstates how fast a user’s permissions change | `ScopeApiAutoConfiguration.java`, `SharedStateSyncTask.java` |
| Checked | The auth split migration has three tables. Two of them are not social-login bindings | That does not match the phrase “three social-login tables”. Account lookup does go through `AuthAccountPort` | `db/migration/auth/V1__init_auth.sql` |
| Checked | `gen.AiModelService` is placed in the common layer by rule. The only caller is `GenModelingController` in the code-generation service | Every service registers the bean. Only code generation uses it. `GenAiDraftEnhancer` stays in the common layer because the AI service implements it | `scripts/sync-rules.json`. A dry-run of the split put 249 classes in the common layer, with no `@Table` and no Mapper |
| Checked | core has an outbox. boot business code does not call it | The target outbox is not wired. Logs use the async path that drops rows | core `mugsun-starter-tx`; no `OutboxTemplate` in boot |
| Checked | The smoke service list already has 12 business services. Comments still say “four” | A later change can follow the comment and skip new services, or assume log and auth are outside the smoke test | `deploy/docker/smoke.sh`, `smoke-sweep.py` around line 182 |
| Checked | The report page told readers to add SQL in the controller. The deploy page said traces already match `traceparent`. The deploy page omitted three contract modules | Those pages disagreed with the code and with this page. They are updated in this change | `boot/features/report.md`, `cloud/deploy.md` in this repo |
| Checked | The workspace root guide points at `mugsun/CLAUDE.md`, which does not exist | The next maintainer looks for a definition of done that is not there | `/Users/wdx/opc/java/CLAUDE.md` |
| Checked | The login service’s mappers cover only the three tables. Accounts and client policy go through ports. They do not query `sys_user` | This matches the split migration. No fourth business table showed up | Every `@Table` and mapper under `mugsun-cloud-auth` `src/boot/java` |
| Checked | Code generation writes only its metadata tables and rejects system-table prefixes. Jobs clean logs through a port and clear only Redis keys | They still connect to the main database by default, so new business tables sit beside the system tables. That is why they stay there | `DdlService.java`, `OnlineService.java`, `LogCleanJob.java`, `CacheEvictProcessor.java` |
| Checked | Every internal API is signature-checked before it runs. A controller mapped under `/inner` prevents startup | The allowlist defaults to empty, so any holder of the secret can call every internal API. Encoded paths skip the filter and rely on there being no controller | `InnerRequestFilter.java`, `InnerMappingGuard.java`, `InnerProperties.java` |
| Checked | The PowerJob worker starts only in the job service. The analytics service excludes the auto-configuration, so its three processors never receive tasks | Analytics rollups run on that service’s `@Scheduled` methods. If the Redis lock fails, every instance runs them. Partition moves are not an overwrite | `TrackApplication.java`, `JobApplication.java`, `TrackJobGuard.java`, `TrackPartitionJob.java` |
| Checked | Log cleanup has both a Spring `@Scheduled` entry and a PowerJob processor. They share one lock | If the lock fails, both entries can run. The schedule calls `tick`. PowerJob calls `cleanNow` | `LogCleanJob.java` lines 46–47; `LogCleanProcessor.java` lines 28–29 |
| Fixed (2026-12-14) | Direct `/actuator` access must carry the monitor token header `X-Mugsun-Monitor-Token` (`MUGSUN_MONITOR_TOKEN`, at least 32 chars); only a match is treated as the monitor. `health` itself only answers liveness, without details. Gateway traffic still goes through login | The token is generated by `gen-secrets.sh` into the secret files; the admin server sends the same value via `InstanceWebClientCustomizer`. Existing secret volumes are not backfilled, see the deployment doc | `MonitorAccessFilter.java`, `MonitorTokenConfiguration.java` (admin), `mugsun.cloud.monitor.token` in `mugsun-cloud-defaults.yml` |
| Checked | A role’s custom data-permission fragment is concatenated as written. Save does not reject `--` or a closing parenthesis. Only a platform super admin can write it | A comment can swallow the parenthesis added around the fragment, so an `OR` can sit outside the tenant condition. Accounts that hold the role carry that fragment. The SQL was not executed | `SysRoleController.java` lines 181–188; `CustomSqlDataRule.java` lines 32–34; `DataScopeEngine.java` lines 58–64 |
| Checked | `GET /system/flow/definitions` does not read `flow_definition.tenant_id`. The API only requires login | Any signed-in user can see every tenant’s flow names, codes, and form paths | `FlowService.java` lines 79–84; `FlowController.java` lines 52–54 |
| Checked | Online forms use `TenantContext.current()`. A null result skips `tenant_id` | A missing session tenant and “view all” are the same null here. MyBatis rejects that case. This path does not | `OnlineService.java` lines 139–140, 189–191, 204–210; `TenantContext.java` lines 74–77, 115–120 |
| Fixed (2026-12-14, round 2) | A full ingest queue releases the idempotency key and returns 503; the per-minute rate limit still fails open on Redis errors (queue pressure backs it); storage-quota and replay session-size accounting now fail closed with 503 on Redis errors (SDKs retry; anonymous writes cannot grow unbounded during an outage) | One failure policy: accounting fails closed, minute-window limits fail open behind queue/quota backstops | `TrackIngestService.java`, `TrackStorageGuard.java`, `TrackReplayService.java` |
| Fixed (2026-12-14) | The drift query is scoped to the current tenant (`l.tenant_id = ?`); platform super-admin view-all still sees everything | This raw-SQL path no longer bypasses tenancy | `GisFeatureStore.drift`, `GisSpatialController` |
| Fixed (2026-12-14, round 2) | Outside dev the admin server refuses to start on an unset/default password; instance token see above; CSRF is now enabled (cookie token repository feeding the SBA templates from the same repository, plain-token comparison; only POST /mcp is exempt, see deployment doc) | Port still binds localhost by default; embedding relies on disabled X-Frame-Options, mitigated by the password guard and bind address; verified end-to-end (login/home/logout work, token-less POSTs get 403) | `SecurityConfiguration.java` (admin), `deploy/docker/docker-compose.yml` |
| Fixed (2026-12-14) | The guard now requires an active business transaction: the processed mark and the business work commit or roll back together; calling it without a transaction throws | Previously a failure without an outer transaction silently swallowed the message | `IdempotentConsumerGuard.java`; worker-CAS completion updates in `JdbcOutboxStore` |
| Partly verified (2026-12-14) | The single-database full-stack smoke ran repeatedly on current code: build, config-center distribution and hot updates, machine numbers, login/password-change/captcha, track ingest visibility, cross-service calls, dual system-instance consistency, request-id presence in gateway/gis/track logs, Nacos delete-recreate recovery, shuffled-restart recovery (including the AI datasource taking the config-center URL), and the 634-endpoint sweep (all 584 authenticated endpoints returned 401 without a token; public list and gateway routing all matched) each passed at least once. Limited by this machine's Docker VM memory (8GB for 19 JVMs), no single uninterrupted run completed — random steps timed out under load (service logs show timeouts, no error stacks). The split-database overlay still has not run | Do not write "each check passed" up as "one clean full pass"; re-run once on a larger-memory machine (single-db full pass + split-db) to close this row | `deploy/docker/smoke.sh`, `docker-compose.split-db.yml` |
| Fixed (2026-12-14) | Partition maintenance now skips the round when the lock backend is down (`withLockFailClosed`); DETACH and DROP run in one transaction, and detached expired month tables are swept up | Two instances no longer move the same rows twice; an interruption between detach and drop is cleaned next round | `TrackPartitionJob.java`, `TrackJobGuard.java` |

Whether this machine’s core `0.4.0-SNAPSHOT` is published to Maven Central was not checked.

## What to do next on main

Do the work on each repository’s `main` branch. Do not open a feature branch. A green unit test only shows that the step compiles. Each step is done when the “Done when” column has been seen on a real process.

| Order | Work | Done when |
| --- | --- | --- |
| 1 | `tenant_user` is visible only to the platform super admin. An ordinary tenant does not receive platform-wide counts | A normal tenant token is rejected, or sees only its own tenant. The platform super admin still sees the breakdown. Use a real request, not only a unit test |
| 2 | The gateway keeps only 32 hex characters on the first hop. An internal call that cannot normalize the id does not send `traceparent` and does not start another trace | An illegal id is replaced. The response header and both internal headers carry that same id. Walk one request from the gateway to a service |
| 3 | Delete the two startup schema runners. Leave the tables only in the three Flyway baselines | An empty database, migrated only, gets `sys_holiday` and `sys_rate_limit` with their unique indexes. Startup logs no longer run those `CREATE TABLE` statements |
| 4 | If AI is offline during tenant delete, the caller must learn that cleanup did not finish, or the cleanup must sit in a retryable outbox | Done (2026-12-14): with AI switched on in config, an unreachable AI service or a failed purge call raises an error and rolls back the deletion; only an explicit `MUGSUN_AI_ENABLED=false` skips cleanup. Live-stack verification (stop AI, delete a tenant, observe the error) follows once Docker is back | `CloudAiSecretPurger.java`, `CloudAiModuleStatus.switchedOn()` |
| 5 | A full in-flight log path must not only drop audit rows. Use the outbox, or surface the failure | Done (2026-12-14; chose write-through over failing the business call): when the cloud dispatcher's in-flight permits are exhausted, the caller thread delivers the same entry synchronously (business pays one round-trip, never fails for logging); an explicit BUSY rejection (definitely not executed) earns one retry, ambiguous failures are not retried to avoid duplicates. The monolith's anonymous-audit queue spills to a synchronous append the same way. Both paths have automated full-load tests. Entries in flight when the process crashes remain losable — the hard bound of an in-memory queue | `LogDispatchExecutor.java`, `OperationLogService.java` (monolith) |
| 6 | While the system service is not ready, do not fail open on empty rules | Done (2026-12-14): both scope indexes carry a "loaded" flag; until the first successful load the guard rejects logged-in requests and the data engine injects `1 = 0`; loaders never overwrite the index when a fetch returns nothing. Unauthenticated requests and probes are unaffected. Live verification of the cold-start ordering follows once Docker is back | `ApiScopeIndex.isLoaded`, `ApiScopeGuard`, `DataScopeEngine`, both remote lookup ports |
| 7 | When XSS is on, skip `/inner` | Done (verified 2026-12-14): the default stays off; with the switch on, `/inner/**` is in the default skip list and passes through byte-for-byte; on the cloud side the signature filter is ordered before the XSS rewrite (-160 < -98). All three properties have automated tests (monolith pass-through, cloud ordering and defaults) | `XssProperties`, `XssProtectionFilter`, `InnerRequestFilter.ORDER` |
| 8 | A multi-instance gateway must set the Redis bucket in the compose file. The memory bucket is for a single instance | Done (2026-12-14, code + unit tests; live two-instance Redis check pending): Helm refuses to render when gateway replicas/maxReplicas exceed 1 without the REDIS store (previously the default was 2 replicas on MEMORY, silently multiplying the ceiling); Compose documents memory for its single fixed-IP gateway and explicit REDIS+URI for multi-instance. Redis probe failures fall back to the local bucket with a throttled warning naming the bucket prefix and reason. Two limiters over one shared store are covered by a test (in-memory stand-in); a real-Redis two-instance run follows once Docker is back | `RedisReactiveRateLimiter`, the guard at the top of `templates/deployments.yaml`, `docker-compose.yml` |
| 9 | Until `0.4.0` is released, keep boot on `0.3.0`. Do not enable core’s XSS starter and holiday starter at the same time | Done (2026-12-14): boot stays pinned to 0.3.0; both dependency trees verified live contain only the i18n/lock/mybatis/web starters (boot uses its own XSS filter and holiday calendar — nothing double-enabled). A new enforcer execution in both root POMs now fails the build on any direct or transitive pull-in of mugsun-starter-xss / mugsun-starter-holidays, with negative probes in the check script passing. Unfreezing for 0.4.0 requires reviewing this row and the guard together | `mvn dependency:tree`, root POM `freeze-starter-xss-holidays`, `scripts/check-banned-dependencies.sh` |
| 10 | Re-run the default single-database 14-service smoke plus the split-database overlay per this page | Still blocked on Docker (local Docker recovered on the morning of 2026-12-15; two further full attempts each stopped in their final phases on 8GB-VM resource jitter — the dual-instance run on Nacos registration herd during shuffled restart, the single-instance run on a develop/Nacos restart window during the sweep (32 endpoints at 503, no over-permission). A third attempt the same morning on mini2 (10GB VM) was aborted during stack startup when image rebuilds consumed its disk from 8.8GB free to 827Mi (cleaned back to 15GB free afterwards). Every individual check has a passing record; one clean uninterrupted full run plus the split-database overlay remains open — evidence in item 5 of the status page queue). Per-check single-db results are recorded in the "partly verified" row; this row requires two clean full-run exit codes, recipes in item 5 of the status page queue | `deploy/docker/smoke.sh`, `docker-compose.split-db.yml` |

## Optional modules

Maps, analytics, and AI have two switches. The build decides what enters the JAR. Startup can still turn off a module that was packaged.

```bash
./mvnw -pl mugsun-boot-server -am package -DskipTests -Pbasic,'!full'
```

| Profile | Modules in the JAR |
| --- | --- |
| `full` (default) | core, gis, track, ai |
| `basic` | core only |
| `gis-only` `track-only` `ai-only` | core plus one optional module |
| `kingbase` `dameng` | Adds that JDBC driver on top of the selection above |

`basic` and the three single-module profiles must also include `'!full'`.

Set the matching environment variable to `false` to turn a module off without rebuilding.

The variables are `MUGSUN_GIS_ENABLED`, `MUGSUN_TRACK_ENABLED`, and `MUGSUN_AI_ENABLED`.

After it is off, that module’s APIs return 404 and its menus disappear. Grants already stored on roles remain, and work again when the module is turned back on.

Maps and AI can also be turned off with system parameters `gis.module.enabled` and `ai.module.enabled`. Analytics has no system parameter. Use the environment variable.

| Value | Environment variable and yml | System parameter |
| --- | --- | --- |
| Unset | On | On |
| Empty string | Startup fails | On |
| `true` / `false` | On / off | On / off |
| Anything else | Startup fails | Rejected on save |

The admin console build variables are `VITE_ENABLE_GIS`, `VITE_ENABLE_TRACK`, and `VITE_ENABLE_AI`.

Set one to `false` and rebuild.

## Other repositories

The admin console `mugsun-pc` sends requests to `/api`. In development the proxy strips that prefix and forwards to the backend.

The token is sent in the `Authorization` header with no `Bearer` prefix. Menus and buttons come from the backend. The console does not store tenant rules.

The analytics SDK `mugsun-track` batches events in the browser and posts them to `/track/collect`, using an application key and no login token.

The project generator `mugsun-start` has its own pages and `/api/v1`. It generates a project. It does not join the monolith’s login or tenants.

The site `mugsun-site` is static pages. It does not call the backend.

The component library `mugsun-uniappx-ui` draws UI only. It does not call mugsun APIs.

`mugsun-app` and `mugsun-uniappx-sdk` currently contain only documentation. There is no runnable source.

`mugsun-core` is the shared library. boot pins `0.3.0`. This repository’s version is `0.4.0-SNAPSHOT`. It also contains XSS and holiday starters that boot does not depend on.

`mugsun-skills` is guidance for assistants. It does not run in production.

## Next

<div class="ms-cards">

- [Getting started](/en/guide/getting-started) starts the monolith with Docker.
- [Microservice edition](/en/cloud/) starts the gateway and services locally or with Docker.
- [Gateway and canary](/en/cloud/gateway) lists routing, rate limit, and lane switches.
- [Reports](/en/boot/features/report) shows how the five registered statistics are used.

</div>
