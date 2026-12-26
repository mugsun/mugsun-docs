# Tenants and plans

From one-click tenant onboarding and server-side plan enforcement to hot-switching dedicated databases or schemas, this guide covers the full multi-tenant lifecycle.

Platform superadmins manage tenants, plans, and tenant datasources centrally under **Tenant Operations** in the admin console.

![Tenant management page listing each tenant with its plan, account limit, status, and expiry time](/screenshots/tenant/tenant-list.png)

## Create a tenant

Open **Tenant Operations -> Tenants**, click **New Tenant**, and fill in the name, contact, account limit, expiry time, and plan.

On save, `TenantService` generates a 6-digit random code that is never reused (avoiding `000000`) and seeds four defaults in an isolated transaction:

| Resource | Default value | Details |
| --- | --- | --- |
| Department | Same as tenant name | Root department (`parent_id = 0`) for the tenant |
| Post | `default` | Default post name |
| Role | `admin` | All-data scope (`data_scope = 1`) |
| Admin user | `admin` | Assigned to the default department and post with `must_change_password = 1` |

After creation, a dialog displays the tenant code, admin username, and one-time password. API callers receive the password in `data.initialPassword`.

The one-time password is shown only once. Copy it right away; the tenant admin must change it on first sign-in before using other pages.

On the sign-in screen, enter the tenant code, username, and password. Leaving the tenant code blank targets platform tenant `000000`.

## Status, expiry and account limit

`TenantValidator` enforces tenant lifecycle rules consistently across sign-in and every authenticated request:

| Rule | Enforcement |
| --- | --- |
| Disabled or expired | Blocks new sign-ins; active sessions immediately receive 403 on protected endpoints |
| Account quota | `-1` means unlimited; user creation runs under the `quotaLocked` distributed lock to prevent concurrent over-allocation |
| Local cache | Tenant and plan snapshots use a 60-second tenant-agnostic local TTL cache, evicted immediately on write |

Platform tenant `000000` cannot be disabled or deleted. Deleting another tenant logically deletes its users, roles, departments, posts, and external credentials in one transaction.

Credential cleanup covers `sys_tenant_datasource`, OAuth clients, API keys, and `TenantCredentialPurger` extensions (such as AI keys).

After the transaction commits, the backend unregisters any runtime datasource pools and revokes Redis OAuth access and refresh tokens.

## Plans and server-side enforcement

Create a plan under **Tenant Operations -> Tenant Plans**, select the allowed feature menus, and bind it to a tenant. Changes take effect immediately; tenants without a plan have no plan restrictions.

![Tenant plans page listing each plan with its menu count, status, and remarks](/screenshots/tenant/tenant-package.png)

`TenantPackageModules` enforces plans dynamically on every request, not only by hiding UI menus. Even a tenant admin holding wildcard `*` is constrained:

- Requests outside the bound plan return 403 with a plan restriction message.
- Disabled or missing plans fail closed instead of falling back to unrestricted access.
- Besides `/system/*`, both `/api/mcp` and `/v1` are gated by the AI plan routes.
- Cross-module read-only helper suffixes (`select`, `code-select`, `batch`, `tree`, `lazy-tree`) and personal endpoints (workbench, personal messages) are exempt.

## Tenant datasources

Under **Tenant Operations -> Tenant Datasources**, platform superadmins can configure a dedicated database or dedicated schema for an existing tenant via `/system/tenant-datasource/*`.

| Stage | Validation and behavior |
| --- | --- |
| Probe before save | Enabled configs run `testConnection` (including schema existence checks) before persisting; unreachable configs fail with 400 |
| Identity lock | `tenant_code` cannot be changed after creation; leaving password blank or `******` keeps the stored ciphertext |
| Hot switching | `TenantDataSourceRegistry.register` or `unregister` runs right after transaction commit |

## Platform endpoints

