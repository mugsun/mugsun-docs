---
title: 架构
description: mugsun 2.0.0 的仓库分工、数据存储、安全隔离与可选模块两层开关说明。
---

# 架构

mugsun 提供模块化单体 `mugsun-boot` 与微服务 `mugsun-cloud`。管理后台和移动端共用两种部署形态的接口契约。

相比一开始就拆十几个微服务，单 JAR 省去了注册中心与分布式事务运维成本，同时借 Redis 实现多实例水平扩展。

<ArchDiagram />

Boot 默认运行时只需 PostgreSQL 与 Redis，可按 Profile 切换到 MySQL、openGauss、达梦与金仓。

## 仓库分工

| 仓库 | 职责 | 交付形式 |
| --- | --- | --- |
| [mugsun-boot](/boot/) | 单体核心业务与埋点、GIS、AI 可选模块，Flyway 管理表结构 | 单 JAR，默认 HTTP `8080` |
| [mugsun-cloud](/cloud/) | 6 核心 + 4 可选服务，8 分库与 Outbox | 分服务或 Cell，网关 `8080` |
| [mugsun-pc](/pc/) | 管理后台，路由菜单与按钮权限由后端实时下发 | SPA，开发端口 `3006` |
| [@mugsun/track-web](/track/) | 浏览器埋点 SDK，零后端强绑定 | npm 包 `@mugsun/track-web` |
| [mugsun-core](/core/) | 统一响应、异常、缓存、锁与读写分离等 17 套 Starter | Maven Central `com.mugsun` |
| [ms-ui](/uniappx/) | uni-app x 蒸汽模式组件库，不依赖后端 | [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui) |
| [mugsun-app](/app/) | 五端跨端移动应用基座（认证、合规、离线队列与 AI 脚手架） | 12 页工程骨架，支持 `mock` / `rest` / `mugsun-boot` |
| [mugsun-start](/start/) | 四形态项目脚手架、本地容器编排与实时预览 | [start.mugsun.com](https://start.mugsun.com) / Docker / CLI |

`mugsun-boot` 基于 JDK 25、Spring Boot 4.1 与 Jackson 3，自动拉取 `mugsun-core`。

管理后台与移动端通过 HTTP 和 WebSocket 访问后端，无需依赖 Java 代码或 `mugsun-core`。

## 数据存储与单基线迁移

默认部署划分业务主库 `mugsun` 与埋点库 `mugsun_track`，两者独立建库并由 Flyway 维护。

- 主库 `V1__baseline.sql` 冻结后按六方言递增 `V18` 性能索引与 `V19` 按租户分链审计迁移。
- 埋点库提供 PG 与 MySQL 8 的 `T1__baseline.sql` 和 `T5__track_perf_indexes.sql`，PG 按月分区。
- PostgreSQL 另提供 `scripts/pg-enable-log-partitions.sql` 将 5 张主库高频日志表切为按月分区。
- Redis 承接 Sa-Token 会话、JetCache 远程缓存、分布式锁、动态限流桶与 WebSocket 广播。
- `@ReadOnly` 读写分离复用 `mugsun-starter-datasource`，含 2 秒粘滞与从库探活自动回切主库。

`mugsun-boot` 由 `DomainModuleBoundaryGuardTest` 静态扫描守卫领域边界，避免核心模块循环耦合。

## 单体与微服务演进

团队初期可用 `mugsun-boot` 降低运维成本。需要按领域独立发布或按租户隔离部署时，可评估 [mugsun-cloud](/cloud/)。

| 对比维度 | 单体 `mugsun-boot` | 微服务 `mugsun-cloud` |
| --- | --- | --- |
| 进程拓扑 | 1 个可执行 JAR（可选模块按 Profile 裁剪） | 6 核心必选 + 4 可选领域服务（25 模块） |
| 数据边界 | 主库 + 埋点库，支持 `@ReadOnly` 主从读写分离 | 默认 8 独立物理分库 + Transactional Outbox |
| 代码维护 | `com.mugsun.boot.*` 通过领域边界测试防止循环依赖 | `com.mugsun.cloud.*` 由各领域服务独立维护 |
| 扩展机制 | 多实例 + Redis Pub/Sub + PG 按月分区 | `MUGSUN_SYSTEM_ROLE`、Cell 单元化与极简 K8s |

切换前对拍 HTTP 响应、鉴权结果与 WebSocket 握手。步骤见[架构护栏](/guide/boot-cloud-parity)。

数据库分级验证状态与切换命令见[信创与多数据库](/guide/xinchuang)。

## 安全隔离与内置组件

鉴权、租户隔离、数据权限与接口权限全部在后端强制执行，前端仅按结果渲染。

- 认证与加密：Sa-Token 会话、Argon2id 口令哈希、TOTP 多因素认证与 SM2/SM3/SM4-GCM 国密链路。
- 多租户隔离：支持共享表 `tenant_id`、独立 Schema 与独立数据源三种隔离模式。
- 数据与接口权限：`@DataScope` 六级行级规则叠加 `sys_api_scope` 路径白名单。
- 审计与防护：操作日志采用 SM3 哈希链加 SM2 签名防篡改，动态限流经 Redis 集群实时同步。

详细纵深架构与等保三级自检见[安全与工程质量](/guide/security)。

| 扩展点 | 数量 | 已接入提供方 |
| --- | --- | --- |
| 对象存储 | 8 | 本地、MinIO、RustFS、阿里云、腾讯云、华为云、七牛、S3 兼容 |
| 短信通道 | 6 | 阿里云、腾讯云、华为云、七牛、云片、天翼云 |
| 报表数据集 | 5 | `user_status`、`tenant_user`、`dept_user`、`role_user`、`user_growth_7d` |

报表接口 `SysReportController` 只调用已登记只读数据集，禁止外部提交任意 SQL。

## 可选模块 {#可选模块}

埋点、GIS 与 AI 三个可选模块有两层开关：构建期决定进不进 JAR，启动期可随时关闭。

```bash
# 仅打包核心模块（不带埋点、GIS 与 AI）
./mvnw -pl mugsun-boot-server -am package -DskipTests -Pbasic,'!full'
```

| Profile | 作用 |
| --- | --- |
| `full`（默认） | 打入 core 及埋点、GIS、AI 全部三个可选模块 |
| `basic` | 仅打入 `mugsun-boot-core`，需同时传 `'!full'` |
| `gis-only` `track-only` `ai-only` | core 加单个可选模块，需同时传 `'!full'` |
| `mysql` `dameng` `kingbase` `oracle` `sqlserver` | 追加对应数据库 JDBC 驱动与迁移支持 |

启动时可通过三个环境变量关闭已打入的模块，无需重新打包：

- `MUGSUN_TRACK_ENABLED=false`：关闭埋点模块（仅支持环境变量控制）。
- `MUGSUN_GIS_ENABLED=false`：关闭 GIS 模块，也可用系统参数 `gis.module.enabled` 热开关。
- `MUGSUN_AI_ENABLED=false`：关闭 AI 模块，也可用系统参数 `ai.module.enabled` 热开关。

关闭后对应接口返回 404，菜单自动隐藏；角色已有授权保留，重新开启后恢复。

| 取值 | 环境变量与 yml | 系统参数 |
| --- | --- | --- |
| 不设置 | 开启 | 开启 |
| 空字符串 | 启动失败 | 开启 |
| `true` / `false` | 开启 / 关闭 | 开启 / 关闭 |
| 其他值 | 启动失败 | 保存时拒绝 |

管理后台可在构建前将 `VITE_ENABLE_GIS`、`VITE_ENABLE_TRACK` 或 `VITE_ENABLE_AI` 设为 `false`。

## 端到端请求约定

- 开发代理或 Nginx 剥离 `/api` 前缀后，将请求转发到 Boot 或 Cloud 网关。
- WebSocket 使用一次性票据连接 `/ws/message`。切换后端时关闭旧连接，重新申请票据。
- 登录令牌放在 `Authorization` 请求头中（不加 `Bearer`），默认存于 `sessionStorage`。
- 埋点 SDK 上报至 `/track/collect`，通过 `appKey` 标识应用，不携带用户登录令牌。
- 开放平台与 AI 模块内置 MCP Server（`McpServerController`）统一走 API Key 或 OAuth2 鉴权。

## 下一步

<div class="ms-cards">

- [微服务概述](/cloud/) 了解 `mugsun-cloud` 的 6 核心 + 4 可选架构、8 分库与 Cell 单元化。
- [性能压测基准](/guide/benchmark) 查看架构在千万级数据与 200 VU 下的真实表现。
- [安全与工程质量](/guide/security) 了解认证加密、租户数据隔离与 CI 质量门禁。
- [信创与多数据库](/guide/xinchuang) 了解七大数据库方言适配与 ARM64 信创验证。

</div>
