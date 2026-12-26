# SMS and mail

Dispatch business notifications across in-app, email, and SMS through one Java API with per-recipient audit trails and automatic backoff retries.

![Notification Templates page: one row per template with code, subject, channels, and status](/screenshots/features/notify.png)

## What it does

- Configure 6 SMS vendors powered by sms4j under SMS Settings, keeping one active per tenant with test-send support.
- Maintain reusable HTML mail templates (including built-in `login_2fa` and `forget_password`) with test-mail delivery.
- Toggle `in_app`, `mail`, and `sms` channels and configure SMTP servers centrally under Notification Channels.
- Compose templates with `${key}` placeholders and default channels, including the built-in `welcome` template.
- Persist every channel-recipient pair in `sys_notify_record` and retry failures via distributed-lock backoff.

Supported SMS vendors and vendor-specific required fields:

| Category | Vendor | Extra required fields (beyond signature & template ID) |
| --- | --- | --- |
| `alibaba` | Aliyun SMS | None |
| `tencent` | Tencent Cloud SMS | None |
| `huawei` | Huawei Cloud SMS | Endpoint (`endpoint`) and sender number (`sender`) |
| `qiniu` | Qiniu SMS | Template variable name (`templateVar`) |
| `yunpian` | Yunpian SMS | Template variable name (`templateVar`) |
| `ctyun` | China Telecom Cloud SMS | Template variable name (`templateVar`) |

## Enable it

Create and enable a vendor under System Settings → SMS Settings, then configure SMTP settings and enable mail under System Settings → Notification Channels.

Tune retry scheduling live via system parameters:

| Parameter key | Default | Purpose |
| --- | --- | --- |
| `notify.retry.scan-interval-ms` | `60000` | Interval between retry scans in milliseconds |
| `notify.retry.max-times` | `3` | Maximum retry attempts before marking a record `DEAD` |
| `notify.retry.backoff-ms` | `300000` | Linear backoff base in milliseconds (5 minutes default) |

## Use it

Inject `NotifySendApi` in backend services (fanout runs asynchronously after transaction commit):

```java
// Send using the template's default channels
notifySendApi.send("welcome",
	List.of(NotifyReceiver.of(userId, "Alice", "alice@example.com", "13800000000")),
	Map.of("name", "Alice"));

// Override target channels explicitly
notifySendApi.send("welcome", receivers, Map.of("name", "Alice"), "in_app", "mail");
```

`NotifyService` validates and renders templates synchronously on the calling thread, persists `INIT` rows, and fans out asynchronously after commit so slow SMTP or SMS providers never block business transactions.

Delivery record statuses:

| Status | Meaning |
| --- | --- |
| `INIT` | Persisted and queued for delivery |
| `SUCCESS` | Delivered successfully (terminal) |
| `FAILURE` | Delivery failed; queued for backoff retry |
| `IGNORE` | Channel disabled or recipient missing contact info (terminal) |
| `DEAD` | Retry limit exhausted (terminal) |

## Notes

- Missing any required template placeholder fails immediately on the caller thread.
- The built-in `welcome` template cannot be disabled or deleted; `login_2fa` and `forget_password` mail templates are protected.
- SMS credentials and SMTP passwords are stored encrypted with SM4-GCM and omitted from responses; leave blank on edit to keep existing values.
- SMTP port 465 defaults to implicit SSL and port 587 defaults to STARTTLS (overridable via config), with a 3-second connect/read timeout.
- SMS, mail, and notification configuration pages are restricted to the platform super admin.

::: details Production pitfalls: fail-fast params, IGNORE vs FAILURE, and SMTP ports
- Template rendering runs synchronously before writing `INIT` rows, so missing `${key}` values throw immediately instead of failing silently in a background thread.
- Records marked `IGNORE` indicate a disabled channel or a recipient without an email address or phone number; they are terminal and never retried. Only `FAILURE` rows enter the retry loop until `SUCCESS` or `DEAD`.
- Port 465 uses implicit SSL while port 587 uses STARTTLS. If a corporate mail relay uses a non-standard port/TLS pairing, override the encryption mode explicitly in Notification Channels.
- In read-only demo mode, `NotifyService` logs a skip notice and suppresses all outbound SMS and email traffic.
:::

## Verify

Confirm the built-in `welcome` template appears under System Settings → Notification Templates, trigger a send, and inspect delivery rows:

```sql
SELECT template_code, channel, receiver_contact, status, error_msg, retry_count
FROM sys_notify_record
ORDER BY create_time DESC
LIMIT 10;
```

Each recipient-channel pair creates one row; failed entries record error details in `error_msg`.

## Next steps

<div class="ms-cards">

- [Messages and announcements](./message) See how `in_app` notifications push to browsers over WebSocket.
- [Keys and encryption](/en/boot/crypto-keys) Review SM4-GCM protection for stored SMS and mail secrets.

</div>