Every authenticated request passes through `TenantGuardInterceptor` in four stages against the decoded normalized lookup path:

<div class="ms-flow">

1. Platform route guard: enforces full-method, global-config write, and platform-content write tiers.
2. Lifecycle check: verifies that the session tenant exists, is active, and has not expired.
3. Header consistency: rejects requests whose `X-Tenant-Id` header disagrees with the session tenant.
4. Plan enforcement: runs `TenantValidator.validatePackage` to block features outside the bound plan.

</div>

`TenantPackageModules` classifies platform routes into three tiers:

| Tier | Representative paths | Allowed callers |
| --- | --- | --- |
| Platform superadmin only (all methods) | `/system/tenant*`, `/system/monitor`, `/system/security`, `/system/online`, `/system/oss`, `/system/cache`, `/system/job*`, `/system/gen*`, `/system/api-key` | Platform superadmin only (`000000` + `admin`) |
| Global config (write-protected) | `/system/menu`, `/system/dict`, `/system/param`, `/system/holiday`, `/system/client` | Read-only `GET` for all tenants; writes require platform superadmin |
| Shared platform content (write-protected) | `/system/region`, `/system/help`, `/system/changelog` | Read-only `GET` for all tenants; writes require platform tenant (`/system/help/view` exempt) |

## Verify

After creating a tenant named "Demo Store" bound to a "Basic" plan, check the tenant row and its four seeded records (replace `226994` with the generated code):

```sql
SELECT tenant_code, tenant_name, status, account_count, package_id
FROM sys_tenant
WHERE is_deleted = 0
ORDER BY tenant_code;

SELECT 'dept' AS kind, dept_name AS name FROM sys_dept WHERE tenant_id = '226994' AND is_deleted = 0
UNION ALL SELECT 'post', post_name FROM sys_post WHERE tenant_id = '226994' AND is_deleted = 0
UNION ALL SELECT 'role', role_code FROM sys_role WHERE tenant_id = '226994' AND is_deleted = 0
UNION ALL SELECT 'user', username FROM sys_user WHERE tenant_id = '226994' AND is_deleted = 0;
```

Inspect the bound plan route keys:

```sql
SELECT t.tenant_code, p.name, p.menu_keys
FROM sys_tenant t
LEFT JOIN sys_tenant_package p ON p.id = t.package_id AND p.is_deleted = 0
WHERE t.is_deleted = 0
ORDER BY t.tenant_code;
```

Sign in as that tenant's admin, change the one-time password, copy the token as shown in [Get a token](/en/boot/tutorial/first-api#get-a-token), and test enforcement:

```bash
TOKEN='<copied Authorization value>'
curl -s "http://localhost:8080/system/user/page?pageNum=1&pageSize=10" -H "Authorization: $TOKEN"
curl -s "http://localhost:8080/system/role/page?pageNum=1&pageSize=10" -H "Authorization: $TOKEN"
```

When the plan includes only `User` and `Dept`, the user page succeeds while the role page returns `code: 403` with the plan restriction message.

::: details Production operations pitfalls
- Enabling a dedicated schema returns `400`: saving an enabled datasource runs a 3-second `testConnection` and dialect schema existence probe—create the target schema first.
- Spoofing `X-Tenant-Id` fails closed: `TenantGuardInterceptor` compares the header against the authenticated session tenant and rejects mismatches immediately.
- Cleanup after deleting a tenant: after commit, the backend unregisters live Hikari pools, invokes all `TenantCredentialPurger` beans, and revokes Redis OAuth tokens.
- Multi-instance plan refresh: tenant/plan caches evict immediately on the writing node and expire across peer nodes within the 60-second TTL.
:::

## Next steps

<div class="ms-cards">

- [Switch tenants in code](./context) Manage tenant context in scheduled jobs, async tasks, and Outbox.
- [Data permissions](/en/boot/datascope/) Filter rows further by department or owner inside a tenant.

</div>
