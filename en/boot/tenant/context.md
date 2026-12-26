# Switch tenants in code

HTTP requests inherit a tenant from the session or open token, but scheduled jobs, virtual-thread async tasks, and outbox relays have no session and must declare a tenant scope explicitly.

Querying a tenant-isolated table without an active scope fails closed with `TenantException`, preventing silent cross-tenant reads.

## Run under a specific tenant

`TenantContext.execute` switches to a target tenant for a scoped block and restores the previous value in `finally`, making nested calls safe:

```java
long count = TenantContext.execute("226994",
	() -> userMapper.selectCountByQuery(QueryWrapper.create()));
```

## Ignore tenant isolation

`TenantContext.ignore` suppresses the `tenant_id` predicate inside a scoped block for platform-wide reads or cascade cleanup:

```java
List<SysTenant> all = TenantContext.ignore(
	() -> tenantMapper.selectListByQuery(QueryWrapper.create()));
```

`TenantContext.ignore` is the only sanctioned bypass. Never call MyBatis-Flex's `withoutTenantCondition` directly.

Ignoring tenant isolation removes only the `tenant_id` predicate and never disables `@DataScope` data permissions.

## Async tasks and trace propagation

`@Async` methods run on the JDK 21 virtual-thread executor configured in `AsyncConfig` with `MAX_CONCURRENCY = 256`.

The executor attaches `TenantTaskDecorator`, which captures three contexts on the submitting thread and clears them on worker exit:

| Captured context | Purpose |
| --- | --- |
| `TenantContext.current()` | Prevents cross-tenant leakage across virtual-thread execution |
| SLF4J `MDC` | Preserves `traceId` and `spanId` in async logs |
| Micrometer `ContextSnapshot` | Propagates Observation and OpenTelemetry tracing spans |

Custom executors do not carry this decorator by default. Attach it explicitly when needed:

```java
executor.setTaskDecorator(new TenantTaskDecorator());
```

## Core context bridge and Outbox

At startup, `MugsunTenantContextBridge` registers `TenantContext` as the `TenantContextProvider` behind `mugsun-core`'s `TenantContextHolder`.

Through this bridge, transactional Outbox components stay tenant-aware end to end:

- `OutboxTemplate` persists the active `tenantId` alongside each outbox event.
- `OutboxRelay` switches into the event's tenant before delivery and restores the thread state afterward.

## Cache prefix and credential purgers

JetCache uses `bean:tenantKeyConvertor` (`TenantKeyConvertor`) globally so every `@Cached` method isolates cache entries by tenant.

Keys are serialized via `Jackson3KeyConvertor`. When no tenant context is active, the prefix falls back to `-` to separate platform entries from tenant data.

Optional modules that store tenant-scoped external credentials can implement `TenantCredentialPurger` to join tenant deletion transactions:

```java
@Component
public class CustomCredentialPurger implements TenantCredentialPurger {

	@Override
	public void purgeByTenantCode(String tenantCode) {
		// Caller is already inside TenantContext.ignore and the tenant-removal transaction
	}
}
```

For example, the AI module registers `AiSecretTenantPurger` so deleting a tenant cascades to `ai_secret`.

## Verify

Query the user table directly inside a scheduled task with no session:

```java
@Scheduled(fixedDelay = 60000)
public void count() {
	userMapper.selectCountByQuery(QueryWrapper.create());
}
```

The log records a `TenantException` because the framework blocks unisolated queries when no tenant context exists.

Wrap the query in `TenantContext.execute("226994", ...)` and the count matches:

```sql
SELECT count(*) FROM sys_user WHERE tenant_id = '226994' AND is_deleted = 0;
```

Wrap it in `TenantContext.ignore(...)` and the count matches the cross-tenant total:

```sql
SELECT count(*) FROM sys_user WHERE is_deleted = 0;
```

::: details Async virtual-thread pitfalls
- `CompletableFuture.supplyAsync(...)` defaults to the common `ForkJoinPool` and drops both tenant context and MDC—pass the Spring `TaskExecutor` wired with `TenantTaskDecorator`:

```java
CompletableFuture.supplyAsync(() -> userMapper.selectCountByQuery(QueryWrapper.create()), taskExecutor);
```

- `TenantContext.ignore` bypasses only `tenant_id`, never `@DataScope`; nest `DataScopeContext.without(...)` as well when an internal count must skip both.
- Never call `TenantManager.withoutTenantCondition` directly; `TenantSurfaceGuardTest` enforces `TenantContext.ignore` as the sole bypass entry point.
:::

## Next steps

<div class="ms-cards">

- [Your first scheduled job](/en/boot/tutorial/first-job) Write a background task that sets a tenant scope explicitly.
- [Your first cache](/en/boot/tutorial/first-cache) Cache a method whose keys inherit the tenant prefix automatically.
- [Data permissions](/en/boot/datascope/) Review the row-level permission layer orthogonal to tenant isolation.

</div>
