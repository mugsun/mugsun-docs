# SMS and mail

SMS and mail each have their own settings page. Business code sends through one notification API to several channels at once: in-app messages, mail and SMS.

![The notification template list: one row per template with its code, subject, channels and status](/screenshots/features/notify.png)

## What it does

- SMS Config registers SMS providers across 6 vendors: Aliyun (`alibaba`), Tencent Cloud (`tencent`), Huawei Cloud (`huawei`), Qiniu (`qiniu`), Yunpian (`yunpian`) and CTYUN (`ctyun`). Each tenant enables one and can send a test message to a phone number.
- Mail Templates maintain mail subjects and bodies, and can send a test mail from a template.
- Notify Channels turn the in-app, mail and SMS channels on or off and hold the mail server settings.
- Notify Templates use `${key}` placeholders and set the default channels.
- Every send is recorded per channel and recipient, and failed sends are retried on a schedule.

## Enable it

SMS is based on sms4j and mail on SMTP. Enable an SMS provider under SMS Config, and fill in the mail server and enable the mail channel under Notify Channels.

## Use it

Inject `NotifySendApi` into your code:

```java
notifySendApi.send("welcome",
	List.of(NotifyReceiver.of(userId, "Zhang San", "zhangsan@example.com", "13800000000")),
	Map.of("name", "Zhang San"));
```

Without channel arguments, the template's default channels are used. You can also list channels as the last arguments, for example `"in_app", "mail"`.

## Notes

- If any required parameter declared on the template is missing, the send fails immediately.
- The built-in welcome template `welcome` cannot be deleted or disabled.
- SMS keys and mail passwords are not shown again after saving; SMS AccessKey/SecretKey, code-generation datasource passwords, and job-server app passwords are stored encrypted (SM4).
- Huawei Cloud SMS additionally requires the API endpoint and sender number; Qiniu, Yunpian, and CTYun additionally require the template variable name (the parameter name carrying the verification code). Missing either, the config can neither be saved nor enabled.
- Mail port 465 uses implicit SSL and 587 uses STARTTLS; config keys `ssl` / `starttls` can override the port-based default.
- These settings pages are open only to the platform super admin.

## Verify

Open System Settings → Notify Templates and you will see the built-in welcome template.

After sending, look at the send records:

```sql
SELECT template_code, channel, receiver_contact, status, error_msg, retry_count
FROM sys_notify_record
ORDER BY create_time DESC
LIMIT 10;
```

There is one row per channel and recipient. Failed records have `status` set to `FAILURE` and the reason in `error_msg`.

## Next steps

<div class="ms-cards">

- [Messages and announcements](./message) How in-app messages reach online users in real time.
- [Features](./) Back to the list of built-in features.

</div>
