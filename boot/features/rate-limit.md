# 动态限流

动态限流基于 Bucket4j 实现，按接口路径、HTTP 方法和四个维度控制请求配额。规则在管理后台保存后，经 Redis 广播在全集群即时生效。

## 能做什么

- 在「系统管理 → 限流规则」维护精确路径或 Ant 通配符规则（如 `/system/user/**`）。
- 按 HTTP 方法（`ALL` 或指定 `GET`/`POST`/`PUT`/`DELETE`/`PATCH`）和四个维度分别限流。
- 随时启停或修改配额，无须重启进程；修改窗口或次数后立即切换新令牌桶。
- 命中多条规则时全部校验，防止宽泛规则遮挡严格规则。
- 在「触发日志」按规则编码、请求路径或客户端 IP 查询拦截记录，支持清空。

| 限流维度 | 计数键 | 未登录时的处理 |
| --- | --- | --- |
| `GLOBAL` | `global` | 所有请求共享同一配额 |
| `IP` | `ip:<客户端IP>` | 按客户端真实 IP 计数 |
| `USER` | `u:<用户ID>` | 未登录时自动回退按客户端 IP 计数 |
| `TENANT` | `t:<租户ID>` | 未登录时自动回退按客户端 IP 计数 |

## 启用

无需额外配置，随后端默认启用。启动时 `RateLimitRuleRegistry` 加载 `sys_rate_limit` 中已启用的规则。

`RateLimitBucketEngine` 按运行环境自动选择令牌桶存储方式：

| 运行环境 | 令牌桶实现 | 多实例同步方式 |
| --- | --- | --- |
| 标准 Redis / 集群 | Bucket4j + Lettuce CAS 分布式桶 | 经 `mugsun:ratelimit:reload` 频道广播重载 |
| 本地缺 Redis 降级 | 进程内 LRU 内存桶（上限 10000 个） | 仅当前进程即时生效 |

分布式桶键格式为 `mugsun:rl:dyn:<规则ID>:<窗口秒>:<配额>:<目标键>`，因此调整配额无需手工清桶。

## 使用

<div class="ms-steps">

### 新增限流规则

打开「系统管理 → 限流规则」，点「新增规则」并填写名称、编码与路径匹配条件。

### 设定配额窗口

填写时间窗口秒数和允许次数（例如 60 秒 60 次），确认状态为「启用」后保存。

### 核对拦截响应

超限时 `RateLimitInterceptor` 返回 `429` 与 `Retry-After` 响应头，并异步写触发日志。

</div>

管理接口权限码：

| 权限码 | 接口说明 |
| --- | --- |
| `sys:rate-limit:list` | 查看限流规则分页、详情与触发日志 |
| `sys:rate-limit:save` | 新增或编辑限流规则 |
| `sys:rate-limit:edit` | 启用或停用限流规则 |
| `sys:rate-limit:remove` | 删除限流规则与清空触发日志 |

## 注意事项

- `/system/rate-limit/**`、`/actuator/health/**` 和 `/error` 受内置白名单保护，不会被限流锁死。
- 规则管理接口仅平台超管可访问，普通租户管理员无权修改。
- 只读演示模式下不写入 `sys_rate_limit_log`。
- 反向代理后须配置[可信代理](/boot/open-api#客户端-ip-与可信代理)，否则 `IP` 维度只能看到代理地址。
- 应用层限流适合业务配额，连接数与请求体上限仍建议在网关或反向代理层控制。

::: details Redis 临时故障时的降级与安全类规则策略
在生产模式（非本地内存降级）下，若 Redis 临时不可用：

- 普通业务规则自动退回本机 LRU 内存桶并记 `WARN` 日志，不会整段放行。
- 含认证关键字（`/auth/`、`login`、`captcha` 等）的安全类规则直接拒绝（Fail-Closed）。
:::

## 验证

新增一条针对 `/ping`、60 秒允许 5 次、维度 `IP` 的规则，连续请求 6 次。

前 5 次返回 `200`，第 6 次返回 `429` 且响应头包含 `Retry-After`。查看落库的拦截记录：

```sql
SELECT rule_code, request_path, http_method, limit_key, client_ip, create_time
FROM sys_rate_limit_log
ORDER BY id DESC
LIMIT 10;
```

## 下一步

<div class="ms-cards">

- [配置参考](/boot/configuration) 查看 Redis 模式、入站 XSS 防护和其他后端开关。
- [开放平台](/boot/open-api) 为外部调用方配置签名、配额和 IP 白名单。

</div>
