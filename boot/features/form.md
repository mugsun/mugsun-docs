# 表单

后端提供两类表单：拖拽式「表单设计」将填报数据存入 `sys_form_data`，而「在线表单」直接按元数据读写业务物理表，无须生成代码。

![表单设计页：每张表单都能设计、填报和查看记录](/screenshots/pc/lowcode-forms.png)

## 能做什么

| 表单模式 | 核心接口 | 数据去向 | 典型用途 |
| --- | --- | --- | --- |
| 表单设计 | `/system/form/*` | JSON 存入 `sys_form_data` | 独立采集表、绑定[工作流](./workflow)节点 |
| 在线表单 | `/system/online-form/*` | 读写导入的物理业务表 | 零代码动态列表、查询与增删改 |

- 「表单设计」集成 FormCreate 可视化设计器，支持字段拖拽、校验规则配置与状态启停。
- 「在线表单」复用[代码生成](/boot/codegen/import)导入的 `gen_table` 与 `gen_column` 元数据，改动字段配置立即生效。
- 在线表单通过 `OnlineService.isRuntimeProtectedTable` 自动屏蔽核心系统表，避免误改平台底层表。

## 启用

两类表单均随后端默认启用。使用在线表单前，需先在「代码生成」中导入目标业务表。

## 使用

### 表单设计（FormCreate）

1. 打开「系统管理 → 表单设计」，新建表单并填写名称与唯一标识（`formKey`，字母开头，创建后不可改）。
2. 拖拽字段与校验规则后保存（Schema 上限 100 KB，配置上限 50 KB）。
3. 前端按 `GET /system/form/by-key/{formKey}` 渲染表单。
4. 填报数据提交至 `POST /system/form/submit-data/{formKey}`。

### 在线表单（零代码业务表）

1. 在「代码生成」导入业务表，勾选列表展示、查询条件和表单编辑字段。
2. 打开「系统管理 → 在线表单」，选中该表即可直接分页查询、新增、编辑与删除。

## 注意事项

- 表单设计权限码为 `sys:form:list`、`sys:form:save` 和 `sys:form:remove`。
- 在线表单权限码为 `sys:online:list` 与 `sys:online:edit`。
- 查询填报记录（`GET /system/form/data/{formKey}`）时，无 `sys:form:list` 权限的普通用户只能看到本人提交的数据。
- 删除表单定义会同步清理该表单在当前租户下的历史填报记录。
- 停用状态的表单拒绝新填报提交；单次填报 JSON 内容上限为 20 KB。

## 验证

保存表单定义后查询 `sys_form` 表：

```sql
SELECT name, form_key, status FROM sys_form WHERE is_deleted = 0;
```

查看可供在线表单渲染的已导入业务表：

```sql
SELECT table_name, table_comment FROM gen_table WHERE is_deleted = 0;
```

## 下一步

<div class="ms-cards">

- [工作流](./workflow) 将设计好的表单绑定到审批节点，按节点控制字段读写权限。
- [导入已有表](/boot/codegen/import) 导入业务表并配置在线表单的字段规则。

</div>
