# Server monitor and cache

Inspect live JVM and HTTP metrics, export business database Markdown docs, and manage Redis caches strictly inside a 5-prefix allowlist.

![Server Monitor page: five metric cards with Database Docs and Refresh buttons at top right](/screenshots/features/monitor.png)

## What it does

- Display five live metric cards covering JVM memory, process CPU, live threads, uptime, and HTTP request volume.
- Expose Spring Boot Actuator liveness/readiness probes and a Prometheus scrape endpoint.
- Export all business database table schemas to Markdown via `DbDocService`.
- Browse, inspect, and evict Redis keys strictly within allowlisted business cache groups.

## Enable it

Both features start automatically with the backend. Actuator exposure is configured in `application.yml`:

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

Wire Kubernetes probes directly to the dedicated Actuator probe paths:

```yaml
livenessProbe:
  httpGet:
    path: /actuator/health/liveness
    port: 8080
readinessProbe:
  httpGet:
    path: /actuator/health/readiness
    port: 8080
```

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

Open System Settings → Cache Management (`sys:cache:manage`). The left pane lists allowed cache groups and the right pane paginates keys inside the chosen group.

![Cache Management page: cache groups on the left and keys under mugsun:serial on the right](/screenshots/features/cache.png)

For defense in depth, `CacheKeyWhitelist.ALLOWED_GROUPS` explicitly permits only 5 business prefixes:

| Allowed prefix | Usage |
| --- | --- |
| `mugsun:serial` | Serial number increment counters |
| `mugsun:dict` | Dictionary cache entries |
| `mugsun:config` | Business config cache entries |
| `mugsun:param` | System parameter cache entries |
| `mugsun:region` | Administrative region cache entries |

- Click **View** to see key type, remaining TTL in seconds (`-1` means no expiry), and string value.
- Click **Clear** or **Clear Group** to delete matching Redis keys immediately.

## Notes

- Cache Management and Database Docs are restricted to the platform super admin.
- Auth tokens (`Authorization:*`, `mugsun:auth:*`), TOTP replay keys, rate-limit buckets, and tracking queues sit outside the allowlist and are denied by default.
- Clearing `mugsun:serial` counters never causes duplicate numbers; the next call resumes safely from the last database record.
- Database Docs covers the primary business database only and excludes the separate `mugsun_track` database.
- Pass the raw token in the `Authorization` header when calling protected Actuator endpoints—do not prepend `Bearer `.

::: details Production pitfalls: strict cache allowlist, Prometheus auth, and split probes
- `CacheKeyWhitelist.allowedGroup` rejects wildcards (`*`, `?`, `[`, `{`) and any prefix outside the exact 5 groups; scheduled cleanup (`CacheEvictProcessor`) enforces the identical allowlist.
- When scraping `/actuator/prometheus` from Prometheus, send a raw `Authorization` token carrying `sys:monitor:list`; adding a `Bearer ` prefix fails authentication.
- Point Kubernetes `livenessProbe` and `readinessProbe` at `/actuator/health/liveness` and `/actuator/health/readiness` separately so a transient Redis blip stops traffic without triggering crash-loop restarts.
:::

## Verify

Check health and readiness probes without signing in:

```bash
curl -s http://localhost:8080/actuator/health
```

```json
{"status":"UP","groups":["liveness","readiness"]}
```

Read live thread metrics and list allowlisted cache groups with a raw token:

```bash
curl -s http://localhost:8080/actuator/metrics/jvm.threads.live -H "Authorization: $TOKEN"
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
