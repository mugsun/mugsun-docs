# 第一个定时任务

写一个每分钟统计笔记数的任务，一次配齐多实例 `@DistributedLock` 防重与后台线程 `TenantContext` 上下文。

启动类已开启 `@EnableScheduling`，内置日志清理与通知重试任务同样运行在同一调度机制上。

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

六位 cron 依次是秒、分、时、日、月、周；`@DistributedLock` 保证多实例每次仅一台执行，锁名不要手写 `mugsun:` 前缀。

### 重启并观察整分钟日志

重新构建并启动后端，等到下一个整分钟，日志里将打印当前统计结果：

```text
INFO ... com.mugsun.boot.note.NoteStatJob : 笔记总数：1
```

调用接口新增或删除笔记，下一分钟日志里的计数会实时刷新。

</div>

## 后台任务与虚拟线程的四条守则

| 关注点 | 实践规则 |
| --- | --- |
| 调度线程池 | 默认 `spring.task.scheduling.pool.size=2`，耗时操作请异步投递，切勿阻塞调度线程 |
| 多实例防重 | 加上 `@DistributedLock(..., onFail = LockFailAction.SKIP)`，生产设 `mugsun.lock.type=redis` |
| 租户上下文 | 后台线程没有登录态，访问带 `tenant_id` 的表必须包裹 `TenantContext.execute` 或 `ignore` |
| 虚拟线程异步 | `@Async` 任务通过 `TenantTaskDecorator` 自动透传租户与 MDC，裸 `new Thread` 不会透传 |

::: details 访问租户表代码与新手踩坑排查
后台线程直接查租户表会触发 fail-closed 抛出 `TenantException`，须显式声明租户作用域：

```java
TenantContext.execute("000000", () -> {
    long count = tenantTableMapper.selectCountByQuery(QueryWrapper.create());
    log.info("平台租户记录数：{}", count);
});
```

| 现象 | 原因与解决办法 |
| --- | --- |
| 查租户表报 `TenantException` | 后台线程无会话，用 `TenantContext.execute(tenantId, ...)` 或 `TenantContext.ignore(...)` 包裹 |
| 虚拟线程或 `CompletableFuture` 丢租户 | 注入平台线程池（已挂 `TenantTaskDecorator`），不要直接 `new Thread` 或默认 `ForkJoinPool` |
| 整分钟没打任何日志 | 检查 `@Component`、包路径在 `com.mugsun.boot` 下，且未启用 `demo` 只读模式 |
| 需要在管理后台动态改 cron 或分片重试 | 改用内置集成的 [PowerJob 定时任务](/boot/features/job) |
:::

## 下一步

<div class="ms-cards">

- [定时任务](/boot/features/job) 接入 PowerJob，在管理后台动态启停、分片与查日志。
- [在代码里切换租户](/boot/tenant/context) 掌握 `TenantContext`、虚拟线程与 Outbox 传播规则。
- [工作流](/boot/features/workflow) 为业务单据接入 Warm-Flow 可视化审批与 AI 预审。

</div>
