# Your first scheduled job

Write a background job that counts notes every minute—wired up with multi-instance `@DistributedLock` protection and safe `TenantContext` handling from day one.

`@EnableScheduling` is already active on the launcher and drives built-in log cleanup and notification retries.

<div class="ms-steps">

### Create the job class

```java
// note/NoteStatJob.java
package com.mugsun.boot.note;

import com.mugsun.boot.note.mapper.NoteMapper;
import com.mugsun.core.lock.annotation.DistributedLock;
import com.mugsun.core.lock.annotation.LockFailAction;
import com.mybatisflex.core.query.QueryWrapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class NoteStatJob {

    private static final Logger log = LoggerFactory.getLogger(NoteStatJob.class);
    private final NoteMapper noteMapper;

    public NoteStatJob(NoteMapper noteMapper) {
        this.noteMapper = noteMapper;
    }

    @Scheduled(cron = "0 * * * * *")
    @DistributedLock(name = "job:note-stat", onFail = LockFailAction.SKIP)
    public void run() {
        long total = noteMapper.selectCountByQuery(QueryWrapper.create());
        log.info("Total notes: {}", total);
    }
}
```

The six cron fields are second, minute, hour, day, month, and weekday. `@DistributedLock` ensures only one instance runs per tick—omit the `mugsun:` prefix because the starter adds it automatically.

### Rebuild and watch the minute tick

Rebuild and restart the backend. At the next full minute, the log prints:

```text
INFO ... com.mugsun.boot.note.NoteStatJob : Total notes: 1
```

Create or delete notes via the API and watch the count update on the next minute.

</div>

## Four rules for jobs and virtual threads

| Concern | Recommended practice |
| --- | --- |
| Scheduler pool | Default `spring.task.scheduling.pool.size=2`; offload heavy work asynchronously so ticks never stall |
| Multi-instance dedup | Add `@DistributedLock(..., onFail = LockFailAction.SKIP)` and set `mugsun.lock.type=redis` in prod |
| Tenant context | Background threads carry no session; wrap queries on `tenant_id` tables in `TenantContext.execute` or `ignore` |
| Virtual threads & `@Async` | Platform executors use `TenantTaskDecorator` to propagate tenant + MDC; raw `new Thread` does not |

::: details Querying tenant tables and common pitfalls
Querying a tenant-isolated table from a background thread fails closed with `TenantException` unless you bind a tenant scope explicitly:

```java
TenantContext.execute("000000", () -> {
    long count = tenantTableMapper.selectCountByQuery(QueryWrapper.create());
    log.info("Platform tenant rows: {}", count);
});
```

| Symptom | Cause and fix |
| --- | --- |
| `TenantException` in scheduled job | Wrap the query in `TenantContext.execute(tenantId, ...)` or `TenantContext.ignore(...)` |
| Tenant lost inside virtual threads or futures | Submit to the Spring async executor (`TenantTaskDecorator`), not `new Thread` or default `ForkJoinPool` |
| Job never logs on the minute | Verify `@Component`, package under `com.mugsun.boot`, and that `demo` read-only mode is off |
| Need dynamic cron edits, sharding, or run UI | Switch to [PowerJob scheduled tasks](/en/boot/features/job) |
:::

## Next steps

<div class="ms-cards">

- [Scheduled tasks](/en/boot/features/job) Manage dynamic schedules, retries, and logs with PowerJob.
- [Switch tenants in code](/en/boot/tenant/context) Deep dive into `TenantContext`, virtual threads, and Outbox propagation.
- [Workflow](/en/boot/features/workflow) Connect business records to Warm-Flow approvals and AI pre-review.

</div>
