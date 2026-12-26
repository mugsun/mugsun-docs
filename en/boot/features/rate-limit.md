# Dynamic rate limiting

Dynamic rate limiting is powered by Bucket4j and enforces request quotas by path pattern, HTTP method, and four dimensions. Rules saved in the admin console propagate across the cluster via Redis Pub/Sub.

## What it does

- Maintain exact or Ant-pattern path rules (such as `/system/user/**`) under System Settings → Rate Limit Rules.
- Limit traffic by HTTP method (`ALL`, `GET`, `POST`, `PUT`, `DELETE`, `PATCH`) and four target dimensions.
- Enable, disable, or change quotas without restarting; changing window or count switches to a new bucket key immediately.
- Evaluate every matching rule on a request so coarse rules never mask stricter rules.
- Inspect blocked requests under the Trigger Logs tab by rule code, path, or client IP, with one-click clear.

| Dimension | Counter key | Unauthenticated behavior |
| --- | --- | --- |
| `GLOBAL` | `global` | All callers share one quota |
| `IP` | `ip:<clientIp>` | Counted per resolved client IP |
| `USER` | `u:<userId>` | Falls back to client IP when unauthenticated |
| `TENANT` | `t:<tenantId>` | Falls back to client IP when unauthenticated |

## Enable it

Dynamic rate limiting is enabled by default. At startup, `RateLimitRuleRegistry` loads active rules from `sys_rate_limit`.

`RateLimitBucketEngine` selects the bucket backend based on the runtime Redis mode:

| Runtime mode | Bucket engine | Multi-instance sync |
| --- | --- | --- |
| Standalone or Cluster Redis | Bucket4j + Lettuce CAS distributed buckets | Broadcasts reload via `mugsun:ratelimit:reload` |
| Local dev fallback (no Redis) | In-process LRU memory buckets (cap 10,000) | Applies immediately on the local process |

Distributed bucket keys follow `mugsun:rl:dyn:<ruleId>:<windowSeconds>:<limitCount>:<targetKey>`, so quota updates take effect cleanly without manual flushing.

## Use it

<div class="ms-steps">

### Create a rule

Open System Settings → Rate Limit Rules, click **Add Rule**, and enter name, unique code, path pattern, HTTP method, and dimension.

### Set the quota window

Configure the window in seconds and allowed request count (for example, 60 requests per 60 seconds), keep status enabled, and save.

### Verify rejection behavior

When a quota is exceeded, `RateLimitInterceptor` returns HTTP `429` with a `Retry-After` header and logs the hit asynchronously to `sys_rate_limit_log`.

</div>

Permission codes for management endpoints:

| Permission code | Scope |
| --- | --- |
| `sys:rate-limit:list` | List rules, inspect rule details, and query trigger logs |
| `sys:rate-limit:save` | Create or update rate limit rules |
| `sys:rate-limit:edit` | Enable or disable rate limit rules |
| `sys:rate-limit:remove` | Delete rules and clear trigger logs |

## Notes

- `/system/rate-limit/**`, `/actuator/health/**`, and `/error` are always exempted so rules cannot lock out management or probes.
- Only the platform super admin can manage dynamic rate limit rules.
- Trigger logs are not written in read-only demo mode.
- Behind a reverse proxy, configure [trusted proxies](/en/boot/open-api) so the `IP` dimension sees real client addresses.
- Use dynamic rate limiting for application quotas; keep connection limits and body size caps at the reverse proxy layer.

::: details Failover behavior when Redis is unavailable
When Redis is expected in production (not local dev fallback) and becomes temporarily unreachable:

- Regular business rules fall back to local LRU buckets with a `WARN` log instead of failing open.
- Security rules whose code or path contains `/auth/`, `login`, `captcha`, `sms-code`, `register`, or `password` fail closed and reject requests so authentication endpoints stay protected.
:::

## Verify

Create an `IP`-scoped rule for `/ping` allowing 5 requests per 60 seconds, then send 6 consecutive requests.

The first 5 requests return `200`; the 6th returns `429` with a `Retry-After` header. Check persisted trigger logs:

```sql
SELECT rule_code, request_path, http_method, limit_key, client_ip, create_time
FROM sys_rate_limit_log
ORDER BY id DESC
LIMIT 10;
```

## Next steps

<div class="ms-cards">

- [Configuration](/en/boot/configuration) Check Redis modes, global inbound XSS protection, and other backend toggles.
- [Open API](/en/boot/open-api) Configure request signatures, quotas, and IP allowlists for external callers.

</div>
