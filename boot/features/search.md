# 全局搜索

管理后台顶栏的搜索框除按菜单名称联想外，还通过 `GlobalSearchController` 实时联想业务数据，并自动受租户隔离与数据权限约束。

![搜索「财务」的联想结果，部门、角色和通知各一条](/screenshots/features/search.png)

## 能做什么

- 输入关键词后同时检索用户、部门、角色和通知公告四类数据源，每类最多返回 5 条结果。
- 结果按类型分组并附带前端路由路径，点击直接跳转对应管理页。
- 所有模糊匹配均走参数化绑定，杜绝 SQL 注入。

| 类型标识 | 分组名称 | 匹配字段 | 跳转路径 |
| --- | --- | --- | --- |
| `user` | 用户 | 账号（`username`）、昵称（`nickname`） | `/system/user` |
| `dept` | 部门 | 部门名称（`dept_name`） | `/system/dept` |
| `role` | 角色 | 角色名称（`role_name`） | `/system/role` |
| `notice` | 通知 | 本人可见范围内的通知标题 | `/system/notice` |

## 启用

全局搜索随后端与管理后台默认启用，无需额外配置。

## 使用

在管理后台顶栏点击搜索框或按快捷键呼出搜索弹层，输入关键词即可查看分组联想结果。

后端联想接口为 `GET /system/search/suggest?keyword=<关键词>`，仅需登录态，不校验额外权限码。

## 注意事项

- 全部四类查询均自动受[多租户](/boot/tenant/)隔离；用户联想额外标注 `@DataScope`，严格按[数据权限](/boot/datascope/)过滤行。
- 用户联想仅返回昵称与账号，绝不暴露手机号、身份证号或密码等敏感字段。
- 通知公告联想复用「我的通知」可见性口径，定向公告不会通过搜索框泄露标题。

## 验证

在顶栏搜索框输入 `adm`，或直接调用联想接口验证返回结构：

```bash
curl -s "http://localhost:8080/system/search/suggest?keyword=adm" -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":[{"type":"user","typeName":"用户","title":"超级管理员","subtitle":"账号 admin","path":"/system/user"}],"msg":"操作成功","dataType":null}
```

## 下一步

<div class="ms-cards">

- [数据权限](/boot/datascope/) 了解用户联想行级过滤的具体规则。
- [多租户](/boot/tenant/) 了解业务数据如何按租户自动隔离。

</div>
