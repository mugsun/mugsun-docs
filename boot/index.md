# 后端概述

[mugsun-boot](https://github.com/mugsun/mugsun-boot) 是 mugsun 的单体后端，直接构建于 Maven Central 的 `mugsun-core` `2.0.0`。

基于 Spring Boot 4.1、JDK 25、Jackson 3 与虚拟线程，最终打包为单个可执行 JAR。

相比只搭个空壳的脚手架，它开箱提供 RBAC、三模式多租户、国密安全、8 类存储与等保三级自检。

GIS、埋点分析与 AI（含 Spring AI `2.0.3` 与鉴权 MCP Server）作为三个可选模块，用不到可直接裁剪出 JAR。

![系统管理里的菜单管理页](/readme/system-menu.png)

Boot 支持 **7 种数据库产品**，维护 **6 套主库 SQL 迁移体系**，适配 **4 个方言族**。[在 Mugsun Start 选型](https://start.mugsun.com)。

## 从哪里开始

<div class="ms-cards">

- [快速开始](/guide/getting-started) 用 Docker Compose 一键启动整套系统，或本地源码调试。
- [第一个接口](/boot/tutorial/first-api) 新增 `GET /hello` 接口并带着令牌跑通调用。
- [代码生成](/boot/codegen/) 从数据表或 AI 建模一键生成前后端代码和菜单 SQL。
- [功能概览](/boot/features/) 浏览工作流、对象存储、审计链与动态限流等 16 项内置功能。

</div>

## 快速启动

需 JDK 25 LTS、Maven 3.9+ 与 Docker，`mugsun-core` `2.0.0` 构建时自动从 Maven Central 拉取。

在运行 Compose 的终端先[设置数据库、Redis 和初始管理员口令](/guide/ai-workflow#boot)。后端也要在同一终端启动。

::: code-group

```bash [源码启动（Gitee 国内推荐）]
git clone https://gitee.com/mugsun/mugsun-boot.git && cd mugsun-boot
export MVNW_REPOURL=https://maven.aliyun.com/repository/public
MUGSUN_PG_IMAGE=registry.cn-beijing.aliyuncs.com/mugsun/postgis-pgvector:16-3.4 docker compose up -d --wait
./mvnw -pl mugsun-boot-server -am package -DskipTests
java -jar mugsun-boot-server/target/mugsun-boot.jar --spring.profiles.active=dev
```

```bash [源码启动（GitHub）]
git clone https://github.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose up -d --wait    # 启动本地 PostgreSQL 与 Redis
./mvnw -pl mugsun-boot-server -am package -DskipTests
java -jar mugsun-boot-server/target/mugsun-boot.jar --spring.profiles.active=dev
```

```bash [Docker 整套（Gitee 国内推荐）]
git clone https://gitee.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose -f docker-compose.full.yml -f docker-compose.cn.yml up -d --build
docker compose -f docker-compose.full.yml run --rm init show
```

```bash [Docker 整套（GitHub · GHCR 预构建）]
git clone https://github.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose -f docker-compose.full.yml up -d
docker compose -f docker-compose.full.yml run --rm init show
```

:::

`docker-compose.full.yml` 默认直接拉取 GHCR 多架构预构建镜像（`2.0.0`），改动源码后可追加 `--build` 重新构建。

访问 `curl http://localhost:8080/ping` 有响应即启动成功；开发态接口文档在 <http://localhost:8080/swagger-ui/index.html>。

构建和启动都要在仓库根目录执行，单模块打包务必带 `-am`；未指定 profile 运行 JAR 时默认按生产守卫拦截。

## 检查分层和迁移 {#guards}

`ArchUnitArchitectureGuardTest` 用 ArchUnit 读取字节码，检查跨层依赖和事务中的远程调用。

`SqlAstMigrationGuardTest` 用 JSqlParser 解析主库与埋点库的 DDL，检查列宽、默认值和逻辑删除唯一索引。

按[全栈指南](/guide/ai-workflow#checks)运行两组测试。解析失败时按报告中的文件和行号定位迁移语句。

## 五个模块与按需裁剪

| 模块 | 定位 | 关闭用环境变量 |
| --- | --- | --- |
| `mugsun-boot-core` | 常驻核心：用户、权限、多租户、安全、工作流、表单、报表、存储、审计等 | 常驻 |
| `mugsun-boot-gis` | 可选 GIS：图层、场景、空间分析、矢量瓦片与底图代理 | `MUGSUN_GIS_ENABLED` |
| `mugsun-boot-track` | 可选埋点：事件采集、漏斗留存、路径、错误单与会话回放 | `MUGSUN_TRACK_ENABLED` |
| `mugsun-boot-ai` | 可选 AI：Spring AI `2.0.3`、模型管理、知识库、应用编排与鉴权 MCP Server | `MUGSUN_AI_ENABLED` |
| `mugsun-boot-server` | 启动入口与打包模块，默认打入全部四个业务模块 | 入口 |

只需要打包核心模块时，通过 Maven Profile 裁剪（其余单模块组合如 `-Pgis-only,'!full'` 见[架构](/guide/architecture#可选模块)）：

```bash
./mvnw -pl mugsun-boot-server -am package -DskipTests -Pbasic,'!full'
```

### 一键重命名包名与裁剪 CLI {#customize-cli}

仓库内置零外部依赖的 Python 3 脚手架 `scripts/customize.py`，用于生成自有坐标和包名的独立工程。

```bash
python3 scripts/customize.py \
  --group-id com.acme.erp --artifact-id acme-erp --name "Acme ERP" \
  --package com.acme.erp --modules ai --db postgresql --output /tmp/acme-erp
```

- `--modules` 支持 `all|none|gis,track,ai`，`--db` 指定方言，支持 `--dry-run` 预览。
- 重写 Maven 坐标与 Java 根包名，同时保留上游 `com.mugsun:mugsun-bom` 依赖。
- 同步更新 `AutoConfiguration.imports`、`@MapperScan`、`Dockerfile` 与 Helm Chart。
- 公开只读演示站一键部署套件（GHCR + Caddy 2 自动 HTTPS + 定时重置）见[只读演示模式](/boot/demo-mode#turnkey-deploy)。

## 内置核心功能

| 模块 | 2.0.0 说明 |
| --- | --- |
| [账号与权限](/boot/permissions) | Sa-Token RBAC、菜单按钮权限、附件隔离与直传白名单 |
| [数据权限](/boot/datascope/) | `@DataScope` 六种行级规则与 `sys_api_scope` 接口数据范围 |
| [多租户](/boot/tenant/) | 支持行级 `tenant_id`、独立 Schema 与独立数据库三种隔离模式 |
| [工作流](/boot/features/workflow) | 基于 Warm-Flow，支持条件、并行、会签与 AI 预审节点 |
| [代码生成](/boot/codegen/) | 导入已有表或 AI 辅助建模，产出后端、管理后台页面与菜单 SQL |
| [开放平台与 MCP](/boot/open-api) | OAuth2（含 PKCE）、API Key，以及带鉴权与审计链的 `/api/mcp` 服务 |
| [对象存储](/boot/features/storage) | 统一适配 8 种存储：`local`、`minio`、`rustfs`、`aliyun`、`tencent`、`huawei`、`qiniu`、`s3` |
| [国密与安全](/boot/crypto-keys) | SM4-GCM 落库与传输、HMAC-SM3 盲索引、Argon2id、TOTP MFA、按租户分链审计 |
| [日志与月分区](/boot/features/log) | 六类日志、按租户分链验签、`scripts/pg-enable-log-partitions.sql` 按月分区与分批清理 |
| 读写分离与冷启 | 基于 `mugsun-starter-datasource` `2.0.0` 的 `@ReadOnly` 主从分流与零报错回切、分层 AppCDS 镜像、AST 边界守卫 |
| [定时任务](/boot/features/job) | 集成 PowerJob，同时支持内置 `@Scheduled` 轻量调度 |

其余功能（动态限流、规则编排、表单、报表、站内信、节假日等）见[功能概览](/boot/features/)。

## AI 集成与 MCP 服务

`mugsun-boot-ai` 已集成 Spring AI `2.0.3` 核心接口与客户端。

具体包括 `MugsunChatModel`、`MugsunEmbeddingModel` 与 `ChatClient.Builder`。

业务代码直接注入 `ChatClient.Builder`，底层仍读租户「大模型配置」并过 SSRF 校验。

同时内置双向鉴权 MCP Server（`POST /api/mcp`，由 `McpServerController` 承载）：

- 强制校验 API Key 或 OAuth2 令牌（需具备 `ai:mcp:invoke` 权限）、租户隔离与 Bucket4j 限流。
- 仅暴露当前租户已启用工具，每次 `tools/call` 均写入防篡改审计链并执行出站校验。

构建期 Maven Enforcer 仍阻断未鉴权的 Spring AI MCP 自动配置与外部厂商直连包，确保出站与鉴权零旁路。

## 七种数据库支持矩阵

PG 和金仓共用脚本，与 openGauss 同属 PG 族。达梦和 Oracle 同族，MySQL 和 SQL Server 各成一族。

`v2.0.0` 主库 SQL 为 `V1 → V18 → V19 → V20 → V21`，埋点库到 `T7`。详见[升级指南](/boot/upgrade)。

下表区分实测与方言支持。

| 分级 | 数据库 | Maven Profile / 启动方式 | 验证状态 |
| --- | --- | --- | --- |
| Tier 1（实测） | PostgreSQL 16（含 PostGIS、pgvector） | 默认内置，Flyway 自动迁移 | 1007 万行、103 页压测通过 |
| Tier 1（实测） | MySQL 8.4（8.0+） | `-Pmysql`，Flyway 自动迁移 | 1007 万行、91 页与常驻 CI 通过 |
| Tier 1（实测） | openGauss 6.0（ARM64 信创） | `gsql` 导入基线；启动前置 `opengauss-jdbc:6.0.0` 并关 Flyway | 1007 万行、91 页通过 |
| Tier 1（实测） | 达梦 DM8（ARM64 信创） | `-Pdameng`，Flyway 自动迁移 | 1007 万行、91 页通过 |
| Tier 1（实测） | 金仓 KingbaseES V9（ARM64 信创） | `-Pkingbase`，共用 PG 基线 | 1007 万行、91 页通过 |
| Tier 2（方言支持） | Oracle 23c（19c+） | `-Poracle`，`migration-oracle/V1__baseline.sql` | 单基线 DDL、方言与静态守卫完备 |
| Tier 2（方言支持） | SQL Server 2022 | `-Psqlserver`，`migration-sqlserver/V1__baseline.sql` | 单基线 DDL、方言与静态守卫完备 |

非 PostgreSQL 数据库下，GIS 自动回退至应用层 JTS 与 GeographicLib 计算，AI 知识库回退至关键词或外置 Milvus。

详细切换步骤、信创环境与压测数据见[信创与多数据库](/guide/xinchuang)、[安全与工程质量](/guide/security)和[性能基准](/guide/benchmark)。

## 目前的限制

- PostGIS 与 pgvector 扩展仅 PostgreSQL 原生提供，埋点分析库推荐使用 PostgreSQL 或 MySQL 8。
- PowerJob 分布式定时任务需要单独部署 PowerJob Server 并开启 `POWERJOB_ENABLED=true`。
- 生产环境强制依赖 Redis；开发态缺 Redis 时由 `RedisDevFallbackEnvironmentPostProcessor` 自动降级并告警。

## 上线之前

<div class="ms-cards">

- [配置参考](/boot/configuration) 按场景查询全部环境变量与生产守卫。
- [密钥与加密](/boot/crypto-keys) 配置 SM4-GCM、盲索引、SM2 密钥与 Argon2id。
- [安全清单](/boot/security-checklist) 逐项执行只读命令自检并核对等保三级报告。
- [升级指南](/boot/upgrade) 单基线迁移与关键安全默认项说明。

</div>
