---
title: 项目生成器
description: mugsun-start 2.0.0 四形态工程生成器指南：start.mugsun.com 瑞士规格单、全画幅源码检视器、七库方言、可选本地容器与 CLI。
---

# 项目生成器

[mugsun-start](https://github.com/mugsun/mugsun-start) 是 mugsun 官方项目生成器（元数据 `v2.0.0`），入口为 [start.mugsun.com](https://start.mugsun.com)。

页面采用瑞士规格单版式，一屏完成形态、数据库、模块与本地容器配置，并随时检视源码与步骤。

生成服务基于 JDK 25、Spring Boot 4 与 Jackson 3，无状态且零数据库依赖，支持线上直连或内网自托管。

![mugsun-start 中文规格单：工程形态、项目坐标、数据库、模块与本地容器及底部操作坞](/readme/start-wizard.png)

## 在线使用与命令行

直接打开 [start.mugsun.com](https://start.mugsun.com) 即可在线生成四种工程形态，也可用 `curl` 或 CLI 直连线上服务。

::: code-group

```bash [cURL 直连线上]
# 下载独立业务服务（按需勾选 Starter）
curl -fSL -o demo-service.zip \
  'https://start.mugsun.com/starter.zip?type=starter-service&artifactId=demo-service&starters=web,i18n,trace,doc'

# 下载全栈平台（PG 16 + AI + RustFS 对象存储 + PowerJob）
curl -fSL -o acme-erp.zip \
  'https://start.mugsun.com/starter.zip?type=fullstack&groupId=com.acme&artifactId=acme-erp&database=postgresql&modules=ai&infraServices=minio,powerjob'

# 解压后生成随机口令并启动本地依赖容器
unzip acme-erp.zip && cd acme-erp && ./scripts/init-env.sh && docker compose up -d

# 检查线上服务与上游归档状态
curl -fsS https://start.mugsun.com/healthz
```

```bash [本地源码启动（Gitee 国内推荐）]
git clone https://gitee.com/mugsun/mugsun-start.git

# 1. 启动后端生成服务（配置 Maven Wrapper 国内源）
export MVNW_REPOURL=https://maven.aliyun.com/repository/public
cd mugsun-start/server && ./mvnw spring-boot:run

# 2. 另开终端启动 Web 向导（配置 npmmirror）
cd mugsun-start/web
pnpm config set registry https://registry.npmmirror.com
pnpm install
echo 'VITE_API_BASE=http://localhost:8090' > .env.local
pnpm dev
```

```bash [本地源码启动（GitHub）]
git clone https://github.com/mugsun/mugsun-start.git

# 1. 启动后端生成服务（JDK 25，默认 :8090）
cd mugsun-start/server && ./mvnw spring-boot:run

# 2. 另开终端启动 Web 向导（Node.js 22 + pnpm 11，默认 :3093）
cd mugsun-start/web && pnpm install
echo 'VITE_API_BASE=http://localhost:8090' > .env.local
pnpm dev
```

:::

## 四个工程形态

工程形态、版本号、裁剪规则与本地容器清单统一声明在 `catalog/catalog.json`，三端共用同一真源。

| 形态 ID | 名称 | 说明 | 上游源码依赖 |
| --- | --- | --- | --- |
| `fullstack` | 全栈平台（默认） | 裁剪并参数化 `mugsun-boot` 与 `mugsun-pc`，可选附带 `mugsun-app` 与业务模块 | `boot`、`pc`（可选 `app`） |
| `backend` | 单体后端 | 基于 `mugsun-boot` 按需裁剪模块与方言，可选附带 `mugsun-app` 与业务模块 | `boot`（可选 `app`） |
| `starter-service` | 独立业务服务 | 生成的 Spring Boot `4.1.4` 项目导入 `com.mugsun:mugsun-bom:2.0.0`，可选 17 个 Starter | 无（可离线生成） |
| `mobile-app` | 跨端移动应用 | 基于 `mugsun-app`（uni-app x 蒸汽模式）预初始化五端工程，对齐 `init-app.mjs` 参数 | `app` |

目录声明的源码归档版本为 `boot 2.0.0`、`pc 2.0.0`、`app 2.0.0`。

`cloud`（[mugsun-cloud](/cloud/) 6 核心 + 4 可选微服务）在 `catalog.json` 预留为 `planned`，请求返回 `400`。

### 独立业务服务的 Starter

用 `--starters` 传入逗号分隔的 ID。例如，`--starters web,mybatis,datasource` 可加入读写分离支持。

| ID | Maven artifactId | 用途 |
| --- | --- | --- |
| `web` | `mugsun-starter-web` | Web 请求与异常处理 |
| `i18n` | `mugsun-starter-i18n` | 多语言消息 |
| `xss` | `mugsun-starter-xss` | 请求内容过滤 |
| `excel` | `mugsun-starter-excel` | Excel 流式读写 |
| `holidays` | `mugsun-starter-holidays` | 中国节假日与工作日历 |
| `mybatis` | `mugsun-starter-mybatis` | MyBatis-Flex 持久化 |
| `datasource` | `mugsun-starter-datasource` | 数据库读写分离 |
| `cache` | `mugsun-starter-cache` | 多级缓存 |
| `lock` | `mugsun-starter-lock` | 分布式锁 |
| `mq` | `mugsun-starter-mq` | 本地消息与 Redis Stream |
| `tx` | `mugsun-starter-tx` | Outbox 与 Seata 事务 |
| `trace` | `mugsun-starter-trace` | 链路追踪 |
| `observability` | `mugsun-starter-observability` | 指标与 Actuator 访问控制 |
| `doc` | `mugsun-starter-doc` | OpenAPI 文档 |
| `http` | `mugsun-starter-http` | 声明式 HTTP 客户端 |
| `cloud` | `mugsun-starter-cloud` | 服务发现与负载均衡 |
| `test` | `mugsun-starter-test` | 集成测试（仅测试范围） |

## 核心能力

### 可选模块物理裁剪

`fullstack` 与 `backend` 默认自带 6 项核心平台能力，覆盖权限多租户、国密审计、工作流与低代码。

`gis`、`track` 与 `ai` 三个业务模块支持任意组合勾选，不再受限于原有的单一 Maven Profile。

- 后端物理移除未选模块目录、关联单测与 Surefire 项，重写根 `pom.xml` 与服务模块依赖。
- 管理后台物理移除未选 `modules/*` 目录，剔除对应 npm 依赖并更新 `VITE_ENABLE_*` 开关。

### 独立 `<artifactId>-biz` 业务模块

选择 `fullstack` 或 `backend` 时，保留框架包名 `com.mugsun.boot` 与建表基线不变。

同时新增独立 `<artifactId>-biz` 模块，按自定义 `groupId` 与 `bizPackage` 生成业务代码。

该模块通过 `AutoConfiguration.imports` 自动扫描，自带 `/biz/info` 示例与单测。

### 七大数据库方言与冲突提示

生成器内置 7 套数据库方言，自动写入驱动坐标、`mugsun-dialect.yml`、JDBC 模板与 Compose 配置。

| 方言 ID | 数据库 | 默认端口 | 迁移方式 | 埋点主库 |
| --- | --- | ---: | --- | --- |
| `postgresql` | PostgreSQL 16（默认） | `5432` | Flyway 自动迁移（`db/migration`） | 支持 |
| `mysql` | MySQL 8.4（8.0+） | `3306` | Flyway 自动迁移（`db/migration-mysql`） | 支持 |
| `dameng` | 达梦 DM8 | `5236` | Flyway 自动迁移（`db/migration-dm`） | 需独立库 |
| `opengauss` | openGauss 6 | `5432` | 生成 `scripts/init-db.sh`，`gsql` 导入 `db/migration-og` | 需独立库 |
| `kingbase` | 人大金仓 KingbaseES 9 | `54321` | 生成 `scripts/init-db.sh`，`ksql` 导入 `db/migration` | 需独立库 |
| `oracle` | Oracle 23c（19c+） | `1521` | Flyway 自动迁移（`db/migration-oracle`） | 需独立库 |
| `sqlserver` | SQL Server 2022 | `1433` | Flyway 自动迁移（`db/migration-sqlserver`） | 需独立库 |

存在兼容边界的组合不阻断下载，预览与生成文档会给出提醒并写入安全默认配置：

- 选 `track` 且主库非 PG/MySQL 时，返回 `TRACK_UNSUPPORTED_DATABASE` 并关闭埋点。
- 选 openGauss 或金仓时，返回 `FLYWAY_MANUAL_INIT_REQUIRED` 并生成 `init-db.sh`。
- 非 PG 启用 `gis` 或 `ai` 时，返回 `DIALECT_EXTENSION_FALLBACK`，提示空间与向量回落。
- 选择 `mybatis`、`cache` 或 `cloud` 时，生成器会添加相应的测试配置。

### 可选本地容器与零弱口令初始化

默认编排仅拉起所选数据库与 Redis；可通过 `infraServices`（CLI 参数 `--infra`）按需追加 5 项本地容器：

| ID | 服务 | 镜像与本地端口 | 适用形态 |
| --- | --- | --- | --- |
| `minio` | 对象存储（RustFS · S3 / MinIO 兼容） | `rustfs/rustfs:1.1.0`（`:9000` / `:9001`） | `fullstack`、`backend` |
| `powerjob` | 分布式定时任务（PowerJob 5.1） | `powerjob/powerjob-server:5.1.0`（`:7700`） | `fullstack`、`backend` |
| `observability` | 全栈可观测套件（Grafana 五件套） | Prometheus、Tempo、Loki、Alloy、Grafana（`:3000`） | `fullstack`、`backend` |
| `mailpit` | 本地邮件调试（Mailpit） | `axllent/mailpit:v1.24`（`:8025` / `:1025`） | `fullstack`、`backend` |
| `nacos` | 注册与配置中心（Nacos 3） | `nacos/nacos-server:v3.0.3`（`:8848`） | 选了 `cloud` 的 `starter-service` |

所有容器端口仅绑定 `127.0.0.1`，开启附加容器要求 `deliveryOptions.dockerCompose` 为 `true`：

- `scripts/init-env.sh` 幂等生成随机强口令写入 `.env`，预建 `logs` 目录并同步 `REDIS_PASSWORD`。
- 本地容器联调配置隔离在 `mugsun-dialect.yml` 的 `!test & !prod` 段，不影响测试与生产环境。
- 勾选 `minio`、`powerjob` 或 `observability` 时，实时返回提醒并在「本地服务入口」列出地址。

### 移动端联动（`mugsun-app`）

既可独立生成 `mobile-app`，也可通过 `includeApp` 在 `mobile/` 目录同步生成移动端。

参数与 `mugsun-app` 的 `init-app.mjs` 一致，含应用名、`appSlug`、适配器与商店合规项。

鸿蒙 `harmonyBundleName` 强制校验三段反向域名并拒绝 `com.example.*`，提前拦截提审问题。

### 全画幅检视器与浏览器秒拼下载

点击底部「检视源码与步骤」打开全画幅检视器，切换「源码与目录」「启动步骤」与「CLI 与分享」。

- 「源码与目录」支持语法高亮、改动行金线标示与 `256 KiB` 截断预览，并经 `previewFileCache` 预热。
- 浏览器通过 Cache API 缓存上游静态分片，在 Web Worker 内免重压秒拼增量补丁后直接保存。
- 浏览器不支持 Worker 或缓存异常时，自动经 `/api/v1/generate/prepare` 回退到原生下载流。
- `/starter.zip` 按路径排序并固定时间戳，保留 `mvnw` 与 `*.sh` 的 `0755` 权限，交付项可逐项开关。
- 在 `*.mugsun.com` 启用 64px 统一导航及 `.mugsun.com` 主题与语言 Cookie 预绘制同步。
- 支持默认关闭、环境变量驱动的 51.LA V6 与 Clarity 统计，表单输入自动 `data-clarity-mask`。

## 本地运行与联调

当前公开仓库仅包含 `server/` 与 `web/` 两个目录，可直接在本地启动后端与向导页面联调。

::: code-group

```bash [Gitee（国内推荐）]
git clone https://gitee.com/mugsun/mugsun-start.git

# 1. 启动生成服务（JDK 25，默认 :8090）
export MVNW_REPOURL=https://maven.aliyun.com/repository/public
cd mugsun-start/server && ./mvnw spring-boot:run

# 2. 启动 Web 前端（Node.js 22 + pnpm 11，默认 :3093）
cd ../web && pnpm config set registry https://registry.npmmirror.com
pnpm install
echo 'VITE_API_BASE=http://localhost:8090' > .env.local
pnpm dev
```

```bash [GitHub]
git clone https://github.com/mugsun/mugsun-start.git

# 1. 启动生成服务（JDK 25，默认 :8090）
cd mugsun-start/server && ./mvnw spring-boot:run

# 2. 启动 Web 前端（Node.js 22 + pnpm 11，默认 :3093）
cd ../web && pnpm install
echo 'VITE_API_BASE=http://localhost:8090' > .env.local
pnpm dev
```

:::

单容器默认绑定 `127.0.0.1:8090`，以非 root 只读运行（`512m` 内存上限），内置安全头与静态缓存控制。

前置 Nginx 或 Caddy 反代时须覆盖写入 `X-Mugsun-Client-IP`，并按需设置 `MUGSUN_START_PUBLIC_URL`。

未挂载归档时 `/healthz` 返回 `DEGRADED`（`200`），`starter-service` 仍可离线生成。

::: details 源码模式、频控参数与 Web 构建变量
`server/` 用 `MUGSUN_START_SOURCES_MODE` 切换模板源（支持本地、归档与远端）：

- `local-dir`（默认）：经 `MUGSUN_START_SOURCE_BOOT`、`*_PC`、`*_APP` 指向本地仓。
- `archive-dir`：只读挂载 `prepare-archives.sh` 生成的 `.tar.gz` 与 `.sha256` 校验文件。
- `remote-url`：通过 `MUGSUN_START_SOURCE_*_URL` 与可选 `*_SHA256` 拉取远端归档。

`IpRateLimitFilter` 默认按单 IP 每 60 秒限流（生成 `20`、预览 `60`、单文件 `240`），信任回环与私网代理。

可通过 `MUGSUN_START_RATE_LIMIT_*` 调整限额与代理网段；`SecurityHeadersFilter` 统一附带安全头。

`web/` 运行 `pnpm dev` 未设 `VITE_API_BASE` 时自动使用内置模拟数据。

执行 `pnpm build` 时须显式设置 `VITE_API_BASE`（同源设 `/`）或 `VITE_USE_MOCK=1`。
:::

## HTTP API 与 CLI 参数

### 接口清单

| 接口 | 说明 |
| --- | --- |
| `GET /api/v1/metadata` | 返回 `catalog.json`（`v2.0.0`）全量元数据与 `sourcesReady`，支持 `ETag` 与 `304` |
| `POST /api/v1/preview` | 返回目录树、统计摘要、`keyFiles`、提醒、启动步骤与 CLI / `curl` 命令（并预热文件缓存） |
| `POST /api/v1/preview/file` | 预览单个文本文件（上限 `256 KiB`，拒绝二进制与路径穿越，独立 `240`/分限流桶） |
| `POST /api/v1/generate/prepare` | 校验参数并预热 ZIP，返回规范化 `GET /starter.zip?rev=...` 地址与精确字节数 |
| `POST /api/v1/generate/overlay` | 返回浏览器 Web Worker 本地秒拼所需的增量补丁与保留条目白名单 |
| `GET /api/v1/bundles/{repo}/{rev}.zip` | 不可变上游静态分片（`Cache-Control: public, max-age=31536000, immutable`） |
| `GET /starter.zip`、`POST /starter.zip` | 流式下载确定性 ZIP（支持 Query、JSON 与表单；超限返回 `429` 与 `Retry-After`） |
| `GET /healthz` | 返回服务健康状态（`UP` / `DEGRADED` / `DOWN`）、目录版本与上游归档状态 |

所有响应附带 26 位 ULID `X-Request-Id` 与安全头，动态接口附带 `X-RateLimit-*`，双语错误不泄露堆栈。

### 常用 CLI 参数

以下参数适用于线上版与后续 CLI，当前开源仓仅含 `server/` 与 `web/`。

CLI 默认直连 `https://start.mugsun.com`，可用 `--endpoint`（别名 `--server`）或 `MUGSUN_START_ENDPOINT` 覆盖：

| 参数 | 简写 | 说明 |
| --- | --- | --- |
| `--type <id>` | `-t` | 工程形态：`fullstack`、`backend`、`starter-service`、`mobile-app` |
| `--group-id` / `--artifact-id` | `-g` / `-a` | Maven 坐标与项目目录标识 |
| `--package-name` / `--biz-package` | `-p` / — | 基础包名（`starter-service`）与业务扩展包名（`fullstack` / `backend`） |
| `--database <db>` | `-d` | 7 大数据库方言 ID，默认 `postgresql` |
| `--modules` / `--starters` | `-m` / `-s` | 逗号分隔的可选平台模块或 `mugsun-core` Starter，支持重复传入 |
| `--infra <list>` | — | 逗号分隔的可选本地容器（`minio`、`powerjob`、`observability`、`mailpit`、`nacos`） |
| `--include-app` / `--app-*` | — | 附带 `mugsun-app` 移动端并配置应用名、slug、适配器与商店合规项 |
| `--no-docker-compose` / `--no-dockerfile` / `--no-github-ci` | — | 按需关闭交付与 CI 附加文件 |
| `--endpoint <url>` | — | 生成服务地址（兼容 `--server` 与 `MUGSUN_START_ENDPOINT` / `MUGSUN_START_URL`） |
| `--dry-run` / `--yes` / `--force` | — / `-y` / `-f` | 仅预览目录树与警告、跳过交互提问、允许解压到非空目录 |

完整接口说明与本地运行约定见 [mugsun-start README](https://github.com/mugsun/mugsun-start)。

## 当前状态与限制

- 访问 `GET /api/v1/metadata`，查看 `sourcesReady`，确认当前实例的上游归档是否就绪。
- `create-mugsun` CLI 暂未发 npm，当前从仓库 `cli/` 构建运行，默认直连线上服务。
- 微服务形态 `cloud`（[mugsun-cloud](/cloud/)）目前为 `planned` 预留位，暂不支持生成器直接输出。
- 自托管时前后端与移动端需挂载上游归档，`starter-service` 无需归档即可离线生成。

## 下一步

<div class="ms-cards">

- [快速开始](/guide/getting-started) 用三条 Docker 命令启动全栈平台。
- [Core 公共库](/core/) 查看 BOM 的用法与各个 Starter 的配置。
- [信创与多数据库](/guide/xinchuang) 查看七大数据库方言适配细节与国产库初始化说明。
- [后端概述](/boot/) 了解 `mugsun-boot` 的目录结构与业务开发规范。

</div>
