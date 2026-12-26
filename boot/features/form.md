# 表单

拖拽设计自定义表单采集 JSON，或按元数据直接对导入的业务表做零代码增删改查。

![表单设计页：每张表单都能设计、填报和查看记录](/screenshots/pc/lowcode-forms.png)

## 能做什么

| 表单模式 | 核心接口 | 数据去向 | 典型用途 |
| --- | --- | --- | --- |
| 表单设计 | `/system/form/*` | JSON 存入 `sys_form_data` | 独立采集表、绑定[工作流](./workflow)节点 |
| 在线表单 | `/system/online-form/*` | 读写导入的物理业务表 | 零代码动态列表、查询与增删改 |

- 「表单设计」集成 FormCreate，支持字段拖拽、校验规则配置与状态启停。
- 「在线表单」复用[代码生成](/boot/codegen/import)导入的 `gen_table` 元数据，改动即生效。
- 在线表单经 `OnlineService.isRuntimeProtectedTable` 自动屏蔽核心系统表。

## 启用

两类表单随后端默认启用。使用在线表单前，先在「代码生成」导入业务表。

## 使用

### 表单设计（FormCreate）

1. 打开「系统管理 → 表单设计」，新建表单并填名称与 `formKey`（字母开头）。
2. 拖拽字段与校验规则后保存（Schema 上限 100 KB，配置上限 50 KB）。
3. 前端拉取表单结构并提交填报 JSON：

```bash
# 拉取表单定义
curl -s http://localhost:8080/system/form/by-key/visit_apply -H "Authorization: $TOKEN"

# 提交填报数据（单次上限 20000 字符）
curl -s -X POST http://localhost:8080/system/form/submit-data/visit_apply \
  -H "Authorization: $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"visitor":"李明","days":2}'
```

### 在线表单（零代码业务表）

1. 在「代码生成」导入业务表，勾选列表展示、查询条件和表单编辑字段。
2. 打开「系统管理 → 在线表单」，选中表即可直接分页查询、新增、编辑与删除。
3. 也可按表编号调用接口查询元数据与分页行：

```bash
curl -s "http://localhost:8080/system/online-form/page?tableId=1&pageNum=1&pageSize=10" \
  -H "Authorization: $TOKEN"
```

## 注意事项

- 表单设计权限为 `sys:form:list`、`sys:form:save` 与 `sys:form:remove`。
- 在线表单权限为 `sys:online:list` 与 `sys:online:edit`。
- 查填报记录（`/system/form/data/{formKey}`）时，无 `sys:form:list` 仅见本人提交。
- 删除表单定义会同步清理当前租户下该表单的历史填报记录。
- 停用状态的表单拒绝新填报；`formKey` 创建后不可修改。

::: details 生产踩坑：受保护系统表、保留列与无 tenant_id 表守卫
- `OnlineService.isRuntimeProtectedTable` 会自动屏蔽核心系统表，避免误通过在线表单篡改平台账号与权限数据。
- 在线表单提交时会自动忽略 `tenant_id`、`is_deleted`、`create_time` 等保留审计列，归属与审计字段一律由服务端写入。
- 若导入的物理表不含 `tenant_id` 列，在线表单会将其视为平台共享表并 Fail-Closed 仅放行平台超管，防止跨租户越权读写。
- 表单设计单次提交 JSON 上限 20000 字符，超长会直接返回业务提示；富文本或大附件请先上传对象存储再回填链接。
:::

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
