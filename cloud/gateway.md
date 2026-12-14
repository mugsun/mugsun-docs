# 网关与灰度

`mugsun-cloud-gateway` 是微服务版的唯一对外入口，基于 Spring Cloud Gateway（WebFlux）。

它负责路径转发、客户端地址清洗、限流、动态路由、灰度分流与接口文档聚合。

登录校验和权限判断仍在各业务服务执行，网关不解析用户令牌，并一律拦截 `/inner` 前缀。

## 核心配置开关

| 环境变量 | 默认值 | 说明 |
| --- | --- | --- |
| `MUGSUN_OPENAPI_TRUSTED_PROXIES` | 空 | 网关前反向代理的 CIDR，仅采信来自可信代理的转发头 |
| `MUGSUN_GATEWAY_DENY_IPS` | 空 | 黑名单 CIDR，命中返回 403 |
| `MUGSUN_GATEWAY_ALLOW_IPS` | 空 | 白名单 CIDR，非空时仅放行白名单 |
| `MUGSUN_GATEWAY_RESTRICTED_PATHS` | 空 | 受限路径前缀，仅允许 `MUGSUN_GATEWAY_RESTRICTED_ALLOW_IPS` 访问 |
| `MUGSUN_GATEWAY_RATE_LIMIT` | 空 | 全局限额，写法 `次数/时长`（如 `600/60s`），超限返回 429 |
| `MUGSUN_GATEWAY_RATE_LIMIT_PATHS` | 空 | 按路径独立限额（如 `/auth/login=20/60s,/track=unlimited`） |
| `MUGSUN_GATEWAY_RATE_LIMIT_STORE` | 空 | 空等于没配，用本机内存桶。设成 `REDIS` 才用共享桶 |
| `MUGSUN_GATEWAY_RATE_LIMIT_REDIS_URI` | 空 | 存储为 `REDIS` 时必填。连不上则这次退回内存桶 |
| `MUGSUN_GATEWAY_DYNAMIC_ROUTES` | `false` | 设为 `true` 从 Nacos `mugsun-gateway-routes.yaml` 热加载路由 |
| `MUGSUN_GATEWAY_LANES` | `false` | 设为 `true` 从 Nacos `mugsun-gateway-lanes.yaml` 热加载灰度规则 |
| `MUGSUN_GATEWAY_API_DOCS` | `false` | 设为 `true` 开启各业务服务的 OpenAPI 聚合文档 |

## 聚合接口文档（OpenAPI）

生产环境默认关闭接口文档。开发或测试环境在网关开启 `MUGSUN_GATEWAY_API_DOCS=true`。

同时在目标服务开启 `SPRINGDOC_API_DOCS_ENABLED=true` 即可聚合。

开启后网关提供三个端点：

- `GET /v3/api-docs/swagger-config`：自动发现注册中心里的业务服务（排除网关与监控中心）。
- `GET /v3/api-docs/{service}`：按白名单代理拉取目标服务文档，并把 `servers` 改写为经网关访问的路径。
- `GET /swagger-ui/swagger-initializer.js`：返回相对路径配置，直连网关或挂在 `/api` 前缀下都能打开。

## 全链路灰度发布（Lane）

给新版本实例配置环境变量 `MUGSUN_LANE=canary`，该实例会向 Nacos 注册灰度元数据。

不带灰度标记的流量只路由到正式实例；带标记的流量优先发给同标记实例，找不到时回退到正式实例。

网关支持按客户端 IP、访问域名和确定性哈希比例染色，并通过 `X-Mugsun-Lane` 透传到跨服务内部调用。

## 请求编号与 W3C 追踪

网关会为每个请求写入 `X-Trace-Id` 并透传给下游服务与响应头，访问日志与业务日志可用同一编号串联。

若上游未传 `X-Trace-Id` 但传入了合法的 W3C `traceparent` 头，网关自动提取其中的 32 位 `trace-id`。
