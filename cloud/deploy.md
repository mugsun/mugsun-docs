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

契约模块共七个。除上面四个例子外，还有 `log-api`、`scope-api`、`user-api`。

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

OpenTelemetry 以后再接。跟踪号以[架构](/guide/architecture)为准。

不合 32 位十六进制的编号不写进 `traceparent`，也不为它另起一条链路。同一请求在日志里裂成两段，排查时更难对上。

`X-Trace-Id` 仍按旧口径原样转发。编号在入口由 TraceIdFilter 规范成 32 位十六进制后，两边才是一回事。

### 监控中心直连令牌

各业务服务的 `/actuator` 直连必须带令牌头 `X-Mugsun-Monitor-Token`。

配置项是 `mugsun.cloud.monitor.token`，环境变量名是 `MUGSUN_MONITOR_TOKEN`。

长度至少 32 个字符。

监控中心（Spring Boot Admin）用同一令牌直连各实例，读取内存、线程和日志级别。不带令牌的直连一律返回 404。

`health` 本身任何人可探活。不带身份时只返回存活结果，看不到健康明细。经网关来的请求仍走登录与权限校验。

编排里 `gen-secrets.sh` 首次生成 64 位十六进制令牌。它写进各业务服务的密钥文件，也写进监控中心自己的一份密钥文件。

监控中心的这份叫 `admin.env`，和业务服务用的是同一串。网关的那份密钥文件不放它。

**已有密钥卷升级时会自动平移。** 旧布局下令牌在网关文件里。init 启动时会把它平移进 `admin.env`，再从网关文件里摘掉，令牌本身不变。

从未生成过令牌的老卷会生成一枚新的并双写。监控中心登录口令在非 dev 环境未配，或仍是公开默认值 `mugsun` 时，拒绝启动。

监控中心页面已开启 CSRF（2026-12-14）。

登录页与单页应用通过 `XSRF-TOKEN` cookie 加请求头回填令牌，跨站表单伪造的 POST 会被 403。

唯一豁免是 `POST /mcp`。SBA 4.x 页面脚本的 JSON-RPC 客户端用 fetch 发起请求，不带令牌头。

该端点只收 `application/json`，跨站表单造不出这种请求，也过不了预检。

内嵌仍靠关闭 `X-Frame-Options`。点击劫持面靠口令守卫与端口默认只绑本机兜住。

页面直连实例走上面的监控令牌，不靠浏览器会话。

服务间内部调用（`/inner/**`）的密钥口径在 2026-12-14 收口。

各服务仍可只配共用密钥 `MUGSUN_INNER_SECRET`，至少 32 个字符。

在此之上，可用配置项 `mugsun.cloud.inner.caller-secrets.<服务名>` 给单个调用方配专属密钥。

配了专属密钥的调用方只认自己的密钥，共用密钥不再能冒充它。

`mugsun.cloud.inner.allowed-callers` 是严格白名单。配了任何条目后，未列出的内部路径一律拒绝。

完全不配则已验签即放行，启动时会告警。

建议给敏感路径配白名单，例如参数写入、口令记录、日志清理、租户清除、附件批量删除。

待办查询接口（`/inner/flow/app/todos`）额外要求调用方有专属密钥，或在该路径白名单内。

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
