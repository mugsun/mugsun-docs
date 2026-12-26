# 报表

通过白名单只读数据集 SPI 与无状态 JSON 模板快速出图，免手写裸 SQL 并支持集群扩容。

![报表预览弹窗：一张饼图显示用户状态分布，一张柱状图显示各租户的用户数](/screenshots/features/report.png)

## 能做什么

- 在「报表管理」编排多图报表（单张最多 12 张），自由组合饼图、柱状图与折线图。
- 按白名单数据集实时聚合，支持 `keyword` 关键字与 `limit` 条数过滤。
- 提供整包汇总接口（`GET /system/report/summary`），一次返回定义、数据与合计。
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

添加图表项，从下拉列表选择白名单数据集键和图表类型，保存定义。

### 预览与导出

在列表点「预览」渲染 ECharts 图表，或调用接口拉取汇总与导出文件。

</div>

先列出当前账号可见的白名单数据集，再按报表编号拉取整包汇总：

```bash
curl -s http://localhost:8080/system/report/datasets -H "Authorization: $TOKEN"
curl -s "http://localhost:8080/system/report/summary?id=1" -H "Authorization: $TOKEN"
```

新增统计维度时，由持有源表的模块在 `SystemAnalyticsPort` 注册白名单数据集，勿在控制器拼接裸 SQL。

## 注意事项

- 报表仅允许引用已登记的白名单数据集，绝不接受用户手工输入 SQL。
- 报表管理与 `tenant_user` 仅平台超管可用，权限为 `sys:report:list`、`save` 与 `remove`。
- 导出 CSV 时会对 `= + - @` 开头单元格加单引号，防电子表格公式注入。

::: details 生产踩坑：数据集白名单校验、图表上限与公式注入防护
- 保存报表时后端正则校验 `charts` JSON 中的所有 `dataset` 键，引用未注册数据集会直接拒绝保存。
- 单张报表最多编排 12 张图，且查询完全无 `HttpSession` 状态，多实例负载均衡无须配置会话粘滞。
- 租户级用户无法查看 `tenant_user` 跨租户数据集；扩展自定义业务数据集时请复用 MyBatis-Flex 查询确保自动带租户隔离。
- 导出 CSV 自带 UTF-8 BOM，Windows Excel 双击打开不乱码，且危险公式前缀已自动转义。
:::

## 验证

预览单个数据集，或按数据集键导出 CSV（传 `format=json` 可导出 JSON）：

```bash
curl -s "http://localhost:8080/system/report/preview-dataset?key=user_status" -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":[{"name":"启用","key":"enabled","value":1}],"msg":"操作成功","dataType":null}
```

```bash
curl -s "http://localhost:8080/system/report/export?key=user_status&format=csv" -H "Authorization: $TOKEN"
```

## 下一步

<div class="ms-cards">

- [权限与附件](/boot/permissions) 了解接口权限判定与平台超管边界。
- [架构](/guide/architecture) 查看模块分层与 SPI 端口解耦约定。

</div>
