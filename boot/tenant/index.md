# 多租户

`mugsun-boot` 支持行级共享表、独立数据库和独立 Schema 三种多租户隔离模式。

默认按行级 `tenant_id` 隔离，无需为每个租户建库；对合规要求更高的租户，可在管理后台切换为独立库或独立 Schema。

<TenantDataScopeDiagram />

## 三种隔离模式

隔离策略由 `TenantDataSourceRegistry` 统一解析，三种模式可按租户混用：

| 模式 | 配置方式 | 数据源键与隔离机制 | 适用场景 |
| --- | --- | --- | --- |
| 行级隔离（默认） | 不在 `sys_tenant_datasource` 建记录 | 主库 `primary`，MyBatis-Flex 自动拼 `tenant_id` 条件 | 绝大多数 SaaS 租户，维护成本最低 |
| 独立库（`ISOLATION_DATABASE = 1`） | `sys_tenant_datasource` 设 `isolation_type = 1` | 独立 Hikari 连接池 `tenant_<编号>`，指向独立数据库 | 物理分库、大客户专享实例 |
| 独立 Schema（`ISOLATION_SCHEMA = 2`） | `sys_tenant_datasource` 设 `isolation_type = 2` 与 `schema_name` | 专用连接池配 `connectionInitSql` 绑定目标 Schema | 同实例逻辑分库，规避共享池串 Schema |

## 行级隔离（默认）

行级隔离列在 `application.yml` 中统一开启，所有租户表由 `SaTokenTenantFactory` 自动过滤：

```yaml
mybatis-flex:
  global-config:
    tenant-column: tenant_id
```

新建业务表接入行级隔离分两步：

<div class="ms-steps">

### 建表时增加隔离列

在表结构中加入 `tenant_id VARCHAR(12)`（Oracle 与达梦使用 `VARCHAR2(12)`）。

### 在实体声明字段

在实体类加入 `private String tenantId;`，字段名与列名对应即可，无需额外注解。

</div>

新增记录时，框架按当前租户自动填入 `tenant_id`，业务代码无需手工赋值。

## 独立库与独立 Schema 路由

在管理后台为租户登记启用态数据源后，`TenantDataSourceRegistry` 会将其动态注册进 `FlexDataSource`。

| 机制 | 实现细节 |
| --- | --- |
| 连接探活 | 入池前执行 3 秒 `testConnection` 探活，坏配置直接拒绝且不污染运行池 |
| 地址防护 | 通过 `JdbcUrlValidator` 拦截高危 JDBC 参数与内嵌库协议 |
| 密码加密 | `SysTenantDatasource.dsPassword` 经 `Sm4TypeHandler` 以 SM4-GCM 落库 |
| 池容量隔离 | 每个租户源使用独立 Hikari 池（最大 5 连接），与主库隔离 |

独立 Schema 模式为租户创建专用连接池，并按 `SqlDialect` 设置 `connectionInitSql` 与探活 SQL：

| 数据库方言族 | `connectionInitSql` 初始化语句 | Schema 存在性探活 |
| --- | --- | --- |
| PostgreSQL / openGauss / KingbaseES | `SET search_path TO <schema>` | `information_schema.schemata` |
| Oracle / 达梦 DM8 | `ALTER SESSION SET CURRENT_SCHEMA = <schema>` | `ALL_USERS` |
| MySQL | ``USE `<schema>` `` | `information_schema.schemata` |
| SQL Server | `USE [<schema>]` | `sys.schemas` |

在需要按租户路由数据源的业务类或方法上加 `@TenantRouted`，由 `TenantRoutedAspect` 自动切源：

```java
@TenantRouted
@GetMapping("/page")
public R<Page<BizCustomer>> page(@RequestParam(defaultValue = "1") long pageNum,
		@RequestParam(defaultValue = "10") long pageSize) {
	return R.data(customerMapper.paginate(pageNum, pageSize, QueryWrapper.create()));
}
```

::: warning 在 `@TenantRouted` 内访问主库共享表
`@TenantRouted` 会将方法内全部数据库操作路由到该租户的独立源。

若需读写主库 `sys_*` 表，请用 `DataSourceKey.use("primary", ...)` 局部切回主库。
:::

## 当前租户解析与正交边界

框架按固定优先级解析当前租户，命中第一项即停止：

<div class="ms-flow ms-flow--3">

1. `TenantContext` 显式作用域：`execute` 指定租户或 `ignore` 跨租户放行。
2. 平台超管会话切换键：`switchTenant` 指定目标租户或 `-1` 查看全部。
3. 登录会话本租户：`StpUtil` 会话中绑定的 `tenantId`。

</div>

三者均为空时，`SaTokenTenantFactory` 执行 fail-closed，直接抛 `TenantException`。

多租户隔离与 `@DataScope` 完全正交：先过租户再过数据范围，`ignore` 不关数据权限。

## 平台租户与视图切换

编号 `000000` 是初始化创建的平台租户。平台超管须同时满足会话租户为 `000000` 且持有内置 `admin` 角色。

自助注册用户也落在 `000000` 但无角色，`isPlatformSuperAdmin()` 取交集杜绝越权。

平台超管可调用以下接口切换查看视图，其他账号调用一律返回 403：

| 接口 | 作用 |
| --- | --- |
| `POST /auth/switch-tenant/{tenantId}` | 切换到指定租户视图，传 `-1` 查看全部租户 |
| `POST /auth/switch-tenant/reset` | 恢复为平台租户 `000000` |

## 验证

查看当前库中所有启用行级隔离的表：

```sql
SELECT table_name
FROM information_schema.columns
WHERE table_schema = 'public' AND column_name = 'tenant_id'
ORDER BY table_name;
```

按租户统计用户数并核对已注册的独立数据源配置：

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

用某个租户管理员登录后调用 `GET /system/user/page`，返回条数应与该租户的 `users` 一致。

## 下一步

<div class="ms-cards">

- [租户与套餐](./manage) 创建租户、配置套餐门禁与独立数据源。
- [在代码里切换租户](./context) 在定时任务、异步线程和 Outbox 中透传租户。
- [数据权限](/boot/datascope/) 在租户之内按部门和本人进一步过滤数据行。

</div>
