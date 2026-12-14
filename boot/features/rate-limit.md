# 动态限流

按接口路径和方法设定请求配额，支持按全局、IP、用户或租户计数。规则在管理后台保存后经 Redis 广播即时生效。

## 能做什么

- 在「系统管理 → 限流规则」里维护路径规则，支持精确路径和 Ant 通配符（如 `/system/user/**`）。
- 按 HTTP 方法（`ALL`、`GET`、`POST` 等）和四个维度（`GLOBAL`、`IP`、`USER`、`TENANT`）分别限流。
- 单独启用或停用某条规则，不需要重启后端进程。
- 在「触发日志」页签按规则编码、请求路径或客户端 IP 查询被拦下的请求，支持一键清空。

## 启用

无需额外配置，随单体版默认启用。

后端启动时加载 `sys_rate_limit` 表中已启用的规则。

多实例部署时由 Redis 做令牌桶计数，并经 `mugsun:ratelimit:reload` 频道广播重载。

本地开发未连 Redis 时，自动退回进程内内存桶计数。

## 使用

1. 打开「系统管理 → 限流规则」，点「新增规则」。
2. 填写规则名称、唯一编码、接口路径模式、方法和限流维度。
3. 填写窗口秒数和允许次数（例如 60 秒内允许 60 次），确认状态为启用后保存。

请求超出配额时，服务端返回 HTTP `429` 和 `Retry-After` 响应头，并异步记入 `sys_rate_limit_log`。

规则接口对应权限码：

| 权限码 | 说明 |
| --- | --- |
| `sys:rate-limit:list` | 查看限流规则与触发日志 |
| `sys:rate-limit:save` | 新增或编辑限流规则 |
| `sys:rate-limit:edit` | 启用或停用限流规则 |
| `sys:rate-limit:remove` | 删除限流规则与清空日志 |

## 注意事项

- 这是业务限流。网关按客户端地址挡洪水，见[架构](/guide/architecture)。
- `/system/rate-limit/**`、`/actuator/health` 和 `/error` 受白名单保护，不允许配置，避免锁死管理页。
- 只读演示模式下不写入触发日志。
- 限流规则页只有平台超管能访问。

## 验证

新增一条针对 `/ping`、60 秒允许 5 次的规则，连续请求 6 次。

前 5 次应返回 `200`，第 6 次返回 `429` 且带 `Retry-After` 响应头。

查看已落库的触发记录：

```sql
SELECT rule_code, request_path, http_method, limit_key, client_ip, create_time
FROM sys_rate_limit_log
ORDER BY id DESC
LIMIT 10;
```

## 下一步

<div class="ms-cards">

- [配置参考](/boot/configuration) 查看全局入站 XSS 防护和其他后端开关。
- [开放平台](/boot/open-api) 对外部开放接口配置签名、限流和 IP 白名单。

</div>
