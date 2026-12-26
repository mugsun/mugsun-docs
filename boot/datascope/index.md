# 数据权限

菜单按钮控制「能不能点」，数据权限决定同一租户内「能看见哪几行」。

它与多租户隔离完全正交：查询永远先过租户过滤，再按角色数据范围拼接行级条件。

<TenantDataScopeDiagram />

## 六种数据范围

每个角色在 `sys_role.data_scope` 上配置一种数据范围，对应 `DataScopeConstants` 与六条内置规则：

| 值 | 常量与规则类 | 范围名称 | 生成的过滤条件 |
| --- | --- | --- | --- |
| 1 | `ALL` / `AllDataRule` | 全部数据 | 不注入行级条件 |
| 2 | `DEPT` / `DeptDataRule` | 本部门数据 | 部门列等于当前用户部门 |
| 3 | `DEPT_AND_CHILD` / `DeptAndChildDataRule` | 本部门及子部门 | 部门列属于当前部门及其下级子树 |
| 4 | `SELF` / `SelfDataRule` | 仅本人数据 | 本人列等于当前用户 |
| 5 | `CUSTOM_DEPT` / `CustomDeptDataRule` | 自定义部门 | 部门列属于 `sys_role_dept` 勾选的部门 |
| 6 | `CUSTOM_SQL` / `CustomSqlDataRule` | 自定义语句 | 角色 `sys_role.custom_sql` 配置的 WHERE 片段 |

`CustomSqlDataRule` 会把每段自定义 SQL 包在独立括号内，防止片段里的顶层 `OR` 穿透租户隔离或逻辑删除条件。

## 并集与兜底原则

`DataScopeEngine` 对当前用户的全部角色范围求 `OR` 并集，并严格执行 fail-closed 兜底：

- 任一角色为「全部数据」时默认不加条件，除非该表在 `sys_data_scope` 配了更严的收紧规则。
- 用户没有部门、没有角色，或自定义部门集合为空时，注入 `1 = 0` 或 `= -1`，绝不退回全表数据。
- 启动期若规则快照未就绪（`DataScopeRuleIndex.isLoaded()` 为假），引擎也注入 `1 = 0`。

## 在角色上配置

在「系统管理 → 角色管理」新增或编辑角色，在「数据范围」下拉框选择 1 到 5；选自定义部门时再勾选可见部门。

![新增角色弹窗，「数据范围」下拉框展开，有五个选项](/screenshots/datascope/role-data-scope.png)

「全部数据」与「自定义语句」仅平台超管可设置。

自定义语句不在前端下拉框暴露，由平台超管调 `POST /system/role/submit` 传 `customSql`。

## 验证

新建一个数据范围为「仅本人数据」的角色，授给用户 `zhangsan` 并在菜单授权里勾选「用户管理」。

用以下 SQL 核对用户、角色和数据范围：

```sql
SELECT u.username, r.role_code, r.data_scope
FROM sys_user u
JOIN sys_user_role ur ON ur.user_id = u.id AND ur.is_deleted = 0
JOIN sys_role r ON r.id = ur.role_id AND r.is_deleted = 0
WHERE u.is_deleted = 0 AND u.tenant_id = '000000'
ORDER BY u.username;
```

确认 `zhangsan` 的 `data_scope` 为 `4`。

用 `zhangsan` 登录后调用 `GET /system/user/page`，返回的 `totalRow` 应为 `1`。

管理员调用同一接口返回本租户全部用户，数量与下面查询一致：

```sql
SELECT count(*) FROM sys_user WHERE tenant_id = '000000' AND is_deleted = 0;
```

## 下一步

<div class="ms-cards">

- [在接口上启用](./annotation) 给查询方法加 `@DataScope`，登记受控表并用 `UserDataScopeGuard` 守卫写操作。
- [数据权限与接口规则](./rules) 配置 `sys_data_scope` 表级收紧上限与 `sys_api_scope` 接口路径权限。
- [多租户](/boot/tenant/) 了解位于数据权限之前的三模式租户隔离层。

</div>
