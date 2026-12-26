# Enable on an endpoint

Data permissions take effect only inside query methods annotated with `@DataScope`, and only on tables registered in `DataScopeTables`.

## Annotate query methods

Place `@DataScope` on a controller or service query method:

```java
@GetMapping("/page")
@SaCheckPermission("demo:note:query")
@DataScope
public R<Page<Note>> page(@RequestParam(defaultValue = "1") long pageNum,
		@RequestParam(defaultValue = "10") long pageSize) {
	return R.data(noteMapper.paginate(pageNum, pageSize, QueryWrapper.create()));
}
```

At runtime, row predicates are injected automatically in three steps with no manual SQL concatenation:

<div class="ms-flow ms-flow--3">

1. `DataScopeAspect` resolves all role scopes, department subtrees, and custom SQL under `DataScopeContext.without` and stores them in `DataScopeContext`.
2. `MugsunDataScopeDialect` overrides MyBatis-Flex's `prepareAuth` hook for `SELECT` queries, including pagination `COUNT`.
3. `DataScopeEngine` checks `DataScopeTables` and table ceilings, then appends the `OR` union predicate to `QueryWrapper`.

</div>

`MugsunDataScopeDialect.create` selects identifier quoting and pagination syntax from `SqlDialect`, supporting PG-family databases, Oracle/Dameng DM8, MySQL, and SQL Server.

::: warning Primary-key lookups and write endpoints
`prepareAuth` intercepts only `SELECT` queries using `QueryWrapper`. `selectOneById` bypasses this hook, so use `QueryWrapper` when fetching detail rows under `@DataScope`.
:::

## Register controlled tables

Only `sys_user` (`dept_id`, `id`) is registered out of the box.

To include a business table, add department and owner columns (such as `dept_id` and `create_by`) and register it in one of two ways:

| Registration path | When to use |
| --- | --- |
| Add an enabled rule under **Data Permissions** in the admin console | Takes effect immediately at runtime and can also enforce a table ceiling; see [Data and API scope rules](./rules) |
| Call `DataScopeTables.register("demo_note", "dept_id", "create_by")` at startup | Keeps registration versioned with the module; repeated calls are idempotent |

Unregistered tables are never filtered even when queried inside a `@DataScope` method.

## Write-path guard: `UserDataScopeGuard`

Because `@DataScope` intercepts only `SELECT`, write endpoints (update, delete, disable, reset password, role assignment) must explicitly verify that the target row is inside the caller's scope.

User management provides `UserDataScopeGuard` for pre-write and post-write checks within the transaction (platform superadmins are exempt):

```java
DataScopeContext.Ctx scope = userDataScopeGuard.operatorScope();
userDataScopeGuard.assertCovers(scope, targetUserId);
// Perform the mutation, then re-verify with the same pre-write snapshot
userDataScopeGuard.assertStillCovers(scope, targetUserId);
```

- `operatorScope()` relies on the `@DataScope` aspect, so it must be invoked through another Spring bean rather than self-invoked.
- Re-checking with the pre-write snapshot prevents an operator from widening their own scope by changing their own department or role in the same save.
- If the updated user falls outside the caller's original scope, `assertStillCovers` throws an exception and rolls back the transaction.

## Bypass data permissions

Use `DataScopeContext.without` to temporarily skip data scope injection for internal counts or uniqueness checks (reentrant):

```java
long total = DataScopeContext.without(
	() -> noteMapper.selectCountByQuery(QueryWrapper.create()));
```

## Verify

Assume `demo_note` has `dept_id` and `create_by` columns and is registered as a controlled table.

When a user with **Self only** calls the page endpoint, the returned count matches (replace `1001` with the user ID):

```sql
SELECT count(*)
FROM demo_note
WHERE is_deleted = 0 AND create_by = 1001;
```

When the user's scope is **Own department**, the returned count matches (replace `2001` with the department ID):

```sql
SELECT count(*)
FROM demo_note
WHERE is_deleted = 0 AND dept_id = 2001;
```

The built-in user pagination endpoint already carries `@DataScope` and can be verified directly using the steps on the previous page.

## Next steps

<div class="ms-cards">

- [Data and API scope rules](./rules) Register controlled tables dynamically or lock endpoints down with `sys_api_scope`.
- [Data permissions](./) Review all six data scope rules and their predicates.

</div>
