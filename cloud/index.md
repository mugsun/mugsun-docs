---
title: 微服务概述
description: mugsun-cloud 自治领域微服务架构：6 核心必选 + 4 可选服务、8 物理分库、Transactional Outbox、按租户分链审计、PG 月分区与 Cell 单元化路由。
---

# 微服务概述

[mugsun-cloud](https://github.com/mugsun/mugsun-cloud) 是 mugsun 的自治领域微服务版，对外接口与管理后台 `mugsun-pc` 100% 兼容。

Cloud 使用 JDK 25 构建、Java 25 运行。默认拆分为 6 个核心服务和 4 个可选服务，包名为 `com.mugsun.cloud.*`。

所有业务源码均在各领域服务独立维护，不再保留 `src/boot/` 目录或单向同步脚本。

默认开启 8 个领域独立物理库与 Transactional Outbox 异步解耦，配合 Cell 单元化网关支撑千万级多租户场景。

## 选哪种架构

| 场景 | 建议选择 | 部署方式 |
| --- | --- | --- |
| 中小项目或单团队 | 默认选 [mugsun-boot](/boot/) 单体 | 一个应用，统一构建和发布 |
| 多团队按领域独立发布 | mugsun-cloud Split | 按领域拆分服务与数据库 |
| 不同租户需要独立的服务组 | mugsun-cloud Cell | 网关按租户路由到指定单元 |
| 已有业务模型，单独开发服务 | [mugsun-core](/core/) 独立服务 | 导入 BOM，按需选 Starter |

## 从哪里开始

<div class="ms-cards">

- [微服务部署与治理](/cloud/deploy) 查看 Docker AOT、Helm 极简 K8s、MELT 可观测与压测实证。
- [架构总览](/guide/architecture) 对比单体版 `mugsun-boot` 与微服务版 `mugsun-cloud` 的选型边界。
- [Core 公共库](/core/) 了解 Spring Boot `4.1.4`、`mugsun-starter-datasource` 与 Outbox 依赖基线。
- [信创与多数据库](/guide/xinchuang) 查阅六套数据库方言迁移与 ARM64 国产库调优模板。

</div>

## 服务拓扑（6 核心必选 + 4 可选）

拆分部署时，`auth`、`system`、`flow`、`resource` 和 `log` 使用带 `exec` 分类器的 `*-exec.jar`。

也可将这五个服务合为 `mugsun-cloud-cell.jar`，由单进程监听 `8100`。网关仍独立监听 `8080`。

下表列出拆分部署的服务与端口，管理后台统一连接网关。

| 类别 | 服务名 | 端口 | 物理库 | 核心职责 |
| --- | --- | ---: | --- | --- |
| 核心必选 | `mugsun-gateway` | 8080 | 无 | WebFlux 统一入口、路由、边缘限流、灰度泳道、Cell 单元化与 WS 握手校验 |
| 核心必选 | `mugsun-auth` | 8100 | `mugsun_auth` | 登录注册、行为验证码、TOTP MFA、社交登录、OAuth2 与在线会话管理 |
| 核心必选 | `mugsun-system` | 8101 | `mugsun_system` | 用户权限、租户、公告、工作台、报表、代码生成、表单、任务、WS 与治理面板 |
| 核心必选 | `mugsun-log` | 8105 | `mugsun_log` | 操作、登录、访问、错误、变更与通用六类日志、按租户分链验签与分区清理 |
| 核心必选 | `mugsun-resource` | 8109 | `mugsun_resource` | 大文件流式上传下载、多云对象存储配置、头像附件与多渠道短信发送 |
| 核心必选 | `mugsun-flow` | 8110 | `mugsun_flow` | Warm-Flow 流程设计、发起、待办已办、会签退回与审批流 AI 预审节点 |
| 可选独立域 | `mugsun-gis` | 8102 | `mugsun_gis` | 二三维图层、空间要素、场景管理与 PostGIS/JTS 空间分析 |
| 可选独立域 | `mugsun-track` | 8103 | `mugsun_track` | 前端行为埋点采集、漏斗留存、访问路径、错误问题单与会话回放 |
| 可选独立域 | `mugsun-ai` | 8104 | `mugsun_ai` | 模型网关、pgvector 知识库、应用编排、`/v1/**` 与鉴权 MCP Server |
| 可选独立域 | `mugsun-admin` | 8200 | 无 | Spring Boot Admin 监控中心（独立端口与认证，不经网关转发） |

公告、工作台、报表、代码生成、在线表单与定时任务已收敛至 `mugsun-system`，减少 4 个碎片进程。

管理后台 `mugsun-pc` 全部 652 个接口路径与 `/ws/message` 保持零改动兼容。

## 模块分层与依赖守卫

各模块按严格单向 DAG 分层，由 Maven Enforcer 与架构单测在编译期守卫：

```text
mugsun-cloud-contracts (107 类，纯 JDK 契约 / SPI / 领域事件，0 框架依赖)
        ↑
mugsun-cloud-config    (Nacos Config / 脱敏 / CIDR / Demo 闸门，无 Web 栈)
        ↑
mugsun-cloud-rpc       (Spring 7 @HttpExchange / HttpServiceProxyFactory / HMAC 验签 / mTLS / 泳道 / 舱壁)
        ↑
mugsun-cloud-api/*     (8 个跨服务契约模块，仅依赖 contracts + rpc)
        ↑
mugsun-cloud-common    (84 类精炼公共运行时，0 Mapper / 0 @Table)
        ↑
mugsun-cloud-services/* (自治领域服务，各自持有实体、Mapper 与六方言迁移)
```

- `mugsun-cloud-contracts` 不依赖任何 Spring 或数据库框架，8 个 `*-api` 模块禁止依赖 `common`。
- `mugsun-cloud-common` 从 305 类瘦身至 84 类，由 `CommonLayerPurityTest` 阻止实体或 Mapper 混入。
- `NoBootSyncDirGuardTest` 与 `NoBootPackageGuardTest` 守卫零 `src/boot/` 目录与零旧包名残留。

## 8 物理分库与 Transactional Outbox

每个业务域仅读写自身物理库，默认开启六方言 Flyway 自治迁移与 `MigrationLock` 并发保护：

- 7 个主业务域在六方言目录 `<domain>/` 下各自维护 `V1`、`V2` 及按租户分链脚本。
- `mugsun-track` 在 `db/track/` 两方言目录下维护 `T1__baseline.sql` 与 `T5` 性能索引。
- 表归属登记在 `scripts/split-db-ownership.json`，由隔离脚本校验零跨库直访。

跨服务清理不再在本地事务内发起同步远程调用，统一改用 Transactional Outbox 最终一致模式：

| 领域事件 | 发布方 | 消费方 | 容错与幂等机制 |
| --- | --- | --- | --- |
| `TenantDeletedEvent` | `mugsun-system` | `auth`、`ai`、`flow`、`resource`、`gis`、`track` | 同事务写 `sys_tx_outbox`，下游经 `IdempotentConsumerGuard` 幂等消费 |
| `FeedbackDeletedEvent` | `mugsun-system` | `resource` | 删除反馈提交即返回，附件解绑异步补清 |
| `UserRevokedEvent` | `mugsun-system` | `auth` | 用户停用或删除后异步踢线并撤销令牌 |

管理后台治理面板提供 `/system/cloud/outbox/summary` 与 `/replay` 死信重放。

## 千万级核心机制

### 按租户分链审计与 PG 按月日志分区

- 六方言新增 `sys_oper_log_tenant_chain` 按租户持行锁、链头与锚点，消除全局单行锁。
- PG 下 `mugsun_log` 五张高频日志表原生启用按月 RANGE 分区（api/error/oper/login/usual）。
- `LogPartitionMaintenanceJob` 自动预建未来 3 个月与默认分区，清理走毫秒级删分区并保全锚点。

### 事件驱动共享状态同步（Redis Pub/Sub）

`SharedStateSyncTask` 取消轮询，改经 Redis Pub/Sub `mugsun:shared-state:events` 推送。

实测跨副本数据权限规则同步耗时约 `172–220 ms`，同时保留 5 分钟随机抖动兜底对账与断线自愈重订。

### Web 与 Worker 角色分离（`MUGSUN_SYSTEM_ROLE`）

`mugsun-cloud-system` 支持通过 `MUGSUN_SYSTEM_ROLE` 拆分为在线与后台两类无状态工作负载：

| 取值 | 行为 | 适用场景 |
| --- | --- | --- |
| `all`（默认） | 同时承接在线 HTTP/WS 与后台定时任务 | 单机开发、中小规模集群 |
| `web` | 专注在线 HTTP/WS，强制关闭 PowerJob 与重型后台调度，正常注册流量表 | 生产高可用与 HPA 弹性扩容 |
| `worker` | 承载 6 个 PowerJob 处理器与后台任务，`register-enabled=false` 不承接在线流量 | 后台隔离与批处理削峰 |

### Cell-Based 多租户单元化网关

开启 `MUGSUN_GATEWAY_CELLS=true` 后，网关热监听 Nacos `mugsun-gateway-cells.yaml` 路由：

```yaml
default-cell: shared
cells:
  - name: cell-vip-a
    tenants: ["vip001", "vip002"]
    strict: true
  - name: cell-shard-1
    shard-weight: 64
    strict: false
```

- `CellFilter` 在入口强制剥离客户端伪造的 `X-Mugsun-Cell` 请求头，仅向内部透传网关计算后的可信单元标记。
- 当 `strict: true` 专属单元无健康实例时，网关直接返回 `503`（零流量泄漏至 `shared` 单元）。
- 支持无 `X-Tenant-Id` 仅带裸 `Authorization` 令牌请求（需配网关 Redis URI 查租户索引）。
- Cell 与灰度泳道（`mugsun-gateway-lanes.yaml`）正交叠加：先选 Cell，再选 `base`/`canary`。

### 读写分离与 Zero-Trust 2.0

- 读写分离、Outbox 与 OTLP 链路直接消费 Maven Central `mugsun-core` `2.0.0` 上游 Starter：
- `mugsun-starter-datasource` 承载 `@ReadOnly` 分流与探活降级，云端仅留薄 SPI 适配。
- `/inner/**` 默认开启 HMAC-SHA256、Nonce 防重放与 `strict-allowlist=true`，可选 mTLS。
- 网关 WebSocket 前置守卫拦截非法 `Origin`（返回 403，无 101 预升级）与缺失票据请求（返回 401）。

## 下一步

<div class="ms-cards">

- [微服务部署与治理](/cloud/deploy) 获取 Docker Compose、AOT、K8s 极简 Profile 与 MELT 接入命令。
- [架构总览](/guide/architecture) 查看单体与微服务共用的安全、存储与模块约定。
- [性能压测基准](/guide/benchmark) 查看千万级单机与微服务高可用混沌压测数据。
- [Core 公共库](/core/) 查看 Spring Boot `4.1.4` 与共享读写分离模块详情。

</div>
