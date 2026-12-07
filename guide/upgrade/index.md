---
pageClass: ms-first-col-nowrap
---

# 升级指南

本章说明各个仓库怎么升级。内容以各仓的 tag、CHANGELOG、已发布的构件和数据库迁移为准。

## 各仓的版本情况

下表是 2026-11-22 核对的结果。

| 仓库 | 已发布版本 | git tag | 主干版本 |
| --- | --- | --- | --- |
| mugsun-core | 0.1.0（2026-10-12）、0.2.0（2026-11-21）、0.3.0（2026-11-22），均在 Maven Central | `v0.1.0` `v0.2.0` `v0.3.0` | `0.4.0-SNAPSHOT`，未发布 |
| mugsun-track | 0.1.0（2026-08-19）、0.2.0（2026-10-13）、0.3.0（2026-10-22）、0.3.1（2026-11-21），均在 npm | `v0.1.0` `v0.2.0` `v0.3.0` `v0.3.1` | `0.3.1`，已发布 |
| mugsun-boot | 无 | 无 | `0.2.0-SNAPSHOT`，CHANGELOG 中 0.1.0 标为开发中 |
| mugsun-cloud | 无 | 无 | `0.2.0-SNAPSHOT`，CHANGELOG 只有 Unreleased |
| mugsun-pc | 无 | 无 | CHANGELOG 只有 Unreleased |

mugsun-core 的 0.2.0 基于 Spring Boot 3.5，0.3.0 起基于 Spring Boot 4.1。

单体版和微服务版的主干依赖 mugsun-core `0.3.0`，构建时从 Maven Central 下载。

mugsun-track 的 CHANGELOG 里还有 0.1.1。这个版本没有发布到 npm，也没有 tag，可以直接从 0.1.0 升到 0.2.0。

## 各版本的升级说明

- [升级到 Spring Boot 4](./spring-boot-4)：core、单体版和微服务版的主干一起升级，二次开发的工程要跟着改。
- [core 0.1.0 → 0.2.0](./core-0-2-0)：接口加密改为 SM4-GCM，许可证改为 MIT，前后端要一起升级。
- [埋点 SDK 0.1.0 → 0.2.0](./track-web-0-2-0)：npm 上最早的两个版本之间的升级。
- [埋点 SDK 0.2.0 → 0.3.0](/track/privacy#从-0-2-0-升级、保留原来的遮罩)：0.3.0 改了隐私相关的默认值，升级前先看这一节。
- 埋点 SDK 0.3.0 → 0.3.1：功能和 0.3.0 相同，只更新了 README 和 SDK 上报的版本号，可以直接升级。

boot、cloud 和管理后台还没有发布过版本，所以没有按版本的升级说明。已经部署了 boot 主干的项目，更新到新的主干时请看下面两页：

- [后端升级指南](/boot/upgrade)：先讲迁移并成一个基线以后怎么重建库，再讲权限码的调整、V7 和 V11 迁移、旧图形验证码的移除。
- [埋点模块升级](/track/upgrade)：涉及历史 UV 回填、用户时间线索引和旧迁移记录的清理。

## 数据库迁移

core 不带数据库迁移。

cloud 用 boot 的同一份迁移脚本，主库的由 system 服务执行，埋点库的由 track 服务执行。

boot 主库的 Flyway 迁移在 `mugsun-boot-core` 的 `db/migration` 下，openGauss 和达梦各有一套。

每套现在只有一个 SQL 基线 `V1__baseline_0_2.sql`，由原来的 V1 到 V22 按版本号顺序拼成。

埋点库的迁移在 `mugsun-boot-track` 的 `db/track/migration` 下。

埋点库的基线是 `T1__baseline_0_2.sql`，由原来的 T1 到 T5 拼成。

PostgreSQL 上的 V17 和埋点库的 T4 是 Java 迁移，在基线之后单独执行。之后新增的脚本，主库从 V18 起，埋点库从 T5 起。

用合并之前的主干建的库不能原地更新，要重建，见[后端升级指南](/boot/upgrade#baseline)。

## 核对版本

用下面的命令可以自己核对各仓的 tag：

```bash
git ls-remote --tags https://github.com/mugsun/mugsun-core.git
git ls-remote --tags https://github.com/mugsun/mugsun-boot.git
```

core 返回 `v0.1.0`、`v0.2.0` 和 `v0.3.0`，boot 不返回任何 tag。

埋点 SDK 在 npm 上的版本和发布时间可以这样查：

```bash
npm view @mugsun/track-web time --json
```

结果里有 `0.1.0`、`0.2.0`、`0.3.0` 和 `0.3.1` 四个版本。
