---
title: 微服务部署与治理
description: mugsun-cloud 的 Docker 分层 AOT 编排、K8s 极简 Helm Profile、Nacos 与 MELT 可观测闭环及高可用压测实证。
---

# 微服务部署与治理

本页整理 `mugsun-cloud` 的容器化构建、Kubernetes 极简部署、核心环境变量与高可用压测实证。

Cloud 用 JDK 25 构建，运行于 Java 25。

镜像用 `jarmode=tools` 分层展开，以非 root 用户（`uid=10001`）启动。

镜像构建时用 JDK 25 生成 AOT 缓存 `/app/app.aot`。启动时仅在未使用该缓存且旧归档可用时回退到 AppCDS。

拆分部署时，`auth`、`system`、`flow`、`resource` 和 `log` 的可执行包带有 `exec` 分类器。

用 `java -jar` 启动这五个服务时，请选择 `*-exec.jar`，例如 `mugsun-cloud-auth-exec.jar`。

选择 Cell 拓扑时，用 `mugsun-cloud-cell.jar`（`8100`）替代这五个进程。网关（`8080`）仍独立运行。

## Docker Compose 一键启动

仅需安装 Docker（Compose v2.17+），默认拉起核心 6 服务，加 `--profile full` 拉起全部 10 服务：

::: code-group

```bash [核心 6 服务（默认）]
git clone https://github.com/mugsun/mugsun-cloud.git && cd mugsun-cloud
docker compose -f deploy/docker/docker-compose.yml up -d --build
docker compose -f deploy/docker/docker-compose.yml run --rm init show
```

```bash [全量 10 服务（含 GIS / 埋点 / AI / SBA）]
docker compose -f deploy/docker/docker-compose.yml --profile full up -d --build
```

```bash [Cell 合并部署]
docker compose -f deploy/docker/docker-compose.yml \
  -f deploy/docker/docker-compose.cell.yml up -d --build
```

```bash [国内镜像源加速]
docker compose -f deploy/docker/docker-compose.yml \
  -f deploy/docker/docker-compose.cn.yml up -d --build
```

:::

- 宿主机默认仅映射管理后台 `127.0.0.1:8188` 与监控中心 `127.0.0.1:8200`，口令自动生成。
- 旧版 AppCDS 归档 `/app/app.jsa` 为 51–87 MB，核心 6 服务空卷冷启 `65.94 s`（`-44.3%`）。
- 旧版同环境 AppCDS 对照：`gateway` 降 `25.3%`（`3.934 s`），`system` 降 `12.4%`（`12.026 s`）。

## Kubernetes（Helm）生产部署

Helm Chart 位于 `deploy/k8s/helm/mugsun-cloud`，提供「标准 Nacos」与「极简 K8s 云原生」两种模式。

### 1. 创建密钥 Secret

口令与密钥不写入 `values*.yaml`，先在目标命名空间创建 `mugsun-cloud-secrets`：

```bash
kubectl create namespace mugsun
kubectl -n mugsun create secret generic mugsun-cloud-secrets \
  --from-literal=JDBC_USER='mugsun' \
  --from-literal=JDBC_PASSWORD='<强口令>' \
  --from-literal=REDIS_PASSWORD='<强口令>' \
  --from-literal=MUGSUN_INNER_SECRET="$(openssl rand -hex 32)" \
  --from-literal=MUGSUN_INIT_PASSWORD='<首次管理员口令>'
```

启用 Redis 限流或 Cell 令牌索引时，将 `MUGSUN_GATEWAY_RATE_LIMIT_REDIS_URI` 写入该 Secret。

### 2. 极简 K8s 云原生 Profile（`values-minimal-k8s.yaml`）

在已有 K8s 集群中希望省去中间件运维时，直接叠加 `values-minimal-k8s.yaml`：

```bash
helm upgrade --install mugsun deploy/k8s/helm/mugsun-cloud \
  -f deploy/k8s/helm/mugsun-cloud/values-minimal-k8s.yaml \
  -n mugsun --set ingress.host=admin.example.com
```

| 维度 | 标准 Nacos 模式（默认） | 极简 K8s Profile（`values-minimal-k8s.yaml`） |
| --- | --- | --- |
| 服务发现与配置 | Nacos 3.x（支持动态路由、灰度泳道与 Cell 热推） | `discovery.mode=k8s-dns`，直连 K8s Service DNS，零 Nacos |
| 限流与治理 | Sentinel + SBA + PowerJob 按需开启 | 关 Sentinel/SBA/PowerJob，网关用 Redis 共享限流桶 |
| `system` 角色拓扑 | 单 Deployment（`MUGSUN_SYSTEM_ROLE=all`） | 自动拆为 `system-web`（HPA 2–10）与 `system-worker`（1 副本） |
| 日志与分区清理 | PowerJob 或内置定时调度 | K8s 原生 `CronJob` 每日 03:00 经 HMAC 调 `/inner/log/clean` |
| 弹性与单元化 | 按需开启 HPA/PDB 与 `cell.name` | 默认开启 HPA（CPU 70%）、PDB（`minAvailable: 1`）与 `mugsun.io/cell` 标签 |

国内集群可叠加 `-f deploy/k8s/helm/mugsun-cloud/values-cn.yaml`；用 `helm lint` 校验模板。

## 核心环境变量速查

数据库、Redis 与国密变量同 `mugsun-boot`（见[配置参考](/boot/configuration)），微服务关键新增变量如下：

