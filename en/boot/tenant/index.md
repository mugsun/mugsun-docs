# Multi-tenancy

A single deployment can mix all three isolation tiers side by side: shared-table row isolation, dedicated schemas, and dedicated databases.

Standard tenants share the primary pool via automatic `tenant_id` filtering with zero extra databases, while regulated or enterprise tenants can switch to an isolated schema or database right from the admin console.

<TenantDataScopeDiagram />

## Three isolation modes

`TenantDataSourceRegistry` resolves the active strategy per tenant, and all three modes can coexist in one deployment:

| Mode | Configuration | Data source key and mechanism | Best for |
| --- | --- | --- | --- |
| Row-level (default) | No row in `sys_tenant_datasource` | `primary` pool; MyBatis-Flex injects `tenant_id` predicates automatically | Most SaaS tenants with minimal operational overhead |
| Dedicated database (`ISOLATION_DATABASE = 1`) | Row in `sys_tenant_datasource` with `isolation_type = 1` | Dedicated Hikari pool `tenant_<code>` targeting an isolated database | Physical isolation and dedicated enterprise instances |
| Dedicated schema (`ISOLATION_SCHEMA = 2`) | Row in `sys_tenant_datasource` with `isolation_type = 2` and `schema_name` | Dedicated Hikari pool with dialect-aware `connectionInitSql` | Logical schema isolation on one server without shared-pool leakage |

## Row-level isolation (default)

Row isolation is enabled globally in `application.yml`, and `SaTokenTenantFactory` enforces the tenant predicate on every tenant-scoped table:

```yaml
mybatis-flex:
  global-config:
    tenant-column: tenant_id
```

To add a new business table to row isolation:

<div class="ms-steps">

### Add the tenant column

Add `tenant_id VARCHAR(12)` to the table definition (`VARCHAR2(12)` on Oracle and Dameng DM8).

### Declare the entity field

Add `private String tenantId;` to the entity class. Matching the column name is enough; no extra annotation is required.

</div>

On insert, the framework fills `tenant_id` from the current tenant automatically. Do not assign it manually in business code.

## Dedicated database and schema routing

When an enabled record is saved in the admin console, `TenantDataSourceRegistry` registers a dedicated Hikari pool into `FlexDataSource` at runtime.

| Safeguard | Implementation |
| --- | --- |
| Connection probe | Runs a 3-second `testConnection` probe before pooling so broken configs never pollute live pools |
| JDBC URL guard | `JdbcUrlValidator` blocks dangerous JDBC parameters and embedded schemes |
| Encrypted credentials | `SysTenantDatasource.dsPassword` is encrypted at rest with SM4-GCM via `Sm4TypeHandler` |
| Pool isolation | Each tenant source gets its own Hikari pool (max 5 connections), isolated from `primary` |

Dedicated schema mode creates a dedicated pool per tenant and sets `connectionInitSql` and existence probes according to `SqlDialect`:

| SQL dialect family | `connectionInitSql` statement | Schema existence probe |
| --- | --- | --- |
| PostgreSQL / openGauss / KingbaseES | `SET search_path TO <schema>` | `information_schema.schemata` |
| Oracle / Dameng DM8 | `ALTER SESSION SET CURRENT_SCHEMA = <schema>` | `ALL_USERS` |
| MySQL | ``USE `<schema>` `` | `information_schema.schemata` |
| SQL Server | `USE [<schema>]` | `sys.schemas` |

Annotate business classes or methods that should route by tenant with `@TenantRouted`. `TenantRoutedAspect` pushes and clears `DataSourceKey` automatically:

```java
@TenantRouted
@GetMapping("/page")
public R<Page<BizCustomer>> page(@RequestParam(defaultValue = "1") long pageNum,
		@RequestParam(defaultValue = "10") long pageSize) {
	return R.data(customerMapper.paginate(pageNum, pageSize, QueryWrapper.create()));
}
```

::: warning Accessing shared primary tables inside `@TenantRouted`
`@TenantRouted` routes every database call inside the method to the tenant's dedicated source. Wrap any read or write against shared `sys_*` tables with `DataSourceKey.use("primary", ...)`.
:::

## Tenant resolution and boundary with data permissions

The framework resolves the active tenant in strict priority order and stops at the first hit:

<div class="ms-flow ms-flow--3">

1. Explicit `TenantContext` scope: `execute` pins a tenant, or `ignore` bypasses tenant predicates.
2. Platform superadmin switch key: `switchTenant` selects a target tenant or `-1` for all tenants.
3. Login session tenant: `tenantId` stored in the Sa-Token session.

</div>

If none of the three is present, `SaTokenTenantFactory` fails closed and throws `TenantException` instead of returning rows across all tenants.

Multi-tenancy is orthogonal to `@DataScope`: tenant isolation runs first, and role data permissions filter rows within that tenant. Calling `TenantContext.ignore` does not disable `@DataScope`.

## Platform tenant and view switching

Tenant `000000` is the platform tenant created during initialization. A platform superadmin must belong to tenant `000000` AND hold the built-in `admin` role.

Self-registered users also land in `000000` with no roles, so `TenantContext.isPlatformSuperAdmin()` checks the intersection of both conditions to prevent privilege escalation.

Only platform superadmins may call the view-switching endpoints; all other accounts receive 403:

| Endpoint | Purpose |
| --- | --- |
| `POST /auth/switch-tenant/{tenantId}` | Switch to a tenant view, or pass `-1` to view all tenants |
| `POST /auth/switch-tenant/reset` | Return to the platform tenant `000000` |

## Verify

List all tables in the database that carry `tenant_id`:

```sql
SELECT table_name
FROM information_schema.columns
WHERE table_schema = 'public' AND column_name = 'tenant_id'
ORDER BY table_name;
```

Count users per tenant and inspect registered dedicated datasources:

```sql
SELECT tenant_id, count(*) AS users
FROM sys_user
WHERE is_deleted = 0
GROUP BY tenant_id
ORDER BY tenant_id;

SELECT tenant_code, isolation_type, schema_name, status
FROM sys_tenant_datasource
WHERE is_deleted = 0
ORDER BY id DESC;
```

Sign in as a tenant admin and call `GET /system/user/page`. The row count should match the `users` count for that tenant.

## Next steps

<div class="ms-cards">

- [Tenants and plans](./manage) Create tenants, enforce plans, and register tenant datasources.
- [Switch tenants in code](./context) Propagate tenant context across jobs, async threads, and Outbox.
- [Data permissions](/en/boot/datascope/) Filter rows further by department or owner inside a tenant.

</div>
