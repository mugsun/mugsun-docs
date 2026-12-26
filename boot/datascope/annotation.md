# 在接口上启用

给分页或列表查询加 `@DataScope`，无需手写拼接部门条件即可按角色自动过滤数据行。

注解只在标了 `@DataScope` 的查询方法内激活，且只过滤已登记在 `DataScopeTables` 的受控表。

## 标注查询方法

在控制器或服务的查询方法上标注 `@DataScope`：

```java
@GetMapping("/page")
@SaCheckPermission("demo:note:query")
@DataScope
public R<Page<Note>> page(@RequestParam(defaultValue = "1") long pageNum,
		@RequestParam(defaultValue = "10") long pageSize) {
	return R.data(noteMapper.paginate(pageNum, pageSize, QueryWrapper.create()));
}
```

方法执行时按三步自动注入过滤条件，业务 SQL 无需手写拼接：

<div class="ms-flow ms-flow--3">

1. `DataScopeAspect` 旁路预解析当前用户全部角色范围、部门子树和自定义 SQL，写入 `DataScopeContext`。
2. `MugsunDataScopeDialect` 覆写 `prepareAuth`，拦截 `SELECT` 与分页 count。
3. `DataScopeEngine` 核对受控表与表级收紧规则，向 `QueryWrapper` 注入 `OR` 并集条件。

</div>

`MugsunDataScopeDialect.create` 按 `SqlDialect` 自动适配四大数据库方言族的引号与分页语法。

::: warning 按主键查询与写接口边界
`prepareAuth` 只拦截走 `QueryWrapper` 的 `SELECT` 查询。

`selectOneById` 不经过方言钩子，按 ID 查详情请改用 `QueryWrapper`。
:::

## 登记受控表

框架默认内置的受控表只有 `sys_user`（部门列 `dept_id`，本人列 `id`）。

业务表需具备部门列与本人列（例如 `dept_id` 与 `create_by`），并经以下任一方式登记：

| 登记方式 | 适用场景 |
| --- | --- |
| 在管理后台「数据权限」新增启用规则 | 运行时动态生效，可同时设置表级收紧上限，见[数据权限规则](./rules) |
| 启动期调用 `DataScopeTables.register("demo_note", "dept_id", "create_by")` | 随业务模块代码固化登记，重复调用幂等覆盖 |

未登记的表即便在 `@DataScope` 方法里查询也不会注入过滤条件。

## 写操作守卫：`UserDataScopeGuard`

由于数据权限只覆盖 `SELECT`，修改、删除、停用等写操作须显式复核目标行是否仍在范围内。

系统用户管理内置 `UserDataScopeGuard`，在事务内执行写前与写后双校验（平台超管免检）：

```java
DataScopeContext.Ctx scope = userDataScopeGuard.operatorScope();
userDataScopeGuard.assertCovers(scope, targetUserId);
// 执行更新，随后用同一份操作前快照复核
userDataScopeGuard.assertStillCovers(scope, targetUserId);
```

- `operatorScope()` 带 `@DataScope` 切面，必须通过其他 Spring Bean 调用，不可在类内部自调。
- 写后复核沿用操作前的范围快照，防止操作者在同一次保存里改了自己的部门或角色来绕过校验。
- 若保存后目标用户落到原范围之外，`assertStillCovers` 抛异常触发事务回滚。

## 跳过数据权限

在统计、唯一性校验等内部查询中，用 `DataScopeContext.without` 临时旁路（支持嵌套重入）：

```java
long total = DataScopeContext.without(
	() -> noteMapper.selectCountByQuery(QueryWrapper.create()));
```

## 验证

假设 `demo_note` 已包含 `dept_id` 和 `create_by` 列并完成受控表登记。

数据范围为「仅本人数据」的用户调用分页接口时，返回条数与下面查询一致（替换 `1001` 为用户 ID）：

```sql
SELECT count(*)
FROM demo_note
WHERE is_deleted = 0 AND create_by = 1001;
```

数据范围为「本部门数据」时，返回条数与下面查询一致（替换 `2001` 为部门 ID）：

```sql
SELECT count(*)
FROM demo_note
WHERE is_deleted = 0 AND dept_id = 2001;
```

内置的用户分页接口已标注 `@DataScope`，可直接按上一页的步骤完成实测。

::: details 常见踩坑与生产边界
- 按主键查详情请改用 `QueryWrapper.create().eq("id", id)`，`selectOneById` 不走 `prepareAuth`。
- `userDataScopeGuard.operatorScope()` 依赖 AOP 代理，禁止在同类内部用 `this` 自调。
- 角色配置 `CUSTOM_SQL` 时，`CustomSqlDataRule` 会自动包括号，避免顶层 `OR` 穿透租户隔离或逻辑删除条件。
- 与 `@TenantRouted` 混用时，先完成数据源路由与租户隔离，再注入数据权限条件。
:::

## 下一步

<div class="ms-cards">

- [数据权限与接口规则](./rules) 在管理后台动态登记受控表，或配置 `sys_api_scope` 接口路径权限。
- [数据权限](./) 回看六种数据范围对应的规则类与过滤条件。

</div>
