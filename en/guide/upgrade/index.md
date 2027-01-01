---
pageClass: ms-first-col-nowrap
title: Upgrade guide
description: Official 2.0.0 repository versions, six-dialect single-baseline SQL paths, and upgrade verification commands.
---

# Upgrade guide

This chapter summarizes official `mugsun 2.0.0` versions, database single-baseline paths, and dedicated upgrade references.

## Versions by repository

The stack uses `2.0.0` as its baseline. The UI library and `mugsun-skills` each have their own release cycle, and Cloud tracks the `main` branch.

| Repository | Current version | git tag | Distribution |
| --- | --- | --- | --- |
| mugsun-core | `2.0.0` | `v2.0.0` | Maven Central (`com.mugsun`) |
| mugsun-boot | `2.0.0` | `v2.0.0` | GitHub Releases / GHCR / Docker Compose |
| mugsun-cloud | `main` | — | GitHub / Docker AppCDS / Helm |
| mugsun-pc | `2.0.0` | `v2.0.0` | GitHub Releases / GHCR / Docker |
| mugsun-track | `1.0.0` | `v1.0.0` | npm (`@mugsun/track-web`) |
| mugsun-uniappx-ui | `1.1.5` (`ms-ui 1.1.5`) | `v1.1.5` | GitHub Releases / DCloud Plugin Market |
| mugsun-app | `2.0.0` | `v2.0.0` | [start.mugsun.com](https://start.mugsun.com) (repo private) |
| mugsun-skills | `2.0.0` (20 Agent Skills, 10 MCP tools) | `v2.0.0` | [GitHub Releases](https://github.com/mugsun/mugsun-skills/releases) / `npx skills` / Claude Code plugin marketplace (`mugsun-stack` and `mugsun-engineering`) |
| mugsun-docs | `2.0.0` | `v2.0.0` | [mugsun.com](https://mugsun.com/en/) |

Both `mugsun-core 2.0.0` and `mugsun-boot` (`main`) target JDK 25, Spring Boot 4.1, and Jackson 3.

`mugsun-boot` downloads `mugsun-core 2.0.0` directly from Maven Central during build, so no local install is needed.

`mugsun-start` (`2.0.0`) is live at [start.mugsun.com](https://start.mugsun.com) with `2.0.0` upstream archives, a Swiss spec sheet, full-canvas inspector, local containers, and CLI.

## Topic guides

- [Microservices Deployment](/en/cloud/deploy): 6 core + 4 optional services, 8 DBs, AppCDS, Cell routing, and minimal K8s.
- [Production & go-live](/en/guide/production): key generation, Nginx WebSocket/SSE rules, JVM/DB tuning, and pre-launch checklist.
- [Spring Boot 4 & Jackson 3](./spring-boot-4): renamed artifacts, moved packages, and Jackson 3 serialization rules for custom extensions.
- [Backend upgrade guide](/en/boot/upgrade): single-baseline setup, multipart allowlist, self-registration defaults, and permission codes.
- [Tracking module upgrade](/en/track/upgrade): tracking baseline setup, historical UV backfill, and user timeline indexes.
- [Privacy](/en/track/privacy#turning-on-masking-and-filtering): `maskAllInputs: true` default and masking rules in `@mugsun/track-web 1.0.0`.

## Single-baseline database migrations

`mugsun-core` contains no SQL migrations. `mugsun-boot` ships single-baseline `V1__baseline.sql` files across six dialect directories:

| Dialect | Baseline script |
| --- | --- |
| PostgreSQL / KingbaseES | `db/migration/V1__baseline.sql` |
| MySQL 8 | `db/migration-mysql/V1__baseline.sql` |
| openGauss 6.0 | `db/migration-og/V1__baseline.sql` |
| Dameng DM8 | `db/migration-dm/V1__baseline.sql` |
| Oracle 19c+ / 23c | `db/migration-oracle/V1__baseline.sql` |
| SQL Server 2022 | `db/migration-sqlserver/V1__baseline.sql` |

The `mugsun-boot-track` module ships `T1__baseline.sql` for PostgreSQL and MySQL 8.

Boot `v1.1.0` adds `V18` performance indexes and `V19` per-tenant audit chains for all six primary database dialects, plus `T5` performance indexes for the tracking database.

Boot's `main` branch adds `V20` and `V21` for the primary database and `T6` and `T7` for the tracking database. Use the scripts shipped with your target version.

Databases created by early pre-release snapshots cannot be migrated in place; recreate an empty DB per [Backend upgrade guide](/en/boot/upgrade#baseline).

## Check versions

Verify repository tags and npm releases with:

```bash
git ls-remote --tags https://github.com/mugsun/mugsun-core.git
git ls-remote --tags https://github.com/mugsun/mugsun-boot.git
git ls-remote --tags https://github.com/mugsun/mugsun-uniappx-ui.git
git ls-remote --tags https://github.com/mugsun/mugsun-skills.git
npm view @mugsun/track-web version
```
