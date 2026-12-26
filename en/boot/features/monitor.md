# Server monitor and cache

Server Monitor displays live JVM memory, CPU, and HTTP traffic metrics and exports database schema docs. Cache Management lets you inspect and evict Redis keys strictly within an explicit business allowlist.

![Server Monitor page: five metric cards with Database Docs and Refresh buttons at top right](/screenshots/features/monitor.png)

## What it does

- Show five metric cards for JVM memory, process CPU, live threads, uptime, and HTTP request volume.
- Expose Spring Boot Actuator liveness/readiness probes and a Prometheus scrape endpoint.
- Export all business database table schemas to Markdown via `DbDocService`.
- Browse, inspect, and clear Redis keys grouped by allowlisted business prefixes.

## Enable it

Both views start with the backend automatically. Actuator exposure is configured in `application.yml`:

```yaml
management:
  endpoint:
    health:
      probes:
        enabled: true
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
  prometheus:
    metrics:
      export:
        enabled: true
```

| Endpoint | Access requirement | Purpose |
| --- | --- | --- |
| `/actuator/health` | Public | Overall health probe (including `liveness` and `readiness`) |
| `/actuator/info` | Public | Basic application metadata |
| `/actuator/metrics` | Login + `sys:monitor:list` | List and inspect Micrometer metrics |
| `/actuator/prometheus` | Login + `sys:monitor:list` | Scrape metrics in Prometheus text format |

## Use it

### View server metrics

Open System Settings → Server Monitor to read live metrics and click **Refresh** to resample:

| Card | Actuator metric | Description |
| --- | --- | --- |
| JVM Memory | `jvm.memory.used` | Used memory compared against `jvm.memory.max` |
| Process CPU | `process.cpu.usage` | Backend JVM process CPU usage |
| JVM Threads | `jvm.threads.live` | Current live thread count |
| Uptime | `process.uptime` | Elapsed time since process start |
| HTTP Requests | `http.server.requests` | Total count, cumulative latency, and recent max latency |

Memory and CPU progress bars turn red above 90%.

### Export database docs

Click **Database Docs** (`GET /system/monitor/db-doc`, requires `sys:monitor:db-doc`) to preview all business tables and download a Markdown schema reference.

Each table becomes a section listing column names, types, nullability, and SQL comments.

### Inspect and clear cache keys

Open System Settings → Cache Management (`sys:cache:manage`). The left pane lists allowed cache groups and the right pane shows keys in the selected group.

![Cache Management page: cache groups on the left and keys under mugsun:serial on the right](/screenshots/features/cache.png)

For security isolation, `CacheKeyWhitelist` enforces an explicit allowlist of 5 business prefixes only:

| Allowed prefix | Usage |
| --- | --- |
| `mugsun:serial` | Serial number increment counters |
| `mugsun:dict` | Dictionary cache entries |
| `mugsun:config` | Business config cache entries |
| `mugsun:param` | System parameter cache entries |
| `mugsun:region` | Administrative region cache entries |

- Click **View** to see key type, TTL in seconds (`-1` means no expiry), and string value.
- Click **Clear** or **Clear Group** to delete matching Redis keys immediately.

## Notes

- Cache Management and Database Docs are restricted to the platform super admin.
- Auth tokens (`Authorization:*`, `mugsun:auth:*`), TOTP replay keys, rate-limit buckets, and tracking queues are outside the allowlist and cannot be inspected or deleted here.
- Clearing `mugsun:serial` counters never causes duplicate numbers; the next call resumes from the last database record.
- Database Docs covers the primary business database only and excludes the separate `mugsun_track` database.
- Send the raw token in the `Authorization` header when calling protected Actuator endpoints; do not prepend `Bearer `.

## Verify

Check health and readiness probes without signing in:

```bash
curl -s http://localhost:8080/actuator/health
```

```json
{"status":"UP","groups":["liveness","readiness"]}
```

Read a metric with an authorized token:

```bash
curl -s http://localhost:8080/actuator/metrics/jvm.threads.live -H "Authorization: $TOKEN"
```

List allowlisted cache groups and key counts:

```bash
curl -s http://localhost:8080/system/cache/groups -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":[{"name":"mugsun:serial","count":3},{"name":"mugsun:region","count":1}],"msg":"Operation succeeded","dataType":null}
```

## Next steps

<div class="ms-cards">

- [Logs and auditing](./log) Review slow API access logs, error logs, and OTLP trace export.
- [Serial numbers](./serial-number) Learn how `mugsun:serial` counters recover from the database.
- [Security checklist](/en/boot/security-checklist) Confirm Actuator exposure rules before production rollout.
- [Tenants and plans](/en/boot/tenant/manage) Review endpoints restricted to the platform super admin.

</div>
