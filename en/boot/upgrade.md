# Upgrade guide

This guide covers incremental migrations for `mugsun-boot` `1.1.0` and retains the `1.0.0` GA changes and instructions for early previews.

## Upgrading from 1.0.0 to 1.1.0

All six primary database dialects add `V18` performance indexes and `V19` per-tenant audit chains. The PostgreSQL and MySQL tracking databases add `T5` performance indexes.

Flyway applies pending migrations on startup. On openGauss, run them manually in version order with `gsql`.

### Additional migrations when deploying main

After `v1.1.0`, the `main` branch adds `V20` for GIS layer digests and `V21` for security and AI fields in the primary database.

The tracking database adds `T6` for replay blocks and `T7` for application-scoped identities. Use the migrations shipped with the target version and leave released scripts unchanged.

## Key 1.0.0 changes at a glance

| Change | Who is affected | Action required |
| --- | --- | --- |
| [Single baseline `V1__baseline.sql`](#baseline) | Deployments created before the baseline merge | Rebuild empty DBs (or export/import) and run `./mvnw clean` |
| SM4-GCM & Argon2id | All deployments | New writes use SM4-GCM; legacy BCrypt upgrades on login; set `MUGSUN_SM4_INDEX_KEY` |
| [Multipart allowlist](#multipart) | Custom upload endpoints or URL token callers | Register paths in `allowed-paths` and pass tokens via `Authorization` header |
| [Self-registration off in prod](#register) | Prod sites allowing public signup | Explicitly set `mugsun.auth.register.enabled=true` and trusted proxies |
| [Permission codes](#perm-codes) | New roles & browser direct upload | Grant `sys:file:upload` to new roles and include `fileSize` on presigned requests |
| [Legacy digit captcha removed](#legacy-digit-captcha-removed) | Legacy captcha setups | Delete old properties and switch to 5-type behavioral captcha |
| [Legacy uniqueness checks](#duplicate-phone-numbers-within-a-tenant) / [V11](#v11) | Importing pre-baseline legacy data | Resolve duplicate phone numbers and reused tenant codes before import |

## Single baseline `V1__baseline.sql` {#baseline}

`1.0.0` uses `V1__baseline.sql` for all six primary database dialects and `T1__baseline.sql` for tracking. Java migrations include `V17` and `T4`. The `1.1.0` release adds `V18`, `V19`, and `T5`.

From `1.0.0` onward, released baselines are frozen and all future schema changes ship as higher-numbered incremental migrations.

| Dialect | Baseline path | How to apply |
| --- | --- | --- |
| PostgreSQL 16 / KingbaseES V9 | `db/migration/V1__baseline.sql` | Flyway auto (use `-Pkingbase` for KingbaseES) |
| MySQL 8.4 | `db/migration-mysql/V1__baseline.sql` | `-Pmysql`, Flyway auto |
| openGauss 6.0 | `db/migration-og/V1__baseline.sql` | See [openGauss manual import](#baseline-opengauss) |
| Dameng DM8 | `db/migration-dm/V1__baseline.sql` | `-Pdameng`, Flyway auto |
| Oracle 23c | `db/migration-oracle/V1__baseline.sql` | `-Poracle`, Flyway auto |
| SQL Server 2022 | `db/migration-sqlserver/V1__baseline.sql` | `-Psqlserver`, Flyway auto |

::: warning Pre-baseline development databases must be rebuilt
Databases created before the baseline merge record legacy incremental versions and will fail Flyway validation (`Migration checksum mismatch`).

Upgrade steps: back up data → recreate empty main and tracking DBs (for local Docker: `docker compose down -v && up -d`) → flush Redis → run `./mvnw clean` to remove stale scripts in `target/` before starting.
:::

### openGauss {#baseline-opengauss}

Community Flyway's PostgreSQL driver issues `SET ROLE` which openGauss rejects. This example installs `v1.1.0` in an empty `DBCOMPATIBILITY 'PG'` database. For an existing baseline, run only pending migrations.

```bash
for f in V1__baseline.sql V18__dba_perf_indexes.sql \
         V19__tenant_audit_chain.sql; do
  gsql -d mugsun -U <user> \
    -f "mugsun-boot-core/src/main/resources/db/migration-og/${f}" \
    -1 -v ON_ERROR_STOP=1
done
```

When deploying `main`, run the following scripts next, in order.

1. `V20__gis_feature_digest.sql` adds GIS layer digests.
2. `V21__phase4_security_ai_hardening.sql` updates security and AI fields.

The bundled PostgreSQL driver fails SCRAM auth on openGauss 6.0. Prepend `opengauss-jdbc:6.0.0` ahead of the default JAR while keeping a `jdbc:postgresql://...` URL:

```bash
java -cp opengauss-jdbc-6.0.0.jar:mugsun-boot.jar \
  org.springframework.boot.loader.launch.JarLauncher --spring.flyway.enabled=false
```

## Cryptography and security defaults

Review four `1.0.0` hardening changes when moving from earlier development builds:

- All encrypted columns write SM4-GCM (`gcm:` prefix) while reads remain transparently compatible with legacy SM4-ECB and plaintext; run `Sm4KeyMigrationTool` to rotate keys ([Rotate keys](/en/boot/crypto-keys#migrate)).
- Configure a dedicated `MUGSUN_SM4_INDEX_KEY` in production for HMAC-SM3 blind indexes (must differ from `MUGSUN_SM4_KEY`).
- Password hashing switches to concurrency-bounded Argon2id (`KdfBoundedPasswordEncoder`); existing BCrypt hashes transparently re-hash on each user's next successful login.
- `ProdHardeningGuard` forbids `springdoc.api-docs.enabled=true` in production (including launching the JAR with no active profile).

## Multipart requests only on allowlisted endpoints {#multipart}

`multipart/form-data` is allowed only on allowlisted paths and requires authentication via `Authorization` header or matching cookie (URL token parameters are rejected with `401`):

- Add custom upload paths to `mugsun.security.multipart.allowed-paths` alongside all 7 default paths, or requests return `415`.
- Empty entries, paths missing a leading `/`, or entries containing `*`, `..`, `;`, `{`, `}` abort startup; set reverse-proxy body limits around 21MB.

See [Multipart allowlist](/en/boot/permissions#anonymous-multipart-requests) for full rules.

## Self-registration is off by default in production {#register}

`mugsun.auth.register.mode` defaults to `OFF` in production (`POST /auth/register` returns `404`), and `OPEN` only under `dev`, `test`, or `local`.

To allow production signups, explicitly set `mugsun.auth.register.enabled=true` and configure `MUGSUN_OPENAPI_TRUSTED_PROXIES`; see [Self-registration](/en/boot/configuration#self-registration).

## Export, import, and upload permission codes {#perm-codes}

The `1.0.0` baseline seeds the following permission codes onto built-in roles; newly created roles must be granted them manually in Role Management:

| Action | Permission code | Notes |
| --- | --- | --- |
| Export / import users | `sys:user:export` / `sys:user:import` | Fine-grained control over bulk user export/import |
| Upload attachments | `sys:file:upload` | Granted to built-in `user` and `admin` roles |
| Form & workflow writes | See [Permissions & attachments](/en/boot/permissions) | Granted to each tenant's `admin` role |

Browser direct uploads must include `fileSize` with a 15-minute presigned TTL; see [Direct upload from the browser](/en/boot/permissions#direct-upload-from-the-browser).

## Legacy digit captcha removed

`GET /auth/captcha` has been removed. Login, registration, and code-sending endpoints require the 5-type behavioral captcha flow (`config` → `challenge` → `verify` → `captchaToken`).

Remove legacy `mugsun.captcha.type` (`MUGSUN_CAPTCHA_TYPE`) and `mugsun.captcha.expire-seconds` from configs; leaving `IMAGE` configured fails startup.

## Duplicate phone numbers within a tenant

`V1__baseline.sql` enforces unique non-empty phone numbers per tenant on `sys_user`. Deduplicate legacy data before importing it into a fresh `1.0.0` database.

::: details Duplicate phone lookup SQL (openGauss / Dameng)
::: code-group

```sql [openGauss / PostgreSQL]
SELECT tenant_id, max('****' || right(phone, 4)) AS phone_tail, count(*) AS users,
       string_agg(id::text || ':' || username, ', ') AS id_username
FROM sys_user
WHERE is_deleted = 0 AND phone IS NOT NULL AND phone <> ''
GROUP BY tenant_id, phone
HAVING count(*) > 1;
```

```sql [Dameng]
SELECT tenant_id, MAX('****' || RIGHT(phone, 4)) AS phone_tail, COUNT(*) AS users,
       LISTAGG(id || ':' || username, ', ') WITHIN GROUP (ORDER BY id) AS id_username
FROM sys_user
WHERE is_deleted = 0 AND phone IS NOT NULL AND phone <> ''
GROUP BY tenant_id, phone
HAVING COUNT(*) > 1;
```

:::
:::

## Tenant code uniqueness check {#v11}

`V1__baseline.sql` forbids reusing any `sys_tenant.tenant_code` across both active and logically deleted rows. Check legacy exports before importing.

::: details Reused tenant code lookup SQL
::: code-group

```sql [PostgreSQL / KingbaseES / openGauss]
SELECT tenant_code, count(*) AS tenants,
       string_agg(id::text || ':' || is_deleted, ', ') AS id_deleted
FROM sys_tenant
GROUP BY tenant_code
HAVING count(*) > 1;
```

```sql [Dameng]
SELECT tenant_code, COUNT(*) AS tenants,
       LISTAGG(id || ':' || is_deleted, ', ')
         WITHIN GROUP (ORDER BY id) AS id_deleted
FROM sys_tenant
GROUP BY tenant_code
HAVING COUNT(*) > 1;
```

:::

Keep the active tenant and assign each deleted duplicate row an unused 6-digit code before importing.
:::

## Dameng: remove the failed record

Because Dameng auto-commits DDL, an interrupted incremental migration leaves a failed row in `flyway_schema_history`. Back up the table first, then clean it via SQL or CLI:

::: code-group

```sql [SQL cleanup]
CREATE TABLE flyway_schema_history_bak AS SELECT * FROM flyway_schema_history;
DELETE FROM flyway_schema_history WHERE "version" = '<failed-version>' AND "success" = 0;
```

```sh [Flyway CLI]
flyway -url="jdbc:dm://<host>:5236?schema=<schema>" -user=<user> -password=<password> repair
```

:::

::: details 3-minute post-upgrade verification checklist
1. Check readiness: `curl -s http://localhost:8080/actuator/health/readiness` returns `UP`.
2. Check crypto logs: confirm the SM4 startup self-check succeeded with zero SM4 decryption errors.
3. Verify compliance: call `GET /system/security/compliance-report` as platform superadmin and confirm all 6 controls report `PASS`.
4. Verify baseline state: confirm `V1` succeeded in `flyway_schema_history` (or `sys_changelog` shows `1.0.0` on openGauss).
:::

## Next steps

<div class="ms-cards">

- [Production Deployment & Go-Live](/en/guide/production) Topology, secret injection, probes, and rollback procedures.
- [Versions](/en/guide/upgrade/) Full `1.0.0` release matrix and compatibility notes.
- [Spring Boot 4 & Jackson 3](/en/guide/upgrade/spring-boot-4) Serialization migration checklist.
- [Security checklist](/en/boot/security-checklist) Run read-only verification before launch.

</div>
