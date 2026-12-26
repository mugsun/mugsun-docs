# 在代码里切换租户

HTTP 请求自带登录会话或开放令牌，但定时任务、异步虚拟线程与消息投递没有会话，必须显式绑定租户。

未绑定上下文直接查询租户表时，框架会按 fail-closed 直接抛 `TenantException`，杜绝静默串租户。

## 指定租户

`TenantContext.execute` 在指定作用域内切到目标租户，结束时自动恢复外层旧值，支持嵌套重入：

```java
long count = TenantContext.execute("226994",
	() -> userMapper.selectCountByQuery(QueryWrapper.create()));
```

## 忽略租户

`TenantContext.ignore` 在作用域内不施加租户过滤，用于平台级的跨租户读取或级联清理：

```java
List<SysTenant> all = TenantContext.ignore(
	() -> tenantMapper.selectListByQuery(QueryWrapper.create()));
```

`TenantContext.ignore` 是唯一允许的忽略入口，勿直接调用 `withoutTenantCondition`。

忽略租户只关闭 `tenant_id` 条件，不会关闭 `@DataScope` 数据权限。

## 异步任务与追踪透传

`@Async` 任务运行在 `AsyncConfig` 虚拟线程执行器上，并发上限 `MAX_CONCURRENCY = 256`。

执行器内置 `TenantTaskDecorator`，提交任务时一次性捕获三类上下文并在工作线程结束时清理：

| 捕获上下文 | 作用 |
| --- | --- |
| `TenantContext.current()` | 防止虚拟线程复用导致租户串号 |
| SLF4J `MDC` | 保留异步日志的 `traceId` 与 `spanId` |
| Micrometer `ContextSnapshot` | 透传 Observation 与 OpenTelemetry 追踪链路 |

自建线程池不会自动带装饰器，按需显式挂载即可：

```java
executor.setTaskDecorator(new TenantTaskDecorator());
```

## 跨框架桥接与 Outbox

`MugsunTenantContextBridge` 启动时向 `TenantContextHolder` 注册租户上下文提供方。

借助这层桥接，本地消息表组件自动保持租户上下文一致：

- `OutboxTemplate` 写库时持久化当前有效 `tenantId`。
- `OutboxRelay` 后台投递消息时自动切入记录对应的租户，并在完成后恢复线程现场。

## 缓存与凭据清理扩展

JetCache 通过 `TenantKeyConvertor`（`bean:tenantKeyConvertor`）为 `@Cached` 键加上租户前缀。

底层使用 `Jackson3KeyConvertor` 序列化键对象；无租户上下文时前缀为 `-`，自然与租户缓存隔开。

可选模块若有独立的租户开放凭据，可实现 `TenantCredentialPurger` 接口接入删租户事务：

```java
@Component
public class CustomCredentialPurger implements TenantCredentialPurger {

	@Override
	public void purgeByTenantCode(String tenantCode) {
		// 调用方已在 TenantContext.ignore 与删租户同一事务中
	}
}
```

例如 AI 模块的 `AiSecretTenantPurger` 实现了该接口，删除租户时自动级联清理 `ai_secret`。

## 验证

在没有登录会话的定时任务中直接查询用户表：

```java
@Scheduled(fixedDelay = 60000)
public void count() {
	userMapper.selectCountByQuery(QueryWrapper.create());
}
```

日志会记录 `TenantException`，提示缺少租户上下文并拒绝无隔离查询。

改用 `TenantContext.execute("226994", ...)` 包裹后，返回结果与下面查询一致：

```sql
SELECT count(*) FROM sys_user WHERE tenant_id = '226994' AND is_deleted = 0;
```

改用 `TenantContext.ignore(...)` 包裹后，返回结果与跨租户全量查询一致：

```sql
SELECT count(*) FROM sys_user WHERE is_deleted = 0;
```

::: details 异步虚拟线程与常见误用排查
- `supplyAsync` 默认走 `ForkJoinPool` 会丢租户；须传挂 `TenantTaskDecorator` 的执行器：

```java
CompletableFuture.supplyAsync(() -> userMapper.selectCountByQuery(QueryWrapper.create()), taskExecutor);
```

- `TenantContext.ignore` 不关 `@DataScope`，如需双跳过须再套 `DataScopeContext.without`。
- 禁止直接调 `TenantManager.withoutTenantCondition`，`TenantSurfaceGuardTest` 会拦截。
:::

## 下一步

<div class="ms-cards">

- [第一个定时任务](/boot/tutorial/first-job) 编写一个无会话后台任务并指定租户上下文。
- [第一个缓存](/boot/tutorial/first-cache) 使用自动带租户前缀的 JetCache 缓存。
- [数据权限](/boot/datascope/) 了解与租户隔离正交的行级数据权限。

</div>
