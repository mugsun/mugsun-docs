---
pageClass: ms-first-col-nowrap
---

# 升级指南

本章说明各公开仓库的正式版本、数据库基线以及迁移要点。

## 各仓版本总览

以下为 `1.0.0` 正式发布后的版本基线（2026-12-26）。

| 仓库 | 当前版本 | git tag | 分发渠道 |
| --- | --- | --- | --- |
| mugsun-core | `1.0.0` | `v1.0.0` | Maven Central（`com.mugsun`） |
| mugsun-boot | `1.0.0` | `v1.0.0` | GitHub Releases / Docker Compose |
| mugsun-pc | `1.0.0` | `v1.0.0` | GitHub Releases / Docker |
| mugsun-track | `1.0.0` | `v1.0.0` | npm（`@mugsun/track-web`） |
| mugsun-uniappx-ui | `1.0.0` | `v1.0.0` | GitHub Releases（`uni_modules`） |
| mugsun-docs | `1.0.0` | `v1.0.0` | [docs.mugsun.com](https://docs.mugsun.com/) |

`mugsun-core` 与 `mugsun-boot` `1.0.0` 均基于 JDK 21、Spring Boot 4.1 与 Jackson 3。

`mugsun-boot` 构建时直接从 Maven Central 下载 `mugsun-core` `1.0.0`，无需本地安装。

## 专项升级与技术说明

- [Spring Boot 4 与 Jackson 3](./spring-boot-4)：二次开发工程对接 `1.0.0` 时的构件、包名与序列化变更。
- [后端升级指南](/boot/upgrade)：单基线建库、multipart 白名单、自助注册开关与权限码说明。
- [埋点模块升级](/track/upgrade)：埋点库单基线建库、历史 UV 回填与用户时间线索引说明。
- [隐私与合规](/track/privacy#开启遮罩与过滤)：`@mugsun/track-web` `1.0.0` 的默认遮罩与脱敏配置。

## 数据库迁移

`mugsun-core` 不包含数据库迁移脚本。

`mugsun-boot` 主库单基线位于 `mugsun-boot-core/src/main/resources/db/`，按六套方言分目录：

| 方言 | 脚本路径 |
| --- | --- |
| PostgreSQL / 金仓 | `db/migration/V1__baseline.sql` |
| MySQL 8 | `db/migration-mysql/V1__baseline.sql` |
| openGauss | `db/migration-og/V1__baseline.sql` |
| 达梦 DM8 | `db/migration-dm/V1__baseline.sql` |
| Oracle | `db/migration-oracle/V1__baseline.sql` |
| SQL Server | `db/migration-sqlserver/V1__baseline.sql` |

埋点库单基线位于 `mugsun-boot-track` 的 `db/track/migration/T1__baseline.sql`。

用早期开发版建的库不能原地升级，请按[后端升级指南](/boot/upgrade#baseline)重建空库后再启动迁移。

## 核对版本

可用以下命令核对仓库 tag 与 npm 发布版本：

```bash
git ls-remote --tags https://github.com/mugsun/mugsun-core.git
git ls-remote --tags https://github.com/mugsun/mugsun-boot.git
npm view @mugsun/track-web version
```

返回的版本均应与上表 `1.0.0`（tag `v1.0.0`）一致。
