# 动态限流

在不改业务代码的前提下，按路径、方法与四维度动态管控接口配额并实时全集群生效。

## 能做什么

- 在「系统管理 → 限流规则」维护精确路径或 Ant 通配符（如 `/system/user/**`）。
- 按 HTTP 方法（`ALL` 或指定方法）与四个维度分别限制请求频次。
- 随时启停或调整配额，无须重启进程；改窗口或次数后自动切换新令牌桶。
- 命中多条规则时全部校验，防止宽泛规则遮挡更严格的规则。
- 在「触发日志」按规则编码、请求路径或客户端 IP 查询拦截记录，支持清空。

| 限流维度 | 计数键 | 未登录时的处理 |
| --- | --- | --- |
| `GLOBAL` | `global` | 所有请求共享同一配额 |
| `IP` | `ip:<客户端IP>` | 按客户端真实 IP 计数 |
| `USER` | `u:<用户ID>` | 未登录时自动回退按客户端 IP 计数 |
| `TENANT` | `t:<租户ID>` | 未登录时自动回退按客户端 IP 计数 |

## 启用

无需额外配置，随后端默认启用。启动时 `RateLimitRuleRegistry` 加载 `sys_rate_limit`。

`RateLimitBucketEngine` 按运行环境自动选择令牌桶存储方式：

| 运行环境 | 令牌桶实现 | 多实例同步方式 |
| --- | --- | --- |
| 标准 Redis / 集群 | Bucket4j + Lettuce CAS 分布式桶 | 经 `mugsun:ratelimit:reload` 频道广播重载 |
| 本地缺 Redis 降级 | 进程内 LRU 内存桶（上限 10000 个） | 仅当前进程即时生效 |

分布式桶键格式为 `mugsun:rl:dyn:<规则ID>:<窗口秒>:<配额>:<目标键>`。

因此修改窗口或配额后立即切到新键生效，无需手工清理旧桶。

## 使用

<div class="ms-steps">

### 新增限流规则

打开「系统管理 → 限流规则」，点「新增规则」并填写名称、编码与路径模式。

### 设定配额窗口

填写窗口秒数与允许次数（如 60 秒 60 次），保持状态启用后保存。

### 核对拦截响应

超限时 `RateLimitInterceptor` 返回 `429` 与 `Retry-After` 头，并异步记日志。

</div>

也可通过管理接口直接提交规则（保存后自动广播重载）：

```bash
curl -s -X POST http://localhost:8080/system/rate-limit/submit \
  -H "Authorization: $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"ruleName":"登录防刷","ruleCode":"auth-login-ip","pathPattern":"/auth/login","httpMethod":"POST","limitType":"IP","limitCount":10,"windowSeconds":60,"status":1}'
```

```json
{"code":200,"success":true,"data":null,"msg":"限流规则已保存并即时生效","dataType":null}
```

管理接口权限码：

| 权限码 | 接口说明 |
| --- | --- |
| `sys:rate-limit:list` | 查看限流规则分页、详情与触发日志 |
| `sys:rate-limit:save` | 新增或编辑限流规则 |
| `sys:rate-limit:edit` | 启用或停用限流规则 |
| `sys:rate-limit:remove` | 删除限流规则与清空触发日志 |

## 注意事项

- `/system/rate-limit/**`、`/actuator/health/**` 与 `/error` 受内置白名单保护。
- 规则管理接口仅平台超管可访问，普通租户管理员无权修改。
- 只读演示模式下不写入 `sys_rate_limit_log`。
- 反代后须配[可信代理](/boot/open-api#客户端-ip-与可信代理)，否则 `IP` 维度只见代理 IP。
- 应用层限流管业务配额，连接数与请求体上限仍建议在网关或反代控制。

::: details 生产踩坑：Redis 断连时的 Fail-Closed 安全规则策略
- 生产环境 Redis 暂不可用时，普通规则退回本机 LRU 桶（上限 10000）并记 `WARN`。
- 含 `/auth/`、`login` 或 `captcha`，或含 `sms-code`、`register` 与 `password` 即安全规则。
- 安全类规则在 Redis 故障时一律 Fail-Closed 拒绝，防止登录口在故障期被撞库。
- 本机桶满时仅淘汰最久未访问项，不整表清空，防攻击者刷键洗白配额。
:::

## 验证

新增一条针对 `/ping`、60 秒 5 次、维度 `IP` 的规则，连续请求 6 次查看响应头：

```bash
for i in $(seq 1 6); do
  curl -s -o /dev/null -w "#$i HTTP %{http_code}\n" http://localhost:8080/ping
done
```

前 5 次返回 `200`，第 6 次返回 `429` 且带 `Retry-After` 响应头。查看落库日志：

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
