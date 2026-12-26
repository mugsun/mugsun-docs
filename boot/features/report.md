# 报表

报表模块基于无状态 JSON 图表与白名单数据集 SPI（`SystemAnalyticsPort`），前端用 ECharts 渲染。

全链路零 `HttpSession` 依赖，天然支持多实例水平扩展。

![报表预览弹窗：一张饼图显示用户状态分布，一张柱状图显示各租户的用户数](/screenshots/features/report.png)

## 能做什么

- 在「报表管理」编排多图报表（单张最多 12 张图），自由搭配饼图、柱状图与折线图。
- 按白名单数据集实时聚合数据，支持按关键字（`keyword`）和条数（`limit`）过滤。
- 提供整包汇总接口（`GET /system/report/summary`），一次返回定义、各图数据及合计与最大值。
- 支持无状态导出 CSV（含 UTF-8 BOM 并防公式注入）与 JSON 文件。

`LocalSystemAnalyticsPort` 内置 5 个只读统计数据集：

| 数据集键 | 名称 | 分类 | 统计口径 |
| --- | --- | --- | --- |
| `user_status` | 用户状态分布 | `org` | 按启用与停用状态汇总账号数 |
| `tenant_user` | 租户用户数 | `tenant` | 按租户汇总账号数（仅平台超管） |
| `dept_user` | 部门人员分布 | `org` | 按部门统计在岗成员数 |
| `role_user` | 角色授权分布 | `security` | 按角色统计已授权用户数 |
| `user_growth_7d` | 近 7 天新增用户 | `growth` | 近 7 天每日新建账号趋势 |

## 启用

报表随后端默认启用，无需额外配置。报表定义存储在 `sys_report` 表中。

## 使用

<div class="ms-steps">

### 新建报表

打开「系统管理 → 报表管理」，点「新建」并填写报表名称与备注。

### 配置多张图表

添加图表项，从下拉列表选择内置数据集键和图表类型，保存定义。

### 预览与导出

在列表点击「预览」实时渲染 ECharts 图表，或调用 `/system/report/export` 下载 CSV/JSON。

</div>

新增统计维度时，由持有对应业务表的模块在 `SystemAnalyticsPort` 注册白名单数据集，不要在控制器中拼接裸 SQL。

## 注意事项

- 报表严格限制引用已登记的白名单数据集，不支持用户手工录入 SQL。
- 报表管理与 `tenant_user` 仅平台超管可访问，权限码为 `sys:report:list`、`save` 与 `remove`。
- 导出 CSV 时会对公式前缀字符（`= + - @`）加单引号，防止电子表格公式注入。

## 验证

预览单个数据集，或按报表编号导出 CSV：

```bash
curl -s "http://localhost:8080/system/report/preview-dataset?key=user_status" -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":[{"name":"启用","key":"enabled","value":1}],"msg":"操作成功","dataType":null}
```

导出为 CSV（传入 `format=json` 可导出 JSON）：

```bash
curl -s "http://localhost:8080/system/report/export?key=user_status&format=csv" -H "Authorization: $TOKEN"
```

## 下一步

<div class="ms-cards">

- [权限与附件](/boot/permissions) 了解接口权限判定与平台超管边界。
- [架构](/guide/architecture) 查看模块分层与 SPI 端口解耦约定。

</div>
