# Scheduled tasks

Scheduled tasks integrate with PowerJob. The admin console manages jobs through `JobController` over PowerJob OpenAPI while PowerJob Server schedules execution on backend worker processes.

## What it does

- Create, edit, enable, disable, and delete jobs under Scheduled Tasks with `CRON` or manual (`API`) triggers.
- Trigger any job on demand and inspect the latest 20 execution instances and statuses.
- Register multiple PowerJob Server endpoints under Job Servers (`/system/job-server`) and switch by environment.
- Discover every Spring `BasicProcessor` bean automatically via `/system/job/processors`.

Three built-in processors ship in `mugsun-boot-core` (the tracking module adds analytics maintenance processors):

| Processor | Purpose |
| --- | --- |
| `DemoProcessor` | Sample job to verify scheduling and parameter passing |
| `LogCleanProcessor` | Trigger an immediate retention purge for access, error, and operation logs |
| `CacheEvictProcessor` | Evict allowlisted business Redis cache groups on demand |

## Enable it

PowerJob Server is not bundled in the default Docker Compose stack. Deploy PowerJob Server separately and set these environment variables in production:

```bash
POWERJOB_ENABLED=true
POWERJOB_SERVER=127.0.0.1:7700
POWERJOB_APP_NAME=mugsun
POWERJOB_OPENAPI_PASSWORD=<your-app-password>
```

| Environment variable | Default | Description |
| --- | --- | --- |
| `POWERJOB_ENABLED` | `false` | Set to `true` to enable the PowerJob Worker |
| `POWERJOB_SERVER` | Empty | PowerJob Server address as `host:port` |
| `POWERJOB_APP_NAME` | `mugsun` | Application name registered in PowerJob Server |
| `POWERJOB_OPENAPI_PASSWORD` | `mugsun` | OpenAPI password used by backend management calls |

For local development, set `powerjob.worker.enabled: true` in `application-local.yml`.

## Use it

<div class="ms-steps">

### Implement a processor bean

Implement PowerJob's `BasicProcessor` and register it as a Spring bean, then restart so it appears in the processor dropdown.

### Configure the trigger

Open System Settings → Scheduled Tasks, create a job, select the processor, and enter a 6-field `CRON` expression or manual `API` mode.

### Run and inspect instances

Enable the job or click **Run** immediately, then check instance status (`3` running, `4` failed, `5` succeeded).

</div>

For lightweight single-process tasks that do not need admin console management, use Spring `@Scheduled`; see [Your first scheduled job](/en/boot/tutorial/first-job).

## Notes

- Saving validates that the processor bean is registered and that any `CRON` expression is valid before calling PowerJob Server.
- Job server credentials are stored encrypted with SM4-GCM; both Scheduled Tasks and Job Servers are platform super admin only.
- Management permissions are `sys:job:list`, `sys:job:save`, `sys:job:edit`, `sys:job:run`, and `sys:job:remove`.

## Verify

When PowerJob Server is stopped, the page returns a clear connection error instead of HTTP 500. Once running, trigger a job and inspect PowerJob's database:

```sql
SELECT instance_id, job_id, status, actual_trigger_time
FROM instance_info
ORDER BY id DESC
LIMIT 5;
```

Status `5` indicates success and `actual_trigger_time` is a millisecond timestamp. Prepend `oms.table-prefix` if configured on PowerJob Server.

## Next steps

<div class="ms-cards">

- [Your first scheduled job](/en/boot/tutorial/first-job) Write a simple `@Scheduled` method when you do not need external scheduling.
- [Configuration](/en/boot/configuration) Check production environment variables and scheduler settings.

</div>
