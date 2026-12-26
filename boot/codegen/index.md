# 代码生成

不必重复手写 Entity、Mapper、Controller 与列表页：从已有库表或自然语言建模出发，直接产出全栈代码与菜单 SQL。

产物原生适配 Spring Boot 4、JDK 21、Jackson 3、MyBatis-Flex 与 Vue 3 + Element Plus。

![代码生成页：上面是数据源和导入表单，下面是已导入的表](/screenshots/codegen/gen-list.png)

用平台超管登录管理后台，打开「系统管理 → 代码生成」即可选择数据源、导入库表并预览或下载全栈产物。

## 选一个入口

<div class="ms-cards">

- [AI 辅助建模](./ai-modeling) 还没有业务表时：输入描述生成候选表结构，人工确认后执行跨库 DDL 建表。
- [导入已有表](./import) 数据库已有业务表时：内省库表导入元数据，调整模板、字段控件与字典映射。
- [预览和下载产物](./output) 配置完成后：在线分页预览 MyBatis-Flex 与 Element Plus 代码，下载 zip。

</div>

AI 辅助建模位于「系统管理 → 动态建表」，其余两项位于「系统管理 → 代码生成」。

两条路径最终都落到同一份 `gen_table` 与 `gen_column` 元数据上。

## 模板与多库支持

渲染引擎基于 `GenRenderService` 与 `SqlDialect`，覆盖主流业务形态与国产数据库方言：

| 维度 | 支持范围 |
| --- | --- |
| 后端技术栈 | Spring Boot 4、MyBatis-Flex `BaseEntity`、`@SaCheckPermission`、`@RepeatSubmit` 与 `@OperationLog` |
| 前端技术栈 | Vue 3、TypeScript、Element Plus 表单与表格组件，自动接入 `useDict` 字典 |
| 模板形态 | 单表（`crud`）、懒加载树表（`tree` + `INode`）、主子表（`master` 一对多级联） |
| 建表方言 | PostgreSQL 兼容族（含 openGauss 与金仓）、Oracle 兼容族（含达梦）、MySQL、SQL Server |

## 权限码与门控

全部 `/system/gen*` 接口均须通过平台超管（`000000` + `admin`）与以下权限码校验：

| 权限码 | 作用 |
| --- | --- |
| `sys:gen:list` | 查看数据源、库表列表与表配置，调用规则或 AI 建模候选 |
| `sys:gen:import` | 导入已有业务表为代码生成元数据 |
| `sys:gen:edit` | 保存字段配置、增量同步元数据、删除表配置 |
| `sys:gen:preview` | 在线预览代码、预览 DDL 语句、下载产物 zip |
| `sys:gen:ddl` | 确认建模、执行建表、增量同步与强制重建物理表 |
