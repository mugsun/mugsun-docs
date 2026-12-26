# Data permissions

Function permissions control which actions a user can invoke; data permissions decide which rows inside a tenant they can see.

They are completely orthogonal to multi-tenancy: tenant isolation always runs first, followed by role-based row filtering.

<TenantDataScopeDiagram />

## Six data scope rules

Each role stores one data scope in `sys_role.data_scope`, mapped to `DataScopeConstants` and six built-in rules:

| Value | Constant & rule class | Scope | Generated predicate |
| --- | --- | --- | --- |
| 1 | `ALL` / `AllDataRule` | All data | No row predicate injected |
| 2 | `DEPT` / `DeptDataRule` | Own department | Department column equals current user's department |
| 3 | `DEPT_AND_CHILD` / `DeptAndChildDataRule` | Own department and children | Department column in current department subtree |
| 4 | `SELF` / `SelfDataRule` | Self only | Owner column equals current user ID |
| 5 | `CUSTOM_DEPT` / `CustomDeptDataRule` | Custom departments | Department column in departments checked in `sys_role_dept` |
| 6 | `CUSTOM_SQL` / `CustomSqlDataRule` | Custom SQL | WHERE fragment stored in `sys_role.custom_sql` |

`CustomSqlDataRule` wraps every SQL fragment in parentheses so a top-level `OR` inside the fragment can never bypass tenant isolation or soft-delete predicates.

## Union semantics and fail-closed defaults

`DataScopeEngine` combines all of a user's roles with `OR` union semantics and fails closed whenever scope data is missing:

- If any role has `ALL`, no predicate is added unless a tighter table rule exists in `sys_data_scope`.
- If the user has no department, no roles, or an empty custom department list, the engine injects `1 = 0` or `= -1` instead of falling back to all rows.
- If the rule snapshot has not finished loading (`DataScopeRuleIndex.isLoaded()` is `false`), queries also inject `1 = 0`.

## Configure on a role

In **System Management -> Roles**, create or edit a role and pick scope 1 through 5 under **Data Scope**. When choosing custom departments, check the visible departments in the tree.

![Add role dialog showing the five options in the Data Scope dropdown](/screenshots/datascope/role-data-scope.png)

Only platform superadmins may assign `ALL` or `CUSTOM_SQL`. Custom SQL is not exposed in the dropdown and is submitted via `customSql` on `POST /system/role/submit`.

## Verify

Create a role whose data scope is **Self only**, assign it to user `zhangsan`, and grant **User Management** in menu permissions.

Verify the user, role, and data scope with SQL:

```sql
SELECT u.username, r.role_code, r.data_scope
FROM sys_user u
JOIN sys_user_role ur ON ur.user_id = u.id AND ur.is_deleted = 0
JOIN sys_role r ON r.id = ur.role_id AND r.is_deleted = 0
WHERE u.is_deleted = 0 AND u.tenant_id = '000000'
ORDER BY u.username;
```

Confirm `data_scope` is `4` for `zhangsan`. Signing in as `zhangsan` and calling `GET /system/user/page` returns `totalRow = 1`.

An admin calling the same endpoint receives all active users in the tenant, matching:

```sql
SELECT count(*) FROM sys_user WHERE tenant_id = '000000' AND is_deleted = 0;
```

## Next steps

<div class="ms-cards">

- [Enable on an endpoint](./annotation) Annotate queries with `@DataScope`, register tables, and guard writes with `UserDataScopeGuard`.
- [Data and API scope rules](./rules) Configure table-level ceilings in `sys_data_scope` and endpoint rules in `sys_api_scope`.
- [Multi-tenancy](/en/boot/tenant/) Review the three-mode tenant isolation layer that runs before data permissions.

</div>
