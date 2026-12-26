# Scheduled tasks

Manage CRON jobs, on-demand runs, and cluster-wide execution history from the admin console using PowerJob.

## What it does

- Create, edit, enable, disable, and delete jobs under Scheduled Tasks with `CRON` or manual (`API`) triggers.
- Run any job on demand and inspect the latest 20 execution instances and status codes.
- Register multiple PowerJob Server endpoints under Job Servers (`/system/job-server`) and switch by environment.
- Discover every Spring `BasicProcessor` bean automatically via `/system/job/processors`.

Three built-in processors ship in `mugsun-boot-core` (the tracking module adds analytics maintenance processors):

| Processor | Purpose |
| --- | --- |
| `DemoProcessor` | Sample job to verify scheduling and parameter passing |
| `LogCleanProcessor` | Trigger an immediate retention purge for access, error, and operation logs |
| `CacheEvictProcessor` | Evict allowlisted business Redis cache groups on demand |

## Enable it

PowerJob Server is not bundled in the default Docker Compose stack. Deploy PowerJob Server separately and pass these environment variables in production:

```bash
POWERJOB_ENABLED=true
POWERJOB_SERVER=127.0.0.1:7700
POWERJOB_APP_NAME=mugsun
POWERJOB_OPENAPI_PASSWORD=<your-app-password>
```

| Environment variable | Default | Description |
| --- | --- | --- |
| `POWERJOB_ENABLED` | `false` | Set to `true` to start the PowerJob Worker |
| `POWERJOB_SERVER` | Empty | PowerJob Server address as `host:port` |
| `POWERJOB_APP_NAME` | `mugsun` | Application name registered in PowerJob Server |
| `POWERJOB_OPENAPI_PASSWORD` | `mugsun` | OpenAPI password used by backend management calls |

Default worker properties live in `application.yml` (set `powerjob.worker.enabled: true` in `application-local.yml` for local testing):

```yaml
powerjob:
  worker:
    enabled: false
    app-name: mugsun
    server-address: 127.0.0.1:7700
    protocol: http
    store-strategy: disk
    port: 27777
```

## Use it

<div class="ms-steps">

### Implement a processor bean

Implement PowerJob's `BasicProcessor` as a Spring bean and restart so it appears in the processor dropdown:

```java
@Component
@ConditionalOnNotDemo
public class ReportSyncProcessor implements BasicProcessor {

	@Override
	public ProcessResult process(TaskContext context) {
		context.getOmsLogger().info("Running job with params={}", context.getJobParams());
		return new ProcessResult(true, "Completed");
	}
}
```

### Configure the trigger

Open System Settings → Scheduled Tasks, create a job, pick your processor, and enter a 6-field `CRON` expression or manual `API` trigger.

### Run and inspect instances

Enable the job or click **Run** immediately, then check instance status (`3` running, `4` failed, `5` succeeded).

</div>

For lightweight single-process tasks that do not need ops-managed schedules, use Spring `@Scheduled`; see [Your first scheduled job](/en/boot/tutorial/first-job).

## Notes

- Saving validates that the processor bean exists in Spring and that any `CRON` expression parses cleanly before calling PowerJob Server.
- Job server passwords are stored encrypted with SM4-GCM; both Scheduled Tasks and Job Servers are platform super admin only.
- Management permissions are `sys:job:list`, `sys:job:save`, `sys:job:edit`, `sys:job:run`, and `sys:job:remove`.
- Background processors run without an HTTP session; set tenant context explicitly or iterate tenants when touching tenant-scoped tables.

::: details Production pitfalls: worker registration and container networking
- PowerJob Server connects back to each worker on `powerjob.worker.port` (default `27777`, HTTP protocol). In Docker or Kubernetes across subnets, make sure the worker's advertised IP and port `27777` are reachable from PowerJob Server, or instances will stall on dispatch timeout.
- `app-name` and `POWERJOB_OPENAPI_PASSWORD` must match the app registered on PowerJob Server verbatim. When adding a Job Server in the console, `JobServerRegistry` verifies connectivity and credentials with a 3-second timeout and no redirects.
- Workers default to `store-strategy: disk` (embedded H2 task store). Read-only container filesystems or full disks prevent worker startup—mount a writable directory or switch to memory storage.
- Processors annotated with `@ConditionalOnNotDemo` are intentionally skipped in read-only demo mode so visitors cannot trigger cleanup jobs.
:::

## Verify

Query discovered processor beans to confirm your class is registered:

```bash
curl -s http://localhost:8080/system/job/processors -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":[{"className":"com.mugsun.boot.job.DemoProcessor","simpleName":"DemoProcessor"}],"msg":"Operation succeeded","dataType":null}
```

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
