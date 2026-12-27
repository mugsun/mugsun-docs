---
title: 项目生成器
description: mugsun-start 1.0.0 四形态工程生成器指南：在线入口 start.mugsun.com、模块裁剪、七库方言、Explore 预览、CLI 与单容器自托管。
---

# 项目生成器

[mugsun-start](https://github.com/mugsun/mugsun-start) 是 mugsun `1.0.0` 官方项目生成器，在线入口为 [start.mugsun.com](https://start.mugsun.com)。

在浏览器选择工程形态、数据库方言与模块后，可实时预览源码并一键下载确定性 ZIP。

生成服务基于 JDK 21、Spring Boot 4 与 Jackson 3，无状态且零数据库依赖，支持直连线上或内网自托管。

![mugsun-start 中文向导页面：四形态卡片、七大数据库方言、模块选择与目录预览](/readme/start-wizard.png)

## 在线使用与命令行

直接打开 [start.mugsun.com](https://start.mugsun.com) 即可在线生成全部四种可用形态，也可通过 `curl` 或 CLI 直连线上服务。

::: code-group

```bash [cURL 直连线上]
# 下载独立业务服务（按需勾选 Starter）
curl -fSL -o demo-service.zip \
  'https://start.mugsun.com/starter.zip?type=starter-service&artifactId=demo-service&starters=web,i18n,trace,doc'

# 下载全栈平台（PG 16 + AI 模块）
curl -fSL -o acme-erp.zip \
  'https://start.mugsun.com/starter.zip?type=fullstack&groupId=com.acme&artifactId=acme-erp&database=postgresql&modules=ai'

# 检查线上服务与上游归档状态
curl -fsS https://start.mugsun.com/healthz
```

```bash [create-mugsun CLI]
# 源码构建薄客户端（Node.js 22+；默认直连 https://start.mugsun.com）
git clone https://github.com/mugsun/mugsun-start.git
cd mugsun-start/cli && pnpm install && pnpm build

# 交互式初始化（默认连接线上服务，无需传 --server）
node dist/cli.js

# 非交互预览目录树与警告（不落盘）
node dist/cli.js order-svc --type starter-service \
  --starters web,i18n,mybatis,doc --dry-run --yes
```

:::

## 四个工程形态

所有形态、版本与裁剪规则统一声明在 `catalog/catalog.json`，服务端、向导与 CLI 共用同一真源。

| 形态 ID | 名称 | 说明 | 上游源码依赖 |
| --- | --- | --- | --- |
| `fullstack` | 全栈平台（默认） | 裁剪并参数化 `mugsun-boot` 与 `mugsun-pc`，可选附带 `mugsun-app` 与业务模块 | `boot`、`pc`（可选 `app`） |
| `backend` | 单体后端 | 基于 `mugsun-boot` 按需裁剪模块与方言，可选附带 `mugsun-app` 与业务模块 | `boot`（可选 `app`） |
| `starter-service` | 独立业务服务 | 基于 Maven Central `com.mugsun:mugsun-bom:1.0.0` 从零生成，自由勾选 16 个 Starter | 无（离线可用） |
| `mobile-app` | 跨端移动应用 | 基于 `mugsun-app`（uni-app x 蒸汽模式）预初始化五端工程，对齐 `init-app.mjs` 参数 | `app` |

`cloud`（`mugsun-cloud` 微服务套件）在 `catalog.json` 中预留为 `planned`，请求返回 `400`。

## 核心能力

### 可选模块物理裁剪

`fullstack` 与 `backend` 默认自带 6 项核心平台能力，覆盖权限多租户、国密审计、工作流与低代码等模块。

`gis`、`track` 与 `ai` 三个业务模块支持任意组合勾选，不再受限于原有的单一 Maven Profile。

- 后端物理移除未选模块目录、关联单测与 Surefire 项，重写根 `pom.xml` 与服务模块依赖。
- 管理后台物理移除未选 `modules/*` 目录，剔除对应 npm 依赖并更新 `VITE_ENABLE_*` 开关。

### 独立 `<artifactId>-biz` 业务模块

选择 `fullstack` 或 `backend` 时，保留框架包名 `com.mugsun.boot` 与建表基线不变。

同时新增独立 `<artifactId>-biz` 模块，按自定义 `groupId` 与 `bizPackage` 生成业务代码。

该模块通过 `AutoConfiguration.imports` 自动扫描，自带 `/biz/info` 示例与单测。

### 七大数据库方言与冲突提示

生成器内置 7 套数据库方言，自动写入对应驱动坐标、`mugsun-dialect.yml`、JDBC 模板与 Compose 配置。

| 方言 ID | 数据库 | 默认端口 | 迁移方式 | 埋点主库 |
| --- | --- | ---: | --- | --- |
| `postgresql` | PostgreSQL 16（默认） | `5432` | Flyway 自动迁移（`db/migration`） | 支持 |
| `mysql` | MySQL 8.4（8.0+） | `3306` | Flyway 自动迁移（`db/migration-mysql`） | 支持 |
| `dameng` | 达梦 DM8 | `5236` | Flyway 自动迁移（`db/migration-dm`） | 需独立库 |
| `opengauss` | openGauss 6 | `5432` | 生成 `scripts/init-db.sh`，`gsql` 导入 `db/migration-og` | 需独立库 |
| `kingbase` | 人大金仓 KingbaseES 9 | `54321` | 生成 `scripts/init-db.sh`，`ksql` 导入 `db/migration` | 需独立库 |
| `oracle` | Oracle 23c（19c+） | `1521` | Flyway 自动迁移（`db/migration-oracle`） | 需独立库 |
| `sqlserver` | SQL Server 2022 | `1433` | Flyway 自动迁移（`db/migration-sqlserver`） | 需独立库 |

存在兼容边界的组合不阻断下载，预览与生成文档会给出警告并写入安全默认配置：

- 选 `track` 且主库非 PG/MySQL 时，返回 `TRACK_UNSUPPORTED_DATABASE` 并关闭埋点。
- 选 openGauss 或金仓时，返回 `FLYWAY_MANUAL_INIT_REQUIRED` 并生成 `init-db.sh`。
- 非 PG 启用 `gis` 或 `ai` 时，返回 `DIALECT_EXTENSION_FALLBACK`，提示空间与向量回落。
- 独立服务选数据、缓存或云 Starter 时，自动补齐测试期 H2、Mock 或离线配置。

### 移动端联动（`mugsun-app`）

既可独立生成 `mobile-app`，也可通过 `includeApp` 在 `mobile/` 目录同步生成移动端。

参数与 `mugsun-app` 的 `init-app.mjs` 一致，含应用名、`appSlug`、适配器与商店合规项。

鸿蒙 `harmonyBundleName` 强制校验三段反向域名并拒绝 `com.example.*`，提前拦截提审问题。

### Explore 源码预览与确定性下载

下载前可点「浏览代码（Explore）」检索目录树、点关键文件标签并实时查看任意文本源码。

- 单文件预览上限 `256 KiB`，超出在 UTF-8 边界截断，自动拒绝二进制文件与路径穿越。
- `/starter.zip` 按路径排序并固定时间戳，产出确定性 ZIP，且保留脚本 `0755` 权限。
- 交付附加项 `dockerCompose`、`dockerfile` 与 `githubCi` 默认开启，可按需关闭。

## 本地自托管与部署

内网隔离或二次定制时，可用单容器 Docker 或本机源码独立部署生成服务。

::: code-group

```bash [单容器 Docker（推荐）]
git clone https://github.com/mugsun/mugsun-start.git && cd mugsun-start/deploy
# 可选：拉取 Release 或打包同级仓库以启用 fullstack / backend / mobile-app
# ./prepare-archives.sh --mode release
# 随后取消 docker-compose.yml 中 ./archives:/app/archives:ro 注释
docker compose up -d --build
curl -s http://127.0.0.1:8090/healthz
```

```bash [本机源码联调]
git clone https://github.com/mugsun/mugsun-start.git

# 1. 启动生成服务（JDK 21，默认 :8090）
cd mugsun-start/server && ./mvnw spring-boot:run

# 2. 启动 Web 向导（Node.js 22 + pnpm 11，默认 :3093）
cd ../web && pnpm install
echo 'VITE_API_BASE=http://localhost:8090' > .env.local
pnpm dev
```

```bash [CLI 指向自建服务]
# 通过 --server / --endpoint 或 MUGSUN_START_ENDPOINT 覆盖默认线上地址
node dist/cli.js --server http://127.0.0.1:8090
```

:::

单容器默认绑定 `127.0.0.1:8090`，非 root 且只读根文件系统（上限 `512m`），前置 Nginx 或 Caddy 即可上线。

未挂载归档时 `/healthz` 返回 `DEGRADED`（`200`），`starter-service` 仍可离线生成。

::: details 源码模式与 Web 构建变量
`server/` 用 `MUGSUN_START_SOURCES_MODE` 切换模板源（支持本地、归档与远端）：

- `local-dir`（默认）：经 `MUGSUN_START_SOURCE_BOOT`、`*_PC`、`*_APP` 指向本地仓。
- `archive-dir`：只读挂载 `prepare-archives.sh` 生成的 `.tar.gz` 与 `SHA256SUMS`。
- `remote-url`：通过 `MUGSUN_START_SOURCE_*_URL` 与可选 `*_SHA256` 拉取远端归档。

`web/` 运行 `pnpm dev` 未配置 `VITE_API_BASE` 时自动使用内置模拟数据。

执行 `pnpm build` 时必须显式配置 `VITE_API_BASE`（同源设 `/`）或 `VITE_USE_MOCK=1`。
:::

## HTTP API 与 CLI 参数

### 接口清单

| 接口 | 说明 |
| --- | --- |
| `GET /api/v1/metadata` | 返回 `catalog.json` 全量元数据与 `sourcesReady`，支持 `ETag` 与 `304` |
| `POST /api/v1/preview` | 返回目录树、统计摘要、`keyFiles`、兼容警告、启动步骤与 CLI / `curl` 命令 |
| `POST /api/v1/preview/file` | 预览单个生成文本文件（上限 `256 KiB`，拒绝二进制与路径穿越） |
| `GET /starter.zip`、`POST /starter.zip` | 流式下载确定性 ZIP（支持 Query、JSON 与表单；超并发返回 `429` 与 `Retry-After`） |
| `GET /healthz` | 返回服务健康状态（`UP` / `DEGRADED` / `DOWN`）、目录版本与上游归档状态 |

所有响应附带 26 位 ULID `X-Request-Id`，按 `Accept-Language` 返回双语错误且不泄露堆栈。

### 常用 CLI 参数

CLI 默认直连 `https://start.mugsun.com`，可用 `--server`、`--endpoint` 或 `MUGSUN_START_ENDPOINT` 覆盖：

| 参数 | 简写 | 说明 |
| --- | --- | --- |
| `--type <id>` | `-t` | 工程形态：`fullstack`、`backend`、`starter-service`、`mobile-app` |
| `--group-id` / `--artifact-id` | `-g` / `-a` | Maven 坐标与项目目录标识 |
| `--package-name` / `--biz-package` | `-p` / — | 基础包名（`starter-service`）与业务扩展包名（`fullstack` / `backend`） |
| `--database <db>` | `-d` | 7 大数据库方言 ID，默认 `postgresql` |
| `--modules` / `--starters` | `-m` / `-s` | 逗号分隔的可选平台模块或 `mugsun-core` Starter，支持重复传入 |
| `--include-app` / `--app-*` | — | 附带 `mugsun-app` 移动端并配置应用名、slug、适配器与商店合规项 |
| `--no-docker-compose` / `--no-dockerfile` / `--no-github-ci` | — | 按需关闭交付与 CI 附加文件 |
| `--dry-run` / `--yes` / `--force` | — / `-y` / `-f` | 仅预览目录树与警告、跳过交互提问、允许解压到非空目录 |

完整契约、错误码与参数表见仓库的 [docs/api-contract.md](https://github.com/mugsun/mugsun-start/blob/main/docs/api-contract.md)。

## 当前状态与限制

- [start.mugsun.com](https://start.mugsun.com) 已公网开放，全部四种可用形态与上游 `1.0.0` 归档均在线就绪。
- `create-mugsun` CLI 暂未发 npm，当前从仓库 `cli/` 构建运行，默认直连线上服务。
- 微服务形态 `cloud`（`mugsun-cloud`）目前为 `planned` 预留位，暂不支持生成。
- 自托管时前后端与移动端需挂载上游归档，`starter-service` 无需归档即可离线生成。

## 下一步

<div class="ms-cards">

- [快速开始](/guide/getting-started) 三条 Docker 命令直接启动完整的 mugsun `1.0.0`。
- [Core 公共库](/core/) 查看 `starter-service` 可选的 16 套 Spring Boot 4 Starter。
- [信创与多数据库](/guide/xinchuang) 查看七大数据库方言适配细节与国产库初始化说明。
- [后端概述](/boot/) 了解 `mugsun-boot` 的目录结构与业务开发规范。

</div>
