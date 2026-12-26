# 数据权限与接口规则

不用改代码或重新发版：平台超管可在运行时动态收紧单表可见上限，或给敏感接口叠加角色白名单。

两类动态规则分别落在 `sys_data_scope`（表级行上限）与 `sys_api_scope`（接口路径门控）。

## 数据权限规则（`sys_data_scope`）

`sys_data_scope` 给受控表设定行级上限，由 `SysDataScopeController` 维护。

在「系统管理 → 数据权限」点「新增规则」，配置字段如下：

| 字段 | 约束说明 |
| --- | --- |
| 规则名称与编码 | 编码限字母、数字、下划线和冒号（最长 64 位），全局唯一 |
| 受控表、部门列、本人列 | 限小写字母开头的合法标识符，且部门列与本人列不能相同 |
| 收紧范围（`scope_type`） | 仅支持 1（全部）、2（本部门）、3（本部门及子部门）、4（仅本人） |
| 状态 | 同一张表同时只能有一条启用中的规则 |

![数据权限页：规则列表上方的「当前生效」显示 sys_user · 本部门](/screenshots/datascope/data-scope-rules.png)

保存或删除后，`DataScopeRuleLoader` 立即刷新 `DataScopeRuleIndex` 内存快照，无需重启服务：

- 启用规则会自动把该表注册进 `DataScopeTables`，停用或删除时注销（内置 `sys_user` 保持注册）。
- 当角色范围比规则更宽时，引擎按规则收紧；角色范围本就更严时保持原范围，规则绝不放宽可见数据。
- 收紧上限对持有「全部数据」的角色同样生效，包括管理员。

## 接口权限规则（`sys_api_scope`）

`sys_api_scope` 用于按接口路径叠加角色白名单，授权关系存在 `sys_role_api_scope`。

该规则由 `SysApiScopeController`（`/system/api-scope/*`）维护，保存后实时生效。

| 接口与权限码 | 作用 |
| --- | --- |
| `GET /system/api-scope/page`（`sys:api-scope:list`） | 分页查看接口权限规则与已授权角色数 |
| `POST /system/api-scope/submit`（`sys:api-scope:save`） | 新增或编辑路径规则，保存后立即重载 `ApiScopeIndex` |
| `GET /system/api-scope/roles` / `POST /grant`（`sys:api-scope:grant`） | 查询并批量授予有权访问该路径的角色 |
| `POST /system/api-scope/remove`（`sys:api-scope:remove`） | 删除规则及角色绑定，路径恢复原访问方式 |

请求进入业务方法前由 `ApiScopeGuard` 拦截校验：

- 平台超管始终放行；其他已登录用户命中启用规则时，必须持有已授权角色，否则返回 403。
- 规则快照未就绪（`ApiScopeIndex.isLoaded()` 为假）时 fail-closed 拒绝，防启动窗口绕过。
- 路径至少两段（如 `/system/user/page`），且禁止纳入登录、验证码、注册等认证端点。

## 验证

新增一条 `sys_data_scope` 规则：受控表 `sys_user`、部门列 `dept_id`、本人列 `id`、收紧范围选「本部门」。

确认列表上方「当前生效」出现 `sys_user · 本部门`，并查询数据库核对启用中的规则：

```sql
SELECT resource_code, table_name, dept_column, user_column, scope_type, status
FROM sys_data_scope
WHERE is_deleted = 0 AND status = 1;

SELECT resource_code, scope_path, scope_type, status
FROM sys_api_scope
WHERE is_deleted = 0 AND status = 1;
```

此时管理员调用 `GET /system/user/page` 仅返回同部门用户，条数与下面 SQL 一致（替换 `2001` 为管理员部门 ID）：

```sql
SELECT count(*)
FROM sys_user
WHERE tenant_id = '000000' AND is_deleted = 0 AND dept_id = 2001;
```

若管理员未归属部门，则返回 0 条；将规则改为停用后，管理员立即恢复查看全部用户。

::: details 接口规则调试与防锁死说明
通过接口为 `/system/user/export` 增加一条路径白名单规则（需平台超管令牌）：

```bash
curl -s -X POST http://localhost:8080/system/api-scope/submit \
  -H "Authorization: $ADMIN_TOKEN" -H 'Content-Type: application/json' \
  -d '{"resourceCode":"user:export:guard","scopePath":"/system/user/export","scopeType":1,"status":1}'
```

- `/auth/login`、`/auth/captcha*`、`/auth/register` 与找回密码路径禁止写入规则，避免误配导致全站无法登录。
- `sys_data_scope` 只收紧不放宽；未就绪快照（`isLoaded() == false`）期间均 fail-closed 拒绝。
:::

## 下一步

<div class="ms-cards">

- [在接口上启用](./annotation) 规则仅对标了 `@DataScope` 的查询生效，并了解 `UserDataScopeGuard`。
- [多租户](/boot/tenant/) 了解在数据权限之前生效的三模式租户隔离。

</div>
