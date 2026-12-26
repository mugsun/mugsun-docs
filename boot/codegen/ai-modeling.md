# AI 辅助建模

手头还没有业务表时，在「系统管理 → 动态建表」写一段中文或规则描述，让 `AiModelService` 先产出可编辑草案。

所有表结构必须经人工核对并点击确认后才写库建表，绝不静默改动数据库。

## 描述怎么写

规则模式下，首段写英文表名与中文说明，后续每段写一个字段（英文名、中文标签与类型词），段间用中英文分号、逗号、顿号或换行分隔：

```text
product_comment 商品评论；content 评论内容 文本，score 评分 整数，author 作者 文本，comment_time 评论时间 日期
```

粘贴到「规则建模」后点击「生成候选」，即可在表格里调整每一列的名称、类型与控件：

![规则建模页签：上面是描述，下面是按描述生成的候选字段](/screenshots/codegen/gen-modeling-draft.png)

类型词决定了默认 Java 类型与 Element Plus 表单控件：

| 类型词 | Java 类型 | Element Plus 控件 |
| --- | --- | --- |
| 长文本、富文本、文本、内容、备注、描述 | `String` | `ElInput`（多行文本） |
| 金额、价格、小数 | `BigDecimal` | `ElInputNumber` |
| 长整数、编号 | `Long` | `ElInputNumber` |
| 整数、数量、库存、评分 | `Integer` | `ElInputNumber` |
| 日期时间、时间 | `LocalDateTime` | `ElDatePicker` |
| 日期 | `LocalDate` | `ElDatePicker` |
| 开关、是否、布尔 | `Integer` | `ElSwitch` |
| 状态、类型、下拉 | `String` | `ElSelect` |

未命中类型词的字段默认生成 `String` 与单行输入框，候选会自动补齐主键 `id` 与审计列。

建表时 `DdlService` 还会统一加上 `tenant_id` 租户隔离列。

## 接入大模型

当 `mugsun-boot-ai` 已启用并配好对话模型时，描述会优先交给 `GenAiDraftEnhancer` 走大模型。

此时可直接输入纯中文业务描述（如「记录门店每天的客流量和销售额」），系统优先选用 AI 中心默认对话模型。

若 AI 模块未启用、模型调用失败或返回标识符不合规，系统自动回落到上面的规则解析器。

::: tip 说明文案与自然语言支持
页面默认提示按规则解析编写；接入大模型后，直接输入自然中文句子同样能生成可编辑候选。
:::

## 确认和建表

候选审核无误后，可选两种提交动作：

| 动作 | 行为 |
| --- | --- |
| 确认并建表（`build = true`） | 在同一事务内写入元数据并按当前 `SqlDialect` 建物理表，建表失败时元数据一起回滚 |
| 仅保存配置（`build = false`） | 只保存元数据，稍后可在「动态表管理」预览 DDL 并建表 |

表名与列名须以小写字母开头，仅含小写字母、数字和下划线。`DdlService` 严禁新建或重建以下受保护表：

| 保护类别 | 受保护的表名 |
| --- | --- |
| 平台前缀 | `sys_`、`flyway_`、`flow_`、`qrtz_`、`act_`、`biz_`、`help_`、`viz_`、`ai_`、`gis_`、`track_` |
| 精确表名 | `gen_table`、`gen_column`、`gen_config`、`spatial_ref_sys` |

## 管理已建的表

「动态表管理」列出全部建模表，提供五项操作：

| 操作 | 作用 |
| --- | --- |
| 字段配置 | 修改字段属性；改列名按 `RENAME COLUMN` 处理，新增列按 `ADD COLUMN` 处理 |
| 预览 DDL | 返回将执行的方言 DDL 语句，不修改数据库 |
| 建表 | 物理表不存在时按当前元数据执行 `CREATE TABLE` |
| 增量同步 | 对已有物理表执行 `ADD` 与 `RENAME`，保留存量业务数据 |
| 强制重建 | `DROP` 后重新 `CREATE`，清空表内全部数据（仅平台超管可执行） |

## 验证

在「规则建模」粘贴开头示例并点「生成候选」。

若字段段同时含「时间」和「日期」，系统先命中「时间」（`LocalDateTime`），在表格里调整即可。

点击「确认并建表」后切到「动态表管理」，列表中应出现 `product_comment`：

![动态表管理页签：每张表一行，右侧是字段配置、预览 DDL 和建表等操作](/screenshots/codegen/gen-modeling-manage.png)

也可直接调接口：`/system/gen/ai/draft` 只返回候选不写库。

把响应中的 `table` 和 `columns` 加上 `"build": true` 提交给 `/system/gen/ai/confirm` 即可建表：

```bash
curl -s -X POST http://localhost:8080/system/gen/ai/draft \
  -H "Authorization: $TOKEN" -H 'Content-Type: application/json' \
  -d '{"description":"product_comment 商品评论；score 评分 整数"}'
```

预期返回含 `table`（含表名与注释）与 `columns`（已自动补齐 `id`、审计列与 `tenant_id`）的 JSON 草案。

::: details 让大模型建模更准的提示词技巧
- 写清表用途、核心字段类型与状态取值，例如：「建一张门店巡检记录表，含门店编码、巡检日期、评分整数、整改状态枚举（待整改/已复核）与现场备注长文本」。
- 避免使用 `sys_`、`ai_`、`gis_`、`track_` 等受保护前缀，否则确认阶段会被 `DdlService` 直接拦截。
- 若字段同时含「日期」与「时间」，默认优先推断为 `LocalDateTime`，在草案表格里可一键改回 `LocalDate`。
:::

## 下一步

<div class="ms-cards">

- [导入已有表](./import) 在代码生成里微调模板类别、字典映射与查询条件。
- [预览和下载产物](./output) 查看生成的全栈代码并下载 zip 放入工程。

</div>
