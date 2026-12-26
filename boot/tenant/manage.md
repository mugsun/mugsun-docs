# 租户与套餐

从一键开户建组织、服务端强制套餐，到在线热切独立数据库或 Schema，一页覆盖多租户运营全生命周期。

所有租户、套餐与数据源配置均由平台超管在管理后台「租户运营」中统一维护。

![租户管理页：每个租户一行，列出套餐、账号上限、状态和过期时间](/screenshots/tenant/tenant-list.png)

## 新建租户

打开「租户运营 → 租户管理」点「新增租户」，填写名称、联系人，并设置账号上限、过期时间与套餐。

保存时 `TenantService` 生成永不复用的 6 位随机编号（避开 `000000`），并在独立事务内初始化四项默认数据：

| 资源 | 默认值 | 说明 |
| --- | --- | --- |
| 部门 | 与租户同名 | 作为该租户的根部门（`parent_id = 0`） |
| 岗位 | `default` | 名称为「默认岗位」 |
| 角色 | `admin` | 数据范围为全部数据（`data_scope = 1`） |
| 管理员 | `admin` | 归属默认部门与岗位，`must_change_password = 1` |

创建成功后弹窗显示租户编号、管理员账号与随机一次性口令，调接口创建时返回在 `data.initialPassword`。

一次性口令只展示这一次，请立即复制交付；租户管理员首次登录须先修改口令才能使用其他功能。

登录时填写租户编号、账号与密码；租户编号留空表示平台租户 `000000`。

## 状态、过期与账号上限

租户生命周期由 `TenantValidator` 统一校验，登录期与请求期共用同一份规则：

| 规则 | 生效方式 |
| --- | --- |
| 停用或过期 | 禁止新登录；已有会话调用受控接口立即返回 403 |
| 账号配额 | 填 `-1` 表示不限；建用户时经 `quotaLocked` 分布式锁串行校验，防并发超额 |
| 本地缓存 | 租户与套餐快照使用 60 秒本地 TTL 缓存（无租户前缀），变更时写侧立即驱逐 |

平台租户 `000000` 不可停用或删除。删除其他租户时，同一事务级联逻辑删除组织数据与开放凭据。

清理范围涵盖组织数据、`sys_tenant_datasource`、OAuth/API 密钥与 `TenantCredentialPurger`。

事务提交后，后端再注销运行时数据源池并撤销 Redis 中的 OAuth 访问令牌和刷新令牌。

## 套餐与服务端强制

在「租户运营 → 租户套餐」新建套餐并勾选功能菜单，再绑定到租户，修改后立即生效；未绑套餐的租户不受限制。

![租户套餐页：每个套餐一行，列出功能菜单数、状态和备注](/screenshots/tenant/tenant-package.png)

套餐由 `TenantPackageModules` 在请求期动态强制，不只隐藏前端菜单，即便租户管理员持有通配 `*` 也会受约束：

- 命中套餐外路径时返回 403 及「该功能不在您的套餐内，请联系管理员开通」。
- 绑定已停用或已删除套餐时同样 fail-closed 拒绝，不退回放行。
- 除 `/system/*` 外，`/api/mcp` 与 `/v1` 也纳入 AI 套餐门控。
- 跨模块只读后缀（如 `select`、`batch`、`tree`）与个人域接口（工作台、个人消息）默认豁免。

## 独立数据源管理

在「租户运营 → 租户数据源」可为现存租户配置独立库或独立 Schema，对应 `/system/tenant-datasource/*` 接口。

| 环节 | 校验与行为 |
| --- | --- |
| 连接校验 | 启用态保存前先执行 `testConnection`（含 Schema 存在性核对），连不上直接报错不落库 |
| 身份锁定 | `tenant_code` 创建后不可修改；密码编辑留空或保持掩码 `******` 时沿用原密文 |
| 热切生效 | 事务提交后即时调用 `TenantDataSourceRegistry.register` 或 `unregister` 生效 |

## 平台级接口

已登录请求经 `TenantGuardInterceptor` 依次执行四道守卫，按 URL 解码规范化路径匹配：

<div class="ms-flow">

1. 平台路径门控：按全方法、全局配置写、平台内容写三级拦截越权访问。
2. 生命周期复核：校验会话租户是否存在、启用且未过期。
3. 请求头一致性：携带 `X-Tenant-Id` 且与会话租户不符时返回「无权跨租户操作」。
4. 套餐模块强制：调用 `TenantValidator.validatePackage` 拦截套餐外功能。

</div>

`TenantPackageModules` 将平台级路径划分为三档边界：

| 档位 | 代表路径 | 允许范围 |
| --- | --- | --- |
| 平台超管专属（全方法） | `/system/tenant*`、`/system/monitor`、`/system/security`、`/system/online`、`/system/oss`、`/system/cache`、`/system/job*`、`/system/gen*`、`/system/api-key` | 仅平台超管（`000000` + `admin`） |
| 平台全局配置（写受控） | `/system/menu`、`/system/dict`、`/system/param`、`/system/holiday`、`/system/client` | 各租户只读 `GET`，写操作仅平台超管 |
| 平台公共内容（写受控） | `/system/region`、`/system/help`、`/system/changelog` | 各租户只读 `GET`，写操作仅平台租户（`/system/help/view` 豁免） |

## 验证

新建名称为「示例门店」、套餐为「基础版」的租户后，核对租户及其默认初始化数据（把 `226994` 换成实际编号）：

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

再查看租户绑定的套餐路由键：

```sql
SELECT t.tenant_code, p.name, p.menu_keys
FROM sys_tenant t
LEFT JOIN sys_tenant_package p ON p.id = t.package_id AND p.is_deleted = 0
WHERE t.is_deleted = 0
ORDER BY t.tenant_code;
```

用该租户管理员登录并改掉一次性口令，按[取得令牌](/boot/tutorial/first-api#取得令牌)复制请求头后测试套餐拦截：

```bash
TOKEN='<复制到的 Authorization 值>'
curl -s "http://localhost:8080/system/user/page?pageNum=1&pageSize=10" -H "Authorization: $TOKEN"
curl -s "http://localhost:8080/system/role/page?pageNum=1&pageSize=10" -H "Authorization: $TOKEN"
```

当套餐仅勾 `User` 与 `Dept` 时，用户列表正常返回，角色列表返回 `code: 403` 及套餐拦截提示。

::: details 生产运营常见踩坑排查
- 独立 Schema 保存报 `400`：启用前会做 3 秒探活与 Schema 检查，须先建好目标 Schema。
- 伪造 `X-Tenant-Id` 请求头无效：`TenantGuardInterceptor` 核对请求头与会话租户，不一致直接拦截并报跨租户越权。
- 删租户后的残留令牌：事务提交后后端自动注销数据源池，调用 `TenantCredentialPurger`，并撤销 Redis 中全部 OAuth 令牌。
- 改套餐后的生效延迟：套餐快照缓存 TTL 为 60 秒，写侧会立刻驱逐本机缓存；多实例部署最迟 60 秒全量生效。
:::

## 下一步

<div class="ms-cards">

- [在代码里切换租户](./context) 在后台任务、异步线程与 Outbox 中管理租户上下文。
- [数据权限](/boot/datascope/) 在租户之内按角色数据范围过滤数据行。

</div>
