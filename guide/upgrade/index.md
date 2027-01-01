---
pageClass: ms-first-col-nowrap
title: 升级指南
description: mugsun 2.0.0 各公开仓库版本基线、六方言单基线迁移路径与升级核对方法。
---

# 升级指南

本页汇总 `mugsun 2.0.0` 全栈正式版的仓库版本基线、数据库单基线路径与专项升级入口。

## 各仓版本总览

全栈版本以 `2.0.0` 为基线。组件库与 `mugsun-skills` 各自独立发布，Cloud 跟踪 `main` 分支。

| 仓库 | 当前版本 | git tag | 分发渠道 |
| --- | --- | --- | --- |
| mugsun-core | `2.0.0` | `v2.0.0` | Maven Central（`com.mugsun`） |
| mugsun-boot | `2.0.0` | `v2.0.0` | GitHub Releases / GHCR / Docker Compose |
| mugsun-cloud | `main` | — | GitHub / Docker AppCDS / Helm |
| mugsun-pc | `2.0.0` | `v2.0.0` | GitHub Releases / GHCR / Docker |
| mugsun-track | `1.0.0` | `v1.0.0` | npm（`@mugsun/track-web`） |
| mugsun-uniappx-ui | `1.1.5`（`ms-ui 1.1.5`） | `v1.1.5` | GitHub Releases / DCloud 插件市场 |
| mugsun-app | `2.0.0` | `v2.0.0` | [start.mugsun.com](https://start.mugsun.com)（仓库暂未公开） |
| mugsun-skills | `2.0.0`（20 套 Agent Skills，10 个 MCP 工具） | `v2.0.0` | [GitHub Releases](https://github.com/mugsun/mugsun-skills/releases) / `npx skills` / Claude Code 插件市场（`mugsun-stack` 和 `mugsun-engineering`） |
| mugsun-docs | `2.0.0` | `v2.0.0` | [mugsun.com](https://mugsun.com/) |

`mugsun-core` `2.0.0` 与 `mugsun-boot` 主干均基于 JDK 25、Spring Boot 4.1 与 Jackson 3。

`mugsun-boot` 构建时直接从 Maven Central 拉取 `mugsun-core 2.0.0`，无需本地安装。

`mugsun-start`（`2.0.0`）已上线 [start.mugsun.com](https://start.mugsun.com)，内置 `2.0.0` 上游归档，支持源码检视、本地容器与 CLI。

## 专项升级与技术说明

- [微服务部署与治理](/cloud/deploy)：6 核心 + 4 可选服务、8 物理分库、AppCDS、Cell 单元化与极简 K8s。
- [生产部署与上线](/guide/production)：密钥生成、Nginx WebSocket/SSE、JVM 与库调优及可勾选清单。
- [Spring Boot 4 与 Jackson 3](./spring-boot-4)：二开工程对接 `1.0.0` 时的构件改名、包路径与序列化规则。
- [后端升级指南](/boot/upgrade)：单基线建库、multipart 白名单、自助注册默认关闭与权限码说明。
- [埋点模块升级](/track/upgrade)：埋点库单基线建库、历史 UV 回填与用户时间线索引说明。
- [隐私与合规](/track/privacy#开启遮罩与过滤)：`@mugsun/track-web 1.0.0` 默认开启 `maskAllInputs: true` 等隐私约定。

## 数据库单基线路径

`mugsun-core` 不包含数据库迁移脚本；`mugsun-boot` 主库按六套方言分目录维护 `V1__baseline.sql`：

| 数据库方言 | 主库单基线路径 |
| --- | --- |
| PostgreSQL / 人大金仓 | `db/migration/V1__baseline.sql` |
| MySQL 8 | `db/migration-mysql/V1__baseline.sql` |
| openGauss 6.0 | `db/migration-og/V1__baseline.sql` |
| 达梦 DM8 | `db/migration-dm/V1__baseline.sql` |
| Oracle 19c+ / 23c | `db/migration-oracle/V1__baseline.sql` |
| SQL Server 2022 | `db/migration-sqlserver/V1__baseline.sql` |

埋点库的 `T1__baseline.sql` 位于 `mugsun-boot-track`，支持 PostgreSQL 和 MySQL 8。

Boot `v1.1.0` 为六种主库方言新增 `V18` 性能索引与 `V19` 租户审计链，埋点库新增 `T5` 性能索引。

Boot 的 `main` 分支在此基础上追加主库 `V20`、`V21` 和埋点库 `T6`、`T7`。升级时请使用目标版本随附的脚本。

早期开发版建的库不能原地升级，请按[后端升级指南](/boot/upgrade#baseline)重建空库后再启动迁移。

## 核对版本

可用以下命令直接核对远端仓库 tag 与 npm 发布版本：

```bash
git ls-remote --tags https://github.com/mugsun/mugsun-core.git
git ls-remote --tags https://github.com/mugsun/mugsun-boot.git
git ls-remote --tags https://github.com/mugsun/mugsun-uniappx-ui.git
git ls-remote --tags https://github.com/mugsun/mugsun-skills.git
npm view @mugsun/track-web version
```
