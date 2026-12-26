# Dynamic rate limiting

Set request quotas by API path and HTTP method, counted globally or per IP, user or tenant. Rules saved in the admin console broadcast over Redis and take effect at once.

## What it does

- Maintain path rules under System Settings → Rate Limit with exact paths or Ant patterns such as `/system/user/**`.
- Limit by HTTP method (`ALL`, `GET`, `POST`, etc.) and four scopes (`GLOBAL`, `IP`, `USER`, `TENANT`).
- Enable or disable individual rules without restarting the backend.
- Inspect blocked requests under the Hit Logs tab by rule code, request path or client IP, and clear logs when needed.

## Enable it

No extra configuration is required. It is active by default in the monolith.

On startup, enabled rules are loaded from `sys_rate_limit`. Multi-instance deployments count tokens in Redis and broadcast reloads over the `mugsun:ratelimit:reload` Pub/Sub channel.

When local development runs without Redis, counting falls back to in-memory buckets.

## Use it

1. Open System Settings → Rate Limit and click Add Rule.
2. Enter the rule name, unique code, path pattern, HTTP method and scope.
3. Set the window in seconds and allowed requests (for example 60 requests per 60 seconds), keep it enabled and save.

When a request exceeds the quota, the server returns HTTP `429` with a `Retry-After` header and records a row asynchronously in `sys_rate_limit_log`.

Permission codes for the rule endpoints:

| Permission code | Purpose |
| --- | --- |
| `sys:rate-limit:list` | List rate limit rules and hit logs |
| `sys:rate-limit:save` | Create or edit rate limit rules |
| `sys:rate-limit:edit` | Enable or disable rate limit rules |
| `sys:rate-limit:remove` | Delete rate limit rules and clear hit logs |

## Notes

- Dynamic rate limiting enforces application-level quotas; edge connection and body-size limits should still be set on your reverse proxy.
- `/system/rate-limit/**`, `/actuator/health` and `/error` are protected by a built-in allowlist so a rule cannot lock out the management page.
- Hit logs are not written in read-only demo mode.
- The Rate Limit page is open only to the platform super admin.

## Verify

Create a rule on `/ping` allowing 5 requests per 60 seconds and send 6 requests in a row. The first 5 return `200`, and the 6th returns `429` with `Retry-After`.

Check the stored hit logs:

```sql
SELECT rule_code, request_path, http_method, limit_key, client_ip, create_time
FROM sys_rate_limit_log
ORDER BY id DESC
LIMIT 10;
```

## Next steps

<div class="ms-cards">

- [Configuration](/en/boot/configuration) Check global inbound XSS protection and other backend switches.
- [Open API](/en/boot/open-api) Configure signatures, rate limits and IP allowlists for external callers.

</div>
