# 报表

报表用内置数据集出图表，由管理后台用 ECharts 渲染，不依赖报表引擎。

![报表预览弹窗：一张饼图显示用户状态分布，一张柱状图显示各租户的用户数](/screenshots/features/report.png)

## 能做什么

- 在「报表管理」新建报表，一份报表可以放多张图表。
- 每张图表选择一个内置数据集和图表类型。
- 预览报表，按数据集实时取数。

已登记五个内置只读统计数据集，键名列表见[架构](/guide/architecture)。

## 启用

报表随后端一起启动，不需要额外配置。

## 使用

1. 打开「系统管理 → 报表管理」，点新建，填写报表名称。
2. 添加图表，选择数据集和图表类型，保存。
3. 在列表里点预览。

新统计由拥有那张表的服务登记。不要在控制器里写 SQL。

## 注意事项

- 报表只能引用已登记的统计，不能写 SQL。
- 报表管理与 `tenant_user` 数据集仅限平台超管访问。

## 验证

取用户状态分布数据集：

```bash
curl -s "http://localhost:8080/system/report/preview-dataset?key=user_status" -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":[{"name":"启用","key":"enabled","value":1}],"msg":"操作成功","dataType":null}
```

控制器不执行下面的 SQL。取数在 `LocalSystemAnalyticsPort`。平台口径下 `user_status` 与它一致：

```sql
SELECT status, count(*) FROM sys_user WHERE is_deleted = 0 GROUP BY status;
```

## 下一步

<div class="ms-cards">

- [权限与附件](/boot/permissions) 接口权限怎么判定，平台超管指的是谁。
- [功能特性](./) 回到功能列表，看看后端还自带了什么。

</div>