| 环境变量 | 默认值 | 说明 |
| --- | --- | --- |
| `MUGSUN_NACOS_ADDR` | `127.0.0.1:8848` | Nacos 注册与配置中心地址 |
| `MUGSUN_CONFIG_CENTER` | 开启 | 设为 `false` 关闭 Nacos 配置中心拉取 |
| `MUGSUN_INNER_SECRET` | 空 | 服务间 HMAC-SHA256 双向验签密钥（至少 32 字符，网关不配） |
| `MUGSUN_INNER_STRICT_ALLOWLIST` | `true` | 内部接口严格调用方白名单开关 |
| `MUGSUN_SYSTEM_ROLE` | `all` | `system` 运行角色：`all`、`web` 或 `worker` |
| `MUGSUN_CELL` | `shared` | 服务实例所属单元标记（同步注入 Nacos 元数据 `cell`） |
| `MUGSUN_LANE` | 空 | 灰度实例泳道标记（如 `canary`） |
| `MUGSUN_GATEWAY_DYNAMIC_ROUTES` | `false` | 开启后热监听 Nacos `mugsun-gateway-routes.yaml` |
| `MUGSUN_GATEWAY_LANES` | `false` | 开启后热监听 Nacos `mugsun-gateway-lanes.yaml` 灰度规则 |
| `MUGSUN_GATEWAY_CELLS` | `false` | 开启后热监听 Nacos `mugsun-gateway-cells.yaml` 单元化路由 |
| `MUGSUN_GATEWAY_CELLS_DEFAULT` | `shared` | 未命中精确租户或分片时的默认单元名 |
| `MUGSUN_GATEWAY_RATE_LIMIT_STORE` | `MEMORY` | 边缘限流存储：单机 `MEMORY` 或多副本 `REDIS` |
| `MUGSUN_GATEWAY_RATE_LIMIT_REDIS_URI` | 空 | 网关 Redis 连接串（支撑共享限流桶与 Cell 裸令牌解析） |
| `MUGSUN_GATEWAY_WS_ALLOWED_ORIGINS` | 空 | 网关 WebSocket 允许的 `Origin` 白名单 |
| `MUGSUN_GATEWAY_API_DOCS` | `false` | 开启后聚合各在线服务的 OpenAPI 文档（`/v3/api-docs/merged`） |

Nacos 标准模板位于 `deploy/nacos/`，支持 `nacos-init config seed /seed` 幂等导入，不含任何口令。

## MELT 全栈可观测与治理闭环

可观测性配置位于 `deploy/observability/`。两个可选的 Compose 叠加文件如下。

- `deploy/docker/docker-compose.sentinel.yml`
- `deploy/docker/docker-compose.seata.yml`

| 组件 | 接入方式 | 实测能力 |
| --- | --- | --- |
| Prometheus + Alerts | Docker `dns_sd_configs` 逐副本抓取 | 开启 `percentiles-histogram` 采集 P95/P99，实测单副本下线与灰度回滚自动告警 |
| Tempo + OTel | `mugsun-starter-trace` `1.1.0` OTLP HTTP 桥接 | 串联网关与 6 业务服务完整 27-Span 分布式调用瀑布树 |
| Loki + Grafana | `MUGSUN_LOG_FORMAT=json`（ECS JSON） | 3 数据源预配连通，同一 `traceId` 下跨服务日志与链路一键关联 |
| Sentinel Dashboard | `mugsun-gateway-sentinel-flow.json` Nacos 热推 | 网关与业务实例自动注册，热推流控秒级返回 429 并自动恢复 |
| 管理后台治理驾驶舱 | `mugsun-pc` `/system/cloud` 面板 | 实时健康与 JVM/HikariCP 指标、在线日志调级、Outbox 状态与死信重放 |

## 高可用、混沌与压测实证

以下结果均基于真实多副本集群（`system×2`、`auth×2`、`flow×2`）与 8 物理分库实测获得：

| 验证场景 | 实测结果 |
| --- | --- |
| 进程收敛与空闲内存 | 14 进程（7,050 MiB）→ 核心 6 进程（2,957 MiB，`-58.1%`）/ 全量 10 进程（4,796 MiB，`-32.0%`） |
| 186 万行 14 条核心查询 EXPLAIN | 14/14 全部 `0 Seq Scan`（`< 26 ms`），游标分页 `0.198 ms`（比深 OFFSET 快 `127×`） |
| PG 16 真主从突发停从库 | 4 并发读 `168/168` 全 HTTP 200（`0` 次 500），摘除 `2.41 s`，从库恢复约 `3 s` 回切 |
| 加载态 `SIGKILL` / `SIGTERM` 混沌 | `SIGKILL` 仅 `0.055%` 瞬错、`44 ms` 切换、`21.4 s` 自愈；`SIGTERM` `2,316` 请求 `0` 错 |
| k6 阶梯压测与 10 分钟浸泡 | 150 VU `133,100` 请求 `443.3 QPS` `0%` 错；10m Soak `187,585` 请求 `312.6 QPS` 堆平稳 |
| 单元化隔离与 RBAC 安全契约 | VIP 专属 Cell 无实例 `10/10` 全 503（`shared` 零泄漏）；RBAC 安全契约 `12/12` 全通过 |
| 工程与变异测试门禁 | 25/25 模块单测全绿、SpotBugs 0 Bug、PITest `rpc`/`common`/`gateway` 100% 击杀 |

## 下一步

<div class="ms-cards">

- [微服务概述](/cloud/) 回顾 6 核心 + 4 可选领域架构、Outbox 与 Cell 设计。
- [生产部署与上线指南](/guide/production) 核对密钥生成、Nginx 反代与等保上线检查清单。
- [信创与多数据库](/guide/xinchuang) 获取 PostgreSQL、openGauss、达梦与金仓生产调优模板。
- [安全与工程质量](/guide/security) 查看国密算法、按租户分链审计与供应链门禁。

</div>
