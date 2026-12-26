# 第一个定时任务

这一节编写一个每分钟统计笔记总数的后台任务，并演示多实例防重与租户上下文写法。

启动类已开启 `@EnableScheduling`，内置的日志清理与通知重试任务同样基于该机制运行。

<div class="ms-steps">

### 新建定时任务类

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
        log.info("笔记总数：{}", total);
    }
}
```

六位 cron 依次为秒、分、时、日、月、周；`@DistributedLock` 确保多实例部署时每次触发仅一台执行，锁名不要手写 `mugsun:` 前缀。

### 重新构建并观察日志

重新打包并启动后端，等到下一个整分钟，日志里将打印当前记录数：

```text
INFO ... com.mugsun.boot.note.NoteStatJob : 笔记总数：1
```

通过接口新增或删除笔记后，下一分钟的统计数字会随之变化。

</div>

## 后台任务的四条规则

| 关注点 | 说明 |
| --- | --- |
| 线程池大小 | 默认 `spring.task.scheduling.pool.size=2`，不要在任务内执行长时间同步阻塞 |
| 多实例互斥 | 使用 `@DistributedLock(..., onFail = LockFailAction.SKIP)` 避免重复执行 |
| 租户上下文 | 后台线程没有登录态，查租户表须包裹 `TenantContext.execute` 或 `TenantContext.ignore` |
| 复杂调度 | 需要在管理后台动态改 cron、看执行日志或分片重试时，改用 [PowerJob](/boot/features/job) |

::: details 访问租户隔离表时的写法与排障
读写带 `tenant_id` 的业务表时，必须显式切换租户上下文，否则查询会按默认租户或 fail-closed 规则被拦截：

```java
TenantContext.execute("000000", () -> {
    long count = tenantTableMapper.selectCountByQuery(QueryWrapper.create());
    log.info("默认租户记录数：{}", count);
});
```

任务未执行时，先确认类上已加 `@Component` 且在 `com.mugsun.boot` 扫描路径下。

同时检查是否运行在只读演示模式（`demo` 下写库类任务自动跳过）。
:::

## 下一步

<div class="ms-cards">

- [定时任务](/boot/features/job) 用 PowerJob 在管理后台统一配置、启停与追踪任务。
- [在代码里切换租户](/boot/tenant/context) 掌握 `TenantContext` 与异步线程池传播。
- [工作流](/boot/features/workflow) 为业务单据接入可视化审批流与 AI 预审。

</div>
