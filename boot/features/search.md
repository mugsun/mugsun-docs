# 全局搜索

在管理后台顶栏快速直达用户、部门、角色与通知，全程受租户隔离与数据权限保护。

![搜索「财务」的联想结果，部门、角色和通知各一条](/screenshots/features/search.png)

## 能做什么

- 输入关键词同时检索用户、部门、角色与通知公告四类数据，每类最多 5 条。
- 结果按类型分组并附带前端路由路径，点击直接跳转对应管理页。
- 所有模糊匹配均走参数化绑定与通配符转义，杜绝 SQL 注入。

| 类型标识 | 分组名称 | 匹配字段 | 跳转路径 |
| --- | --- | --- | --- |
| `user` | 用户 | 账号（`username`）、昵称（`nickname`） | `/system/user` |
| `dept` | 部门 | 部门名称（`dept_name`） | `/system/dept` |
| `role` | 角色 | 角色名称（`role_name`） | `/system/role` |
| `notice` | 通知 | 本人可见范围内的通知标题 | `/system/notice` |

## 启用

全局搜索随后端与管理后台默认启用，无需额外配置。

## 使用

在管理后台顶栏点搜索框或按快捷键呼出弹层，输入关键词即可查看分组联想。

自研页面可直接调用联想接口（仅需登录态，不校验额外权限码）：

```bash
curl -s "http://localhost:8080/system/search/suggest?keyword=adm" \
  -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":[{"type":"user","typeName":"用户","title":"超级管理员","subtitle":"账号 admin","path":"/system/user"}],"msg":"操作成功","dataType":null}
```

## 注意事项

- 四类查询均自动受[多租户](/boot/tenant/)隔离；用户联想另加 `@DataScope` 行级过滤。
- 用户联想仅返回昵称与账号，绝不暴露手机号、身份证号或密码等敏感字段。
- 通知联想复用「我的通知」可见性口径，定向公告不会通过搜索框泄露标题。

::: details 生产踩坑：每类 5 条截断与数据权限可见性差异
- `GlobalSearchController` 每类上限 5 条，宽泛词只返前 5 条，请输更完整前缀。
- 普通账号搜不到跨部门同事源于 `@DataScope` 过滤，请核查该角色数据权限。
- 联想不返回手机与证件号；按敏感字段检索请用带权限校验的「用户管理」页。
:::

## 验证

在顶栏搜索框输入 `adm`，或用不同数据权限的账号分别请求联想接口：

```bash
curl -s "http://localhost:8080/system/search/suggest?keyword=adm" -H "Authorization: $TOKEN"
```

核对返回结果仅包含当前租户与数据权限范围内可见的条目，且无敏感字段。

## 下一步

<div class="ms-cards">

- [数据权限](/boot/datascope/) 了解用户联想行级过滤的具体规则。
- [多租户](/boot/tenant/) 了解业务数据如何按租户自动隔离。

</div>
