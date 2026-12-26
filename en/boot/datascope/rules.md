# Data and API scope rules

Tighten row visibility on a table or add a role allowlist to a sensitive endpoint at runtime—no code changes or redeployments required.

Platform superadmins manage both live catalogs in `sys_data_scope` (table ceilings) and `sys_api_scope` (endpoint role allowlists).

## Data scope ceiling rules (`sys_data_scope`)

`sys_data_scope` imposes an upper bound on a controlled table beyond individual role scopes, managed by `SysDataScopeController` (`/system/data-scope/*`).

In **System Management -> Data Permissions**, click **Add Rule** and fill in:

| Field | Constraints |
| --- | --- |
| Name and resource code | Letters, digits, underscores, and colons (max 64 chars), unique globally |
| Table, dept column, user column | Lowercase identifiers starting with a letter; dept and user columns must differ |
| Ceiling (`scope_type`) | Accepts 1 (`ALL`), 2 (`DEPT`), 3 (`DEPT_AND_CHILD`), or 4 (`SELF`) |
| Status | Only one enabled rule is allowed per table at a time |

![Data permissions page showing sys_user · Own department under Currently Active](/screenshots/datascope/data-scope-rules.png)

On save or delete, `DataScopeRuleLoader` refreshes the in-memory `DataScopeRuleIndex` snapshot immediately with no restart:

- Enabling a rule registers the table in `DataScopeTables` automatically; disabling or deleting unregisters it (`sys_user` always remains registered).
- When a user's role scope is broader than the ceiling, the engine narrows it to the ceiling; when the role is already stricter, the role scope stands. Rules never widen access.
- Ceilings apply even to roles configured with `ALL`, including tenant admins.

## Endpoint scope rules (`sys_api_scope`)

`sys_api_scope` adds a role allowlist on top of specific endpoint paths, storing role grants in `sys_role_api_scope` via `SysApiScopeController` (`/system/api-scope/*`).

| Endpoint & permission code | Purpose |
| --- | --- |
| `GET /system/api-scope/page` (`sys:api-scope:list`) | List endpoint rules with granted role counts |
| `POST /system/api-scope/submit` (`sys:api-scope:save`) | Create or update a path rule and reload `ApiScopeIndex` immediately |
| `GET /system/api-scope/roles` / `POST /grant` (`sys:api-scope:grant`) | Query and assign roles permitted to call the path |
| `POST /system/api-scope/remove` (`sys:api-scope:remove`) | Delete rules and grants so the path reverts to default access |

`ApiScopeGuard` intercepts requests before controller invocation:

- Platform superadmins always pass. Other signed-in callers hitting an enabled rule must hold a granted role or receive 403.
- If the snapshot is not yet loaded (`ApiScopeIndex.isLoaded()` is `false`), requests fail closed to avoid startup bypass windows.
- Paths must contain at least two segments (such as `/system/user/page`), and public auth paths (`/auth/login`, `/auth/captcha*`, `/auth/register`, password recovery) are blocked from enrollment to prevent self-lockout.

## Verify

Create a `sys_data_scope` rule on `sys_user` with department column `dept_id`, user column `id`, and ceiling **Own department**.

Confirm `sys_user · Own department` appears under **Currently Active**, then inspect active rules in SQL:

```sql
SELECT resource_code, table_name, dept_column, user_column, scope_type, status
FROM sys_data_scope
WHERE is_deleted = 0 AND status = 1;

SELECT resource_code, scope_path, scope_type, status
FROM sys_api_scope
WHERE is_deleted = 0 AND status = 1;
```

Calling `GET /system/user/page` as an admin now returns only users in the admin's department, matching (replace `2001` with the admin's department ID):

```sql
SELECT count(*)
FROM sys_user
WHERE tenant_id = '000000' AND is_deleted = 0 AND dept_id = 2001;
```

If the admin has no department, 0 rows are returned. Disabling the rule immediately restores full-tenant visibility.

::: details Endpoint rule curl recipe and anti-lockout guards
Create an endpoint allowlist rule for `/system/user/export` as platform superadmin:

```bash
curl -s -X POST http://localhost:8080/system/api-scope/submit \
  -H "Authorization: $ADMIN_TOKEN" -H 'Content-Type: application/json' \
  -d '{"resourceCode":"user:export:guard","scopePath":"/system/user/export","scopeType":1,"status":1}'
```

- Public auth endpoints (`/auth/login`, `/auth/captcha*`, `/auth/register`, and password recovery) are rejected at save time so misconfiguration can never lock out the platform.
- `sys_data_scope` ceilings only narrow access, never widen it; both indexes fail closed while `isLoaded()` is `false`.
:::

## Next steps

<div class="ms-cards">

- [Enable on an endpoint](./annotation) Rules apply only to queries annotated with `@DataScope`, alongside `UserDataScopeGuard` on writes.
- [Multi-tenancy](/en/boot/tenant/) Review the three-mode tenant isolation layer that runs before data permissions.

</div>
