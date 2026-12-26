---
title: Xinchuang & Multi-Database
description: ARM64 openEuler validation, 7-database support tiers, Maven profile switching, and honest feature fallbacks in mugsun 1.0.0.
---

# Xinchuang & Multi-Database

Porting a system to domestic databases late in delivery routinely hits walls — cross-DB reserved words, Oracle empty-string `NULL` semantics, Flyway `SET ROLE` errors, or missing indexes at scale.

mugsun 1.0.0 solves those traps up front across seven SQL dialects in frozen single-baseline `V1__baseline.sql` files, backed by live 10M-row runs on a dedicated ARM64 node.

<XinchuangMatrixDiagram />

We strictly separate databases verified in live 10M-row benchmarks (Tier 1) from dialect-supported databases with complete single-baseline DDL (Tier 2).

## Verified Xinchuang Stack Baseline

| Layer | Verified Component | Notes |
| --- | --- | --- |
| Architecture & OS | `aarch64` / openEuler 24.03 LTS-SP4 | Deployed and tested on dedicated ARM64 node |
| Java runtime | BiSheng JDK 21 (OpenJDK 21 compatible) | Virtual threads + ZGC/G1GC verified |
| Cryptography | SM2, SM3, SM4-GCM, HMAC-SM3 Blind Index | Full GM/T stack with MLPS 2.0 Level 3 self-check |
| Domestic DBs | openGauss 6.0, Dameng DM8, KingbaseES V9 | 91/91 routes passed at 10M rows with 0% error |
| Air-gapped hosting | Local Docker / private intranet | Zero SaaS dependency; analytics and AI self-hosted |

## 7-Database Support Matrix

All primary schema migrations ship as single-baseline `V1__baseline.sql` files guarded against cross-DB reserved words and missing composite indexes.

### Tier 1: Live-Verified & 10M-Row Benchmarked (5 Databases)

All `V1__baseline.sql` files live under `mugsun-boot-core/src/main/resources/db/` in the subdirectories below:

| Database | Version | Profile / Driver | Baseline Dir & Mode | Tables & Routes |
| --- | --- | --- | --- | --- |
| PostgreSQL | `16.16` | Default | `migration/` (Flyway auto) | 112 tables · 103 routes |
| MySQL 8 | `8.4.13` | `-Pmysql` | `migration-mysql/` (Flyway auto) | 108 tables · 91 routes + CI |
| openGauss | `6.0.0` | Default + `opengauss-jdbc` | `migration-og/` (`gsql` manual) | 107 tables · 91 routes |
| Dameng DM8 | `DM V8` | `-Pdameng` | `migration-dm/` (Flyway auto) | 108 tables · 91 routes |
| KingbaseES | `V9` PG | `-Pkingbase` | `migration/` (`FlywayPgCompatConfig`) | 107 tables · 91 routes |

### Tier 2: Complete Single-Baseline DDL, Driver Profile & Dialect Support (2 Databases)

These two databases ship complete `V1__baseline.sql` scripts, Maven profiles, runtime `SqlDialect` handling, and static guards, and are not yet part of the 10M-row live benchmark:

| Database | Target | Profile | Baseline Dir & Specifics | Tables |
| --- | --- | --- | --- | --- |
| Oracle | 19c+ / 23c | `-Poracle` | `migration-oracle/` (functional unique indexes, empty-as-NULL safe) | 109 |
| SQL Server | 2022 | `-Psqlserver` | `migration-sqlserver/` (filtered unique indexes, `NVARCHAR`, `GO`) | 109 |

## Packaging and Switching Steps

Switching database engines requires zero changes to business code — package with the target profile and initialize the matching baseline:

<div class="ms-steps">

### Build with the target database profile

PostgreSQL uses the default package, openGauss 6.0 pairs the default JAR with `opengauss-jdbc:6.0.0` on the classpath, and other databases add their Maven profile:

::: code-group

```bash [MySQL 8]
./mvnw -pl mugsun-boot-server -am package -DskipTests -Pmysql
```

```bash [Dameng DM8]
./mvnw -pl mugsun-boot-server -am package -DskipTests -Pdameng
```

```bash [KingbaseES V9]
./mvnw -pl mugsun-boot-server -am package -DskipTests -Pkingbase
```

```bash [Oracle / SQL Server]
./mvnw -pl mugsun-boot-server -am package -DskipTests -Poracle
# or -Psqlserver
```

:::

### Initialize the baseline schema

PostgreSQL, MySQL, DM8, KingbaseES, Oracle, and SQL Server execute `V1__baseline.sql` automatically via Flyway at startup.

For openGauss, community Flyway sends `SET ROLE` without a password, which openGauss rejects. Load the baseline via `gsql` on a `DBCOMPATIBILITY 'PG'` database:

```bash
gsql -d mugsun -U <username> \
  -f mugsun-boot-core/src/main/resources/db/migration-og/V1__baseline.sql \
  -1 -v ON_ERROR_STOP=1
```

Because the bundled PostgreSQL driver fails openGauss 6.0 default auth with `Invalid SCRAM client initialization`, prepend `org.opengauss:opengauss-jdbc:6.0.0` on startup:

```bash
# Keep jdbc:postgresql://... as the JDBC URL and disable Flyway auto-migration
java -cp opengauss-jdbc-6.0.0.jar:mugsun-boot.jar \
  org.springframework.boot.loader.launch.JarLauncher \
  --spring.flyway.enabled=false
```

### Apply the matching production tuning template

Apply the strict-ACID parameter baseline for your database from `mugsun-boot/deploy/db-tuning/` and restart.

</div>

## Feature Boundaries and Automatic Fallbacks

Because spatial and vector extensions vary by engine, non-PostgreSQL deployments fall back predictably without surprising runtime failures:

| Module | PostgreSQL 16 | MySQL 8 / Domestic DBs / Oracle / SQL Server |
| --- | --- | --- |
| Core platform & RBAC | Full support | Full support (zero feature reduction) |
| GIS spatial ops | Native PostGIS spatial indexes & vector tiles | Automatic fallback to app-layer JTS & GeographicLib |
| AI knowledge base | Built-in pgvector hybrid retrieval | Keyword search fallback or external Milvus vector store |
| Analytics `mugsun_track` | Full support (monthly partitioned tables) | MySQL 8 ships `T1__baseline.sql`; PG recommended otherwise |

::: details Cross-database engineering guardrails for custom migrations
- Never use cross-DB reserved words as table or column names (such as `user`, `order`, `level`, `comment`, `key`, `value`).
- Oracle treats empty string `''` as `NULL`; write unique constraints and checks to handle `NULL` consistently.
- Size SM4-GCM encrypted columns generously for prefix, IV, and tag overhead to avoid truncation on DM8 and Oracle.
:::

## Next steps

<div class="ms-cards">

- [Performance benchmarks](/en/guide/benchmark) Inspect L1/L2/L3 metrics across five databases and Node B disclosures.
- [Security & quality](/en/guide/security) Review GM/T crypto, audit hash chains, and MLPS 2.0 Level 3 self-checks.
- [Configuration](/en/boot/configuration) Check JDBC environment variables and production startup guards.
- [Error reference](/en/guide/errors) Troubleshoot openGauss, Flyway checksums, and GM/T startup errors.

</div>
