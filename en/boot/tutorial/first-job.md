# Your first scheduled job

This tutorial adds a background job that counts notes every minute, with distributed locking for multi-instance deployments and safe tenant handling.

`@EnableScheduling` is already active on the application launcher and powers built-in log cleanup and notification retries.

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

### Rebuild and check logs

Rebuild and restart the backend. At the next full minute, the log prints:

```text
INFO ... com.mugsun.boot.note.NoteStatJob : Total notes: 1
```

Adding or deleting a note updates the printed total on the next minute.

</div>

## Four rules for background jobs

| Concern | Guidance |
| --- | --- |
| Scheduler pool | Default `spring.task.scheduling.pool.size=2`; avoid long blocking calls in scheduled tasks |
| Multi-instance safety | Use `@DistributedLock(..., onFail = LockFailAction.SKIP)` to prevent duplicate runs |
| Tenant context | Background threads have no session; wrap tenant queries in `TenantContext.execute` or `TenantContext.ignore` |
| Managed scheduling | Use [PowerJob](/en/boot/features/job) when you need console UI editing, run logs, or sharded retries |

::: details Querying tenant-isolated tables and troubleshooting
When accessing tables with `tenant_id`, always bind a tenant explicitly:

```java
TenantContext.execute("000000", () -> {
    long count = tenantTableMapper.selectCountByQuery(QueryWrapper.create());
    log.info("Default tenant rows: {}", count);
});
```

If the job never fires, verify `@Component` is present under `com.mugsun.boot`, check that the cron expression has six fields, and confirm you are not running with the `demo` profile (which disables write jobs).
:::

## Next steps

<div class="ms-cards">

- [Scheduled tasks](/en/boot/features/job) Manage, pause, and trace distributed jobs via PowerJob.
- [Switch tenants in code](/en/boot/tenant/context) Use `TenantContext` and async thread propagation safely.
- [Workflow](/en/boot/features/workflow) Wire business records into Warm-Flow approvals and AI pre-review.

</div>
