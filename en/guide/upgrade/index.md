---
pageClass: ms-first-col-nowrap
---

# Upgrade guide

This chapter summarizes official versions, database baselines and upgrade references across the public mugsun repositories.

## Versions by repository

Baseline versions for the `1.0.0` GA release (2026-12-26).

| Repository | Current version | git tag | Distribution |
| --- | --- | --- | --- |
| mugsun-core | `1.0.0` | `v1.0.0` | Maven Central (`com.mugsun`) |
| mugsun-boot | `1.0.0` | `v1.0.0` | GitHub Releases / Docker Compose |
| mugsun-pc | `1.0.0` | `v1.0.0` | GitHub Releases / Docker |
| mugsun-track | `1.0.0` | `v1.0.0` | npm (`@mugsun/track-web`) |
| mugsun-uniappx-ui | `1.0.0` | `v1.0.0` | GitHub Releases (`uni_modules`) |
| mugsun-docs | `1.0.0` | `v1.0.0` | [docs.mugsun.com](https://docs.mugsun.com/en/) |

Both `mugsun-core` `1.0.0` and `mugsun-boot` `1.0.0` target JDK 21, Spring Boot 4.1 and Jackson 3.

`mugsun-boot` downloads `mugsun-core` `1.0.0` directly from Maven Central during the build, so no local install is needed.

## Topic guides

- [Spring Boot 4 & Jackson 3](./spring-boot-4): renamed artifacts, moved packages and Jackson 3 serialization rules for custom extensions.
- [Backend upgrade guide](/en/boot/upgrade): single-baseline setup, multipart allowlist, self-registration defaults and permission codes.
- [Tracking module upgrade](/en/track/upgrade): tracking baseline setup, historical UV backfill and user timeline indexes.
- [Privacy](/en/track/privacy#turning-on-masking-and-filtering): default masking and filtering options in `@mugsun/track-web` `1.0.0`.

## Database migrations

`mugsun-core` contains no database migrations.

The `mugsun-boot` main database ships a single Flyway baseline under `mugsun-boot-core/src/main/resources/db/` for each of the six dialects:

| Dialect | Baseline script |
| --- | --- |
| PostgreSQL / KingbaseES | `db/migration/V1__baseline.sql` |
| MySQL 8 | `db/migration-mysql/V1__baseline.sql` |
| openGauss | `db/migration-og/V1__baseline.sql` |
| Dameng DM8 | `db/migration-dm/V1__baseline.sql` |
| Oracle | `db/migration-oracle/V1__baseline.sql` |
| SQL Server | `db/migration-sqlserver/V1__baseline.sql` |

The tracking database baseline lives at `mugsun-boot-track/src/main/resources/db/track/migration/T1__baseline.sql`.

Databases created by early pre-release builds cannot be updated in place; rebuild an empty database as described in the [backend upgrade guide](/en/boot/upgrade#baseline).

## Check the versions

Verify repository tags and npm releases with:

```bash
git ls-remote --tags https://github.com/mugsun/mugsun-core.git
git ls-remote --tags https://github.com/mugsun/mugsun-boot.git
npm view @mugsun/track-web version
```

All outputs should match `1.0.0` (tag `v1.0.0`).
