# 工作流

在业务单据需要多级人工审批或 AI 预审把关时，用 Warm-Flow 编排并落库追踪。

![流程定义页：每个流程一行，右侧是发起按钮](/screenshots/pc/workflow-definitions.png)

## 能做什么

- 在「流程设计」可视化编排审批节点、条件分支、并行分支与 AI 节点。
- 支持流程的发布、启停与删除，也可直接复制出新版本迭代。
- 在「审批中心」办理待办，查看我发起的、已办的与抄送任务。
- 办理支持通过、退回与转办，也支持委派、加减签，以及撤回、作废和抄送。
- 节点可绑定[表单](./form)，按节点控制字段的只读、可写或隐藏。

## 启用

工作流随后端默认启用，核心表由 Flyway 单基线迁移创建。

启用 AI 预审节点需满足两项前提：

- 已启用 `mugsun-boot-ai` 模块（`LocalAiFlowApprovalPort` 生效）。
- 本租户下存在已启用的 `workflow` 或 `chatflow` 类型 AI 应用。

## 使用

<div class="ms-steps">

### 设计并发布流程

平台超管进入「系统管理 → 流程设计」，配置编码、节点与候选人后发布。

### 发起流程

用户打开「流程定义」，在对应流程行点「发起」提交审批单。

### 办理任务

审批人在「审批中心」或「待办工作台」打开任务并填写审批意见。

![审批中心的待办列表，每条任务右侧是办理按钮](/screenshots/pc/workflow-approval-center.png)

### 管理运行中流程

在「运行中的流程」查看未办结实例，持 `sys:flow:running:terminate` 可终止。

</div>

业务代码或前端也可通过接口携带变量直接发起流程：

```bash
curl -s -X POST "http://localhost:8080/system/flow/start-by/leave/LV-2026-001" \
  -H "Authorization: $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"days":3,"reason":"年假申请"}'
```

```json
{"code":200,"success":true,"data":189460988842000201,"msg":"操作成功","dataType":null}
```

审批人完全由流程定义决定，请求参数不可指定审批人。

同编码同业务单号存在未办结实例时拒绝重复发起，办结、终止或撤销后可复用。

## AI 预审节点 {#ai-approval}

进入 AI 预审节点时，`AiApprovalNodeListener` 调 `AiFlowApprovalPort` 写回变量。

