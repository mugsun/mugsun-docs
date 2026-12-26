# Dynamic rate limiting

Enforce runtime request quotas by path pattern, HTTP method, and four dimensions on Bucket4j without redeploying code, synced cluster-wide via Redis Pub/Sub.

## What it does

- Manage exact or Ant-pattern path rules (such as `/system/user/**`) under System Settings → Rate Limit Rules.
- Throttle traffic by HTTP method (`ALL`, `GET`, `POST`, `PUT`, `DELETE`, `PATCH`) and four scoping dimensions.
- Toggle or adjust quotas live without restarts; changing the window or limit switches bucket keys automatically.
- Evaluate every matching rule on each request so broad rules never mask stricter quotas.
- Review blocked hits under Trigger Logs by rule code, path, or client IP, with one-click cleanup.

| Dimension | Counter key | Unauthenticated behavior |
| --- | --- | --- |
| `GLOBAL` | `global` | All callers share one quota |
| `IP` | `ip:<clientIp>` | Counted per resolved client IP |
| `USER` | `u:<userId>` | Falls back to client IP when unauthenticated |
| `TENANT` | `t:<tenantId>` | Falls back to client IP when unauthenticated |

## Enable it

Dynamic rate limiting runs out of the box. At startup, `RateLimitRuleRegistry` loads active rules from `sys_rate_limit`.

`RateLimitBucketEngine` selects the bucket backend based on the active Redis mode:

| Runtime mode | Bucket engine | Multi-instance sync |
| --- | --- | --- |
| Standalone or Cluster Redis | Bucket4j + Lettuce CAS distributed buckets | Broadcasts reload via `mugsun:ratelimit:reload` |
| Local dev fallback (no Redis) | In-process LRU memory buckets (cap 10,000) | Applies immediately on the local process |

Distributed bucket keys follow `mugsun:rl:dyn:<ruleId>:<windowSeconds>:<limitCount>:<targetKey>`, so quota updates take effect cleanly without manual flushing.

## Use it

<div class="ms-steps">

### Create a rule

Open System Settings → Rate Limit Rules, click **Add Rule**, and enter the name, unique code, path pattern, HTTP method, and dimension.

### Set the quota window

Configure window length in seconds and allowed request count (for example, 60 requests per 60 seconds), keep status enabled, and save.

### Verify rejection behavior

When traffic exceeds the quota, `RateLimitInterceptor` returns HTTP `429` with a `Retry-After` header and logs the hit asynchronously to `sys_rate_limit_log`.

</div>

You can also create or update a rule directly through the management API (saving broadcasts a cluster reload automatically):

```bash
curl -s -X POST http://localhost:8080/system/rate-limit/submit \
  -H "Authorization: $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"ruleName":"Login IP guard","ruleCode":"auth-login-ip","pathPattern":"/auth/login","httpMethod":"POST","limitType":"IP","limitCount":10,"windowSeconds":60,"status":1}'
```

```json
{"code":200,"success":true,"data":null,"msg":"Rate limit rule saved and active","dataType":null}
```

Management permission codes:

| Permission code | Scope |
| --- | --- |
| `sys:rate-limit:list` | List rules, inspect rule details, and query trigger logs |
| `sys:rate-limit:save` | Create or update rate limit rules |
| `sys:rate-limit:edit` | Enable or disable rate limit rules |
| `sys:rate-limit:remove` | Delete rules and clear trigger logs |

## Notes

- `/system/rate-limit/**`, `/actuator/health/**`, and `/error` are always exempted so rules cannot lock out management or health probes.
- Only the platform super admin can manage dynamic rate limit rules.
- Trigger logs are not written in read-only demo mode.
- Behind a reverse proxy, configure [trusted proxies](/en/boot/open-api) so the `IP` dimension resolves real client addresses.
- Use dynamic rate limiting for application quotas; keep connection caps and request body size limits at the reverse proxy layer.

::: details Production pitfalls: fail-closed security routes when Redis drops
- When Redis is expected in production (not local dev fallback) and becomes temporarily unreachable, regular business rules fall back to in-process LRU buckets (cap 10,000) with a `WARN` log instead of failing open.
- Rules whose `ruleCode` or `pathPattern` contains `/auth/`, `login`, `captcha`, `sms-code`, `register`, or `password` are classified as security rules by `RateLimitBucketEngine.isSecurityRule`.
- Security rules fail closed immediately whenever Redis drops or fails to initialize, returning HTTP `429` with `Retry-After` equal to `windowSeconds` so login endpoints stay protected during outages.
- When local fallback buckets hit 10,000 entries, only the least recently accessed entry is evicted—never a full table clear—preventing key-flooding attacks from resetting active quotas.
:::

## Verify

Add an `IP`-scoped rule for `/ping` allowing 5 requests per 60 seconds, then send 6 consecutive requests:

```bash
for i in $(seq 1 6); do
  curl -s -o /dev/null -w "#$i HTTP %{http_code}\n" http://localhost:8080/ping
done
```

Requests 1–5 return `200`; request 6 returns `429` with a `Retry-After` header. Confirm the persisted trigger log:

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
