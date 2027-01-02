# Upgrade guide

Upgrade `mugsun-boot` to `v2.0.0` with JDK 25 for both builds and runtime. Keep existing volumes when upgrading a database that already has the `V1` baseline.

## Upgrade to v2.0.0

1. Back up the primary and tracking databases, test a restore, and compare each migration history with the target release.
2. Follow the primary SQL sequence `V1 → V18 → V19 → V20 → V21`. These scripts cover the baseline, indexes, per-tenant audit chains, GIS digests, and security and AI changes.
3. With Flyway enabled, start the new build and let it apply pending migrations, including Java migrations such as `V17`. For openGauss, [run the pending SQL manually](#baseline-opengauss).
4. If tracking is enabled, check `mugsun_track` separately. The PostgreSQL and MySQL scripts add indexes (`T5`), replay blocks (`T6`) and application-scoped identities (`T7`).
5. Confirm successful migrations through `V21` and, if applicable, `T7`. Test sign-in and a read and write before resuming traffic.

A `v1.1.0` database already at `V19` needs only `V20` and `V21` for the primary SQL schema. Keep released scripts unchanged.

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

Since `1.0.0`, all six primary SQL migration sets use `V1__baseline.sql`. The tracking baseline is `T1__baseline.sql`.

From `1.0.0` onward, released baselines are frozen and all future schema changes ship as higher-numbered incremental migrations.

| Dialect | Baseline path | How to apply |
| --- | --- | --- |
| PostgreSQL 16 / KingbaseES V9 | `db/migration/V1__baseline.sql` | Flyway auto (use `-Pkingbase` for KingbaseES) |
| MySQL 8.4 | `db/migration-mysql/V1__baseline.sql` | `-Pmysql`, Flyway auto |
| openGauss 6.0 | `db/migration-og/V1__baseline.sql` | See [openGauss manual import](#baseline-opengauss) |
| Dameng DM8 | `db/migration-dm/V1__baseline.sql` | `-Pdameng`, Flyway auto |
| Oracle 23c | `db/migration-oracle/V1__baseline.sql` | `-Poracle`, Flyway auto |
| SQL Server 2022 | `db/migration-sqlserver/V1__baseline.sql` | `-Psqlserver`, Flyway auto |

::: details Pre-baseline development databases only · destructive reset
A database created before the baseline merge can fail with `Migration checksum mismatch`. Export and verify the data first. For persistent deployments, migrate into a separate empty database and keep the original for rollback.

**Danger** — `down -v` deletes project volumes, including database data. Run this only in a disposable local Compose project after checking the project and backups. Never run it in production or during a routine upgrade.

```bash
docker compose down -v && docker compose up -d
```

Run `./mvnw clean` from the repository root to remove stale migrations. Start the service to initialize the schema, restore the exported business data and verify row counts.
:::

### openGauss {#baseline-opengauss}

Community Flyway's PostgreSQL driver issues `SET ROLE` which openGauss rejects. This example installs `v2.0.0` in an empty `DBCOMPATIBILITY 'PG'` database. For an existing baseline, run only pending migrations.

Set `DB_USER` to your database user first.

```bash
for f in V1__baseline.sql V18__dba_perf_indexes.sql \
         V19__tenant_audit_chain.sql V20__gis_feature_digest.sql \
         V21__phase4_security_ai_hardening.sql; do
  gsql -d mugsun -U "${DB_USER:?Set DB_USER}" \
    -f "mugsun-boot-core/src/main/resources/db/migration-og/${f}" \
    -1 -v ON_ERROR_STOP=1 || exit 1
done
```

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
