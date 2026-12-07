# 部署与扩展

本页介绍微服务版的跨服务调用、可观测性、Kubernetes Helm 部署以及独立业务微服务扩展方式。

## 内部调用与降级

跨服务调用走各服务内网端口的 `/inner/**` 路径，由 `InnerClient` 发起，网关不会转发。

每次调用携带租户上下文、灰度标记与用户语言，请求与响应均用 `MUGSUN_INNER_SECRET` 做 HMAC 签名并校验防重放。

公共层默认开启三道保护：

- 按「实例 + 接口 + 租户」隔离的调用方熔断（`InnerBreakers`）。
- 被调用方按接口与按租户的双层并发门控（`InnerGate`）。
- 沿 MyBatis 与 JDBC 数据源下推查询时限（`InnerQueryTimeout` 与 JDBC 代理）。

调用方可使用 `InnerClient.callOrFallback` 在对方离线或熔断时平滑降级。

## 业务微服务扩展

平台在 `mugsun-cloud-service-api` 与 `mugsun-cloud-ops-api` 下提供对外契约模块。

目前包含 `system-api`、`desk-api`、`resource-api` 与 `flow-api`。

仓库内 `examples/mugsun-cloud-biz-template` 演示了独立业务服务的完整接法：

- 引入 `mugsun-cloud-common` 与 `mugsun-cloud-system-api`，直接复用 Sa-Token 鉴权与租户隔离。
- 注入 `SystemApiClient` 查询当前租户下的用户非敏感摘要与字典项，自带降级方法。
- 在 Nacos 发布动态路由即可把 `/biz/**` 流量接入新服务，无需修改平台网关代码。

## 可观测性（Prometheus + Grafana）

仓库 `deploy/observability/` 提供 Prometheus 与 Grafana 的叠加编排和预置仪表盘：

```bash
MUGSUN_GRAFANA_PASSWORD='<自定义口令>' \
  docker compose \
  -f deploy/docker/docker-compose.yml \
  -f deploy/observability/docker-compose.observability.yml \
  up -d
```

接入 OpenTelemetry 时，在 `MUGSUN_JAVA_OPTS` 挂载官方 Java Agent 即可。

链路编号会自动与网关提取的 `traceparent` 对齐。

## Kubernetes（Helm）部署

生产集群可使用 `deploy/k8s/helm/mugsun-cloud` 中的 Helm Chart，密钥经 `existingSecret` 注入：

```bash
helm upgrade --install mugsun deploy/k8s/helm/mugsun-cloud \
  -n mugsun \
  --set external.nacosAddr=nacos.infra.svc.cluster.local:8848 \
  --set external.jdbcUrl=jdbc:postgresql://pg.infra.svc.cluster.local:5432/mugsun \
  --set external.redisHost=redis.infra.svc.cluster.local \
  --set ingress.host=admin.example.com
```

Chart 内置滚动更新、非 root 上下文、健康探针、HPA 与 PDB 保护。

可通过 `services.<name>.enabled=false` 按需裁剪可选服务。

## 单体与微服务对拍

修改接口后，可用 `scripts/boot_cloud_parity.py` 对比单体与微服务同请求响应。