| 执行结果 | 流程走向 |
| --- | --- |
| 执行成功且 `ai_pass` 非 `false` | 自动通过（`PASS`），流转至下一节点 |
| 执行成功但 `ai_pass` 为 `false` | 记 `AI_NOT_PASSED` 并保留结论变量，按[失败策略](#ai-approval-failure)处置 |
| 执行失败或超时 | 记错误码并按[失败策略](#ai-approval-failure)处置 |

业务未通过不会静默放行，下游无需补条件节点，审批人可查看 AI 摘要与理由。

### 绑定应用

节点配置 `aiFlowId` 指定 AI 应用。`AiApprovalAppGate` 在执行前逐项校验：

| 校验条件 | 不满足时的失败码 |
| --- | --- |
| 应用存在 | `AI_APP_MISSING` |
| 应用与流程同属一个租户 | `AI_TENANT_DENIED` |
| 应用状态为已启用 | `AI_APP_DISABLED` |
| 应用类型为 `workflow` 或 `chatflow` | `AI_APP_TYPE_DENIED` |
| 应用不含[不允许的节点](#ai-approval-forbidden) | `AI_CAPABILITY_DENIED` |

若应用或流程实例缺少租户信息，一律按 `AI_TENANT_DENIED` 拒绝。

本地前端开发时可将 `VITE_FLOW_AI_MOCK` 设为 `true` 使用模拟下拉列表。

### 入参 `inputMap`

`inputMap` 声明「流程变量名 → AI 入参名」的映射，留空则同名传递：

- 仅传递映射中声明且流程变量中存在的键；空对象 `{}` 表示不传任何入参。
- 未配置映射时不会把全量流程变量透传给 AI。
- 审批记录保留入参摘要，含 `password`、`token` 或 `secret` 的键自动脱敏。

### 出参 `outputMap`

`outputMap` 声明「AI 输出名 → 流程变量名」的写回映射，目标键受白名单约束：

| 流程变量 | 说明 |
| --- | --- |
| `ai_summary` | 预审摘要；缺省时回退取应用输出的 `output` |
| `ai_pass` | 是否建议通过，支持布尔值及 `true`/`false`/`1`/`0` 转换 |
| `ai_reason` | 预审结论或拒绝理由 |
| `ai_run_id` | 本次 AI 运行编号，成功时系统自动写入 |
| `ai_ext_*` | 自定义扩展键，前缀后仅允许字母、数字与下划线 |

名单外的目标键在发布时报错、运行时丢弃，防止 AI 覆盖业务审批变量。

不填 `outputMap` 时自动按同名写回前三项。

### 超时和失败策略 {#ai-approval-failure}

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `timeoutMs` | `120000` | AI 执行超时时间（毫秒），硬上限 `300000` |
| `onFailure` | `rejectLast` | 失败或 `ai_pass=false` 时的流转策略 |

| `onFailure` 取值 | 处置效果 |
| --- | --- |
| `rejectLast` | 自动退回上一节点 |
| `stay` | 留在当前节点，由发起人在待办中手工处理 |
| `transfer:role:<角色码>` | 转办给本租户对应角色成员；角色无人时退回上一节点 |

失败或未通过时，系统将失败码写入 `ai_error_code`，原因写入 `ai_error_msg`：

| 失败码 | 触发原因 |
| --- | --- |
| `AI_APP_MISSING` | 未绑定应用、应用不存在或未启用 AI 模块 |
| `AI_APP_DISABLED` | 绑定的 AI 应用处于停用状态 |
| `AI_APP_TYPE_DENIED` | 应用类型不是 `workflow` 或 `chatflow` |
| `AI_TENANT_DENIED` | 跨租户绑定，或缺少实例与应用的租户归属 |
| `AI_CAPABILITY_DENIED` | 应用 DSL 中包含内嵌禁止节点 |
| `AI_NOT_PASSED` | 应用执行成功但业务结论 `ai_pass=false` |
| `AI_TIMEOUT` | AI 执行超过 `timeoutMs` 上限 |
| `AI_EXECUTE_ERROR` | 节点配置异常、执行出错或结果写回失败 |

### 不允许的节点 {#ai-approval-forbidden}

绑定到审批流的 AI 应用禁止包含外部副作用节点，命中即报 `AI_CAPABILITY_DENIED`：

| 禁止类别 | 节点类型 |
| --- | --- |
| 数据库访问 | `db`、`sql`、`jdbc` |
| 外部 HTTP 请求 | `http`、`https`、`rest`、`fetch`、`webhook` |
| 外部工具调用 | `mcp`、`tool` |
| 脚本执行 | `code`、`js`、`javascript`、`groovy`、`script` |
| 通知推送 | `notice`、`notify`、`notification`、`channel`、`webhook_notice` |

大模型（`llm`）、知识库检索（`rag`）和变量赋值（`updateVar`）节点可正常使用。

### 运行记录 `aiTrace`

AI 节点自动通过、退回或转办时，都会把 `aiTrace` 写入历史审批扩展字段：

| 字段 | 说明 |
| --- | --- |
| `aiFlowId` / `runId` | 绑定的应用编号与本次运行编号 |
| `inputSummary` | 已脱敏的入参摘要 |
| `output` | 写回的 `ai_summary`、`ai_pass` 与 `ai_reason` |
| `errorCode` / `errorMsg` | 失败码与错误说明，正常通过时为空 |
| `durationMs` | 本次执行耗时（毫秒） |

当 `onFailure` 为 `stay` 时任务未办结，可在流程变量查 `ai_error_code` 与 `ai_error_msg`。

::: details 生产踩坑：Warm-Flow 非事务回调与 AI_NOT_PASSED 行为
- Warm-Flow 引擎推进与监听器不与外部长耗时调用共事务，须前置校验。
- 业务前置条件须在调 `FlowEngine` 写库前完成，勿依赖流转后回滚。
- 发起锁 `mugsun:flow:start:` 在 AI 预审期间自动续期，防并发重提。
- `ai_pass=false` 不会静默放行，会记 `AI_NOT_PASSED` 并走 `onFailure`。
- 如需人工复核而非退回，请将 `onFailure` 配成 `transfer:role:` 或 `stay`。
- 本地开 `mugsun.lab.seed-fronttest` 可写演示流程 `ai-preaudit`，生产禁开。
:::

## 循环和并行节点 {#ai-flow-control}

AI 应用编排内置 `foreach` 与 `parallel` 控制节点，由 AI 引擎独立调度。

相关常量见 `AiFlowControlConstants`，画布操作见[设计器](/pc/designer#ai-flow-control)。

| 节点类型 | 设计器名称 | 作用 |
| --- | --- | --- |
| `foreach` | 循环 | 按数组元素依次运行循环体节点 |
| `parallel` | 并行 | 并发执行多条独立分支，全部结束后汇合 |

### 循环 `foreach`

| 字段 | 默认值 | 说明 |
| --- | --- | --- |
| `inputPath` | 必填 | 取数组的变量名或点分路径，取值必须为数组 |
| `bodyNodeIds` | 必填 | 循环体节点编号列表，按顺序执行（上限 50 个） |
| `itemVar` / `indexVar` | `item` / `index` | 当前元素与下标变量名（从 0 开始） |
| `maxIterations` | `20` | 最大循环轮数，硬上限 `100`，超长时截断并标 `truncated` |
| `timeoutMs` | `120000` | 整个节点超时上限（毫秒），硬上限 `300000` |
| `aggregate` | `array` | 汇总方式：`array` 收集成功项、`last` 取末轮、`none` 不写 |
| `outputVar` | `foreachResults` | 汇总结果写入的变量名 |
| `onItemFailure` | `continue` | 单轮失败策略：`continue` 继续下一轮，`abort` 立即终止 |

各轮串行执行并共用变量上下文；`bodyNodeIds` 在属性面板关联，不可嵌套控制节点。

### 并行 `parallel`

| 字段 | 默认值 | 说明 |
| --- | --- | --- |
| `branches` | 必填 | 分支数组，至少 2 条，最多 `maxBranches` 条 |
| `branches[].id` | 必填 | 分支编号，节点内唯一 |
| `branches[].bodyNodeIds` | 必填 | 分支内顺序执行的节点编号列表 |
| `branches[].outputVar` | `branch_<分支编号>` | 分支成功后的输出变量名 |
| `maxBranches` | `8` | 分支数上限，硬上限 `16` |
| `timeoutMs` | `120000` | 整体超时上限（毫秒），硬上限 `300000` |

各分支在同租户上下文中并发运行，并持有独立变量副本。

单分支失败不取消其他分支，结果汇总至 `parallelResults` 并标记 `partial: true`。

### 错误码与演示数据

`foreach` 含 `iterations` 与 `truncated`，`parallel` 含 `branches` 与 `partial`。

| 错误码 | 触发条件 |
| --- | --- |
| `AI_FOREACH_INPUT_NOT_ARRAY` | 未填 `inputPath` 或取值不是数组 |
| `AI_FOREACH_MAX_ITERATIONS` | 配置的 `maxIterations` 超过上限 100 |
| `AI_FOREACH_TIMEOUT` | `foreach` 节点整体超时 |
| `AI_FOREACH_BODY_INVALID` | 循环体为空、节点不存在、嵌套控制节点或超 50 节点 |
| `AI_FOREACH_ITEM_ERROR` | 单轮失败且策略为 `abort` |
| `AI_PARALLEL_BRANCH_INVALID` | 分支数、编号或分支体配置不合规 |
| `AI_PARALLEL_TIMEOUT` | `parallel` 节点或子分支超时 |
| `AI_PARALLEL_BRANCH_FAILED` | 某条分支失败（记在该分支结果内） |
| `EXECUTE_ERROR` | 其他未归类执行错误 |

[AI 预审节点](#ai-approval)绑定的应用可含 `foreach` 与 `parallel`。

[不允许的节点](#ai-approval-forbidden)校验同样覆盖循环体和分支内部。

::: details 控制节点演示数据与已知限制
- 本地开启 `mugsun.lab.seed-fronttest` 后，还会写入三套控制节点演示应用与流程 `ai-foreach-preaudit`。
- 循环体与分支不可嵌套，不支持 `foreach` 并发迭代与 `parallel` 遇错快退（`failFast`），无 `loop` 别名。
:::

## 注意事项

- 流程设计、发布与定义管理仅平台超管可操作。
- 发起流程不要求额外权限码；办理任务仅限当前节点指派的审批人。
- 已发布流程不可原地修改，调整时用相同编码重新发布，旧版本自动下线。
- AI 预审节点默认办理人为发起人，`onFailure=stay` 时任务进入发起人待办。

## 验证

发起一个流程后，查询实例与待办任务表：

```sql
SELECT id, flow_status, node_name, create_time FROM flow_instance ORDER BY create_time DESC LIMIT 5;
SELECT id, instance_id, node_name, create_time FROM flow_task ORDER BY create_time DESC LIMIT 5;
```

审批人在「待办工作台」看到的任务与 `flow_task` 中的记录一致。

## 下一步

<div class="ms-cards">

- [表单](./form) 为审批节点绑定表单，并按节点配置字段读写权限。
- [设计器](/pc/designer) 查看流程设计器与 AI 应用编排画布的操作说明。

</div>
