# SMS and mail

SMS gateways and mail templates are managed in the admin console, while backend code calls one unified API to fan out across in-app, mail, and SMS channels with automatic retries.

![Notification Templates page: one row per template with code, subject, channels, and status](/screenshots/features/notify.png)

## What it does

- Manage 6 SMS vendors powered by sms4j under SMS Settings, keeping one active per tenant with test-send support.
- Maintain reusable mail templates (including built-in `login_2fa` and `forget_password`) with test-mail delivery.
- Toggle `in_app`, `mail`, and `sms` channels and configure SMTP settings under Notification Channels.
- Define templates with `${key}` placeholders and default channels, including the built-in `welcome` template.
- Persist every channel-recipient delivery in `sys_notify_record` and retry failures with distributed-lock backoff.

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

Create and enable a vendor under System Settings → SMS Settings, and configure SMTP credentials under System Settings → Notification Channels.

Retry scheduling can be tuned live via system parameters:

| Parameter key | Default | Purpose |
| --- | --- | --- |
| `notify.retry.scan-interval-ms` | `60000` | Interval between retry scans in milliseconds |
| `notify.retry.max-times` | `3` | Maximum retry attempts before marking a record `DEAD` |
| `notify.retry.backoff-ms` | `300000` | Linear backoff base in milliseconds (5 minutes default) |

## Use it

Inject `NotifySendApi` in backend services:

```java
notifySendApi.send("welcome",
	List.of(NotifyReceiver.of(userId, "Alice", "alice@example.com", "13800000000")),
	Map.of("name", "Alice"));
```

Omit channels to use the template's defaults, or pass explicit channel codes such as `"in_app", "mail"`.

Delivery record statuses:

| Status | Meaning |
| --- | --- |
| `INIT` | Persisted and queued for delivery |
| `SUCCESS` | Delivered successfully (terminal) |
| `FAILURE` | Delivery failed; queued for backoff retry |
| `IGNORE` | Channel disabled or recipient missing contact info (terminal) |
| `DEAD` | Retry limit exhausted (terminal) |

## Notes

- Missing any required template parameter causes the send call to fail immediately.
- The built-in `welcome` notification template cannot be disabled or deleted; `login_2fa` and `forget_password` mail templates are protected.
- SMS credentials and SMTP passwords are stored encrypted with SM4-GCM and omitted from API responses; leave blank on edit to keep existing values.
- SMTP port 465 uses implicit SSL and port 587 uses STARTTLS (overridable via config), with a 3-second connect/read timeout.
- SMS, mail, and notification configuration pages are restricted to the platform super admin.

## Verify

Confirm the built-in `welcome` template appears under System Settings → Notification Templates, send a notification, and inspect delivery records:

```sql
SELECT template_code, channel, receiver_contact, status, error_msg, retry_count
FROM sys_notify_record
ORDER BY create_time DESC
LIMIT 10;
```

Each recipient-channel pair creates one row; failed entries record details in `error_msg`.

## Next steps

<div class="ms-cards">

- [Messages and announcements](./message) See how `in_app` notifications push to browsers over WebSocket.
- [Keys and encryption](/en/boot/crypto-keys) Review SM4-GCM protection for stored SMS and mail secrets.

</div>
