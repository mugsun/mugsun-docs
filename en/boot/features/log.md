# Logs and auditing

Automatically capture logins, write operations, and API traffic across six log types, backed by an SM3 hash chain and SM2 tamper-evident signatures.

![Operation Log page: Integrity Verify dialog showing a valid chain and verified record count](/screenshots/features/log-oper-verify.png)

## What it does

| Log type | What is recorded | Table |
| --- | --- | --- |
| Login log | Login result, IP, geo-location, and grant type | `sys_login_log` |
| Operation log | Write parameters, operator, duration, and tamper-evident hash chain | `sys_oper_log` |
| Access log | HTTP status, latency, and `X-Trace-Id` | `sys_api_log` |
| Error log | Unhandled exceptions, stack traces, and handling workflow | `sys_error_log` |
| General log | Custom business events written via `UsualLogService` | `sys_usual_log` |
| Data audit | Before/after snapshots and `@AuditField` diffs | `sys_data_audit` |

- `OperationLogService` computes an SM3 chain hash and SM2 signature per record; full verification pinpoints the first tampered ID.
- `AuditMask` redacts passwords, secrets, tokens, and PII before persistence, including escaped nested JSON strings.
- Operation logs stream keyset-paginated CSV exports up to 100,000 rows in constant memory with formula-injection protection.
- Access, error, and operation logs clean up automatically by retention days while maintaining a chain truncation anchor.

## Enable it

All six log types run out of the box. Tune the following parameters under System Settings → Parameters without restarting:

| Parameter key | Default | Purpose |
| --- | --- | --- |
| `monitor.access-log.sample-rate` | `100` | Percentage of GET requests recorded in access logs (0 to 100) |
| `monitor.access-log.slow-ms` | `1000` | Latency threshold in milliseconds to flag a slow endpoint |
| `monitor.log.retention-days` | `30` | Retention days for access and error logs (1 to 3650) |
| `monitor.oper-log.retention-days` | `180` | Retention days for operation logs (180 days default for MLPS Level 3) |

Sampling applies to GET requests only; slow requests are always recorded. File, tracking, WebSocket, and API-doc paths are excluded from access logs.

Additional logging and observability settings:

| Setting | Default | Description |
| --- | --- | --- |
| `mugsun.log.format` | `plain` | Set to `json` for structured ECS JSON console logs |
| `mugsun.trace.otlp.enabled` | `false` | Export HTTP and virtual-thread spans over OTLP HTTP |
| `mugsun.ip2region.enabled` | `false` | Populate `login_location` when an offline `xdb-path` is configured |
| `mugsun.crypto.gm-enabled` | `true` | When `false`, the general digest facade `GmDigestUtil` falls back to SHA-256 |

## Use it

All six views live under System Settings in the admin console.

### Operation logs and `@OperationLog`

Write endpoints are captured automatically by `AutoAuditAspect` with the title "Auto audit". Annotate with `@OperationLog` to set a custom title or record a GET endpoint:

```java
@OperationLog("Export regions")
@GetMapping("/export")
public void export(HttpServletResponse response) {
    // ...
}
```

Exclude noisy write paths via `mugsun.oper-log.exclude-paths`; see [Configuration](/en/boot/configuration).

### SM3 + SM2 tamper-evident hash chain and verification

When `OperationLogService` appends a record, it locks the chain head row `sys_oper_log_chain` inside the transaction and guards against forks with a unique index on `chain_prev`:

1. Read the latest global `record_hash` as `prev_hash` (genesis value is `0`).
2. Compute `record_hash = SM3(canonicalFields | prev_hash)` over operator, IP, HTTP method, URI, method signature, masked params, status, and error message.
3. Sign `record_hash` with the dedicated audit signing key via `Sm2Util.signHex(record_hash)`.

Open System Settings → Operation Log and click **Integrity Verify**. If tampering is detected, the API pinpoints the first affected `tamperedId` and its cause:

```json
{"code":200,"success":true,"data":{"valid":false,"tamperedId":189460988842000105,"reason":"Record content tampered","verifiedBefore":42},"msg":"Operation succeeded","dataType":null}
```

| Reason | Diagnostic meaning |
| --- | --- |
| Hash chain broken (record deleted or inserted) | `prev_hash` does not match the previous `record_hash` |
| Record content tampered | Recomputed SM3 hash does not match stored `record_hash` |
| Invalid signature (forged record) | Hash matches, but SM2 signature verification fails |

Before deleting expired operation logs, `LocalLogCleanPort` stores the last removed record's `id:record_hash` in parameter `monitor.oper-log.chain-anchor`. Full verification resumes from that anchor without false chain breaks.

### Stream-export operation logs

Call `GET /system/oper-log/export?maxRows=100000` to download a UTF-8 CSV streamed in keyset batches:

```bash
curl -s "http://localhost:8080/system/oper-log/export?maxRows=10000" \
  -H "Authorization: $TOKEN" -o oper-log.csv
```

Memory stays constant regardless of row count, and cells starting with `=`, `+`, `-`, or `@` are prefixed with a single quote to prevent spreadsheet formula injection.

### Record data changes

Annotate tracked entity fields with `@AuditField` and call `AuditService.record` with before and after snapshots:

```java
@AuditField("Nickname")
private String nickname;

@AuditField(value = "Status", dict = "user_status")
private Integer status;
```

```java
auditService.record("sys_user", user.getId().toString(), before, after, operator);
```

Pass `null` for `before` on create, `null` for `after` on delete, or both on update. Strip sensitive fields such as passwords before recording.

### Handle error logs and write general logs

Unhandled exceptions land in Error Log with status "Pending". Operators can mark each entry as "Handled" or "Ignored" with a note.

Write custom business events through `UsualLogService` with level `info`, `debug`, `warn`, or `error` (content truncates at 1000 characters):

```java
usualLogService.record("warn", "order-sync", "Order sync failed: " + reason, null);
```

### Unlock locked accounts

When an account hits the failed-login threshold, an **Unlock** button appears on its row in Login Log. Clicking it clears both the account lock key and the SMS phone lock key.

Thresholds are governed by `security.login.fail-max` (default 5) and `security.login.lock-minutes` (default 10).

## Notes

- Chain verification (`GET /system/oper-log/verify`) requires platform super admin and permission `sys:oper-log:verify`.
- Data audit logs are visible to the platform super admin only; built-in user edits write data audit entries automatically.
- `AuditMask` includes `code` in its sensitive key list, so business fields named `code` appear as `***` in operation logs.
- Unauthenticated write audits queue up to `mugsun.audit.anonymous-max-pending` (default 64) before falling back to synchronous writes.
- Login logs, general logs, and data audit records are not purged automatically.

::: details Production pitfalls: tamperedId triage, retention anchors, and cluster SM2 keys
- If verification reports a broken hash chain right after manual SQL cleanup, rows were deleted outside `LocalLogCleanPort` without updating `monitor.oper-log.chain-anchor` (`id:record_hash`). Never purge `sys_oper_log` by hand; always use scheduled retention or `LogCleanProcessor`.
- If SM3 hashes match but verification reports an invalid signature, nodes are not sharing the same audit SM2 key pair—or a container restarted without persisting `<mugsun.home>/audit-sign-sm2.key`.
- Inject `MUGSUN_SIGN_PRIVATE_KEY` and `MUGSUN_SIGN_PUBLIC_KEY` via environment variables across every cluster instance; see [Keys and encryption](/en/boot/crypto-keys).
- Because `AuditMask` redacts fields named `code`, correlate opaque payloads with `X-Trace-Id` in `sys_api_log` when debugging business parameters.
:::

## Verify

Verify the latest 100 operation log records (omit `limit` to verify the entire chain in 1000-row cursor batches):

```bash
curl -s "http://localhost:8080/system/oper-log/verify?limit=100" -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":{"valid":true,"verified":100,"message":"Audit chain intact, verified 100 records"},"msg":"Operation succeeded","dataType":null}
```

Inspect consecutive chain links directly in SQL:

```sql
SELECT id, title, request_uri, prev_hash, record_hash
FROM sys_oper_log
ORDER BY id DESC
LIMIT 3;
```

## Next steps

<div class="ms-cards">

- [Configuration](/en/boot/configuration) Anonymous audit queue limits, exclusion paths, and OTLP trace settings.
- [Keys and encryption](/en/boot/crypto-keys) Generate, inject, and manage the audit-signing SM2 key pair.
- [Scheduled tasks](./job) Run `LogCleanProcessor` on demand to purge expired logs.
- [Error reference](/en/guide/errors) Look up causes and fixes by error message.

</div>
