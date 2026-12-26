# Workflow

Workflow runs on the Warm-Flow engine for visual multi-level approvals. You can insert AI pre-check nodes so an AI app evaluates a submission before a human reviews it.

![Flow Definitions page: each workflow listed with a Start button on the right](/screenshots/pc/workflow-definitions.png)

## What it does

- Design approval nodes, conditional branches, parallel branches, and AI nodes visually in Flow Designer.
- Publish, suspend, activate, copy new versions, and delete flow definitions.
- Process tasks in Approval Center, including My Todos, Initiated, Done, and CC views.
- Support approve, reject, transfer, delegate, add/reduce signers, withdraw, terminate, and CC.
- Bind [forms](./form) to nodes with per-node field rules (read-only, writable, or hidden).

## Enable it

Workflow starts with the backend automatically; tables are created by the single-baseline Flyway migration. Using AI pre-check nodes requires two prerequisites:

- The `mugsun-boot-ai` module is active (`LocalAiFlowApprovalPort` available).
- The current tenant has an enabled AI app of type `workflow` or `chatflow`.

## Use it

<div class="ms-steps">

### Design and publish a flow

As platform super admin, open System Settings → Flow Designer, set the flow code, nodes, and candidate approvers, then publish.

### Start a flow

Open Flow Definitions and click **Start** on the target workflow row to submit a request.

### Handle the task

Approvers open the pending task in Approval Center or Todo Workbench and submit their decision.

![Approval Center todo list with a Handle button on each task row](/screenshots/pc/workflow-approval-center.png)

### Manage running flows

Inspect active instances under Running Flows; users with `sys:flow:running:terminate` can terminate a running instance.

</div>

From backend code, start a flow via `POST /system/flow/start-by/{flowCode}/{businessId}`.

Approvers are determined solely by the flow definition and cannot be overridden by request payloads. Starting a duplicate active instance for the same flow code and business ID is rejected until the prior instance completes, is terminated, or is withdrawn.

## AI pre-check node {#ai-approval}

When a flow enters an AI pre-check node, `AiApprovalNodeListener` runs the bound AI app via `AiFlowApprovalPort` and writes results back into flow variables.

| Outcome | Transition |
| --- | --- |
| Run succeeds and `ai_pass` is not `false` | Auto-passes (`PASS`) to the next node |
| Run succeeds and `ai_pass` is `false` | Records `AI_NOT_PASSED`, keeps output variables, and runs the [failure strategy](#ai-approval-failure) |
| Run fails or times out | Records the error code and runs the [failure strategy](#ai-approval-failure) |

A negative business verdict (`ai_pass=false`) never passes silently, so downstream nodes do not need extra guard conditions. Subsequent approvers see the AI summary, recommendation, and reasoning.

### Bind an app

Set `aiFlowId` on the node to bind an AI app. `AiApprovalAppGate` verifies five conditions before execution:

| Check | Error code if violated |
| --- | --- |
| App exists | `AI_APP_MISSING` |
| App and flow share the same tenant | `AI_TENANT_DENIED` |
| App status is enabled | `AI_APP_DISABLED` |
| App type is `workflow` or `chatflow` | `AI_APP_TYPE_DENIED` |
| App contains no [forbidden nodes](#ai-approval-forbidden) | `AI_CAPABILITY_DENIED` |

Missing tenant information on either the app or the flow instance fails closed with `AI_TENANT_DENIED`. In local frontend development, set `VITE_FLOW_AI_MOCK=true` to populate mock app options.

### Input: `inputMap`

`inputMap` explicitly maps flow variable names to AI input keys (leaving the target blank keeps the same name):

- Only keys listed in `inputMap` and present in flow variables are forwarded; `{}` passes no inputs.
- Omitting `inputMap` never dumps all flow variables to the AI app.
- Approval history stores a masked input summary where keys matching `password`, `token`, or `secret` appear as `***`.

### Output: `outputMap`

`outputMap` maps AI output keys back to flow variables. Target keys are strictly allowlisted:

| Flow variable | Meaning |
| --- | --- |
| `ai_summary` | Summary text; falls back to app variable `output` when absent |
| `ai_pass` | Pass recommendation; coerces booleans and `true`/`false`/`1`/`0` |
| `ai_reason` | Reasoning or rejection explanation |
| `ai_run_id` | AI run ID written automatically on success |
| `ai_ext_*` | Custom extension keys using letters, digits, and underscores only |

Disallowed target keys fail on publish and are dropped at runtime so AI output cannot overwrite approval variables. Leaving `outputMap` empty writes back `ai_summary`, `ai_pass`, and `ai_reason` by matching names.

### Timeout and failure strategy {#ai-approval-failure}

| Option | Default | Description |
| --- | --- | --- |
| `timeoutMs` | `120000` | AI execution timeout in milliseconds (hard cap `300000`) |
| `onFailure` | `rejectLast` | Action taken on execution failure or `ai_pass=false` |

| `onFailure` value | Effect |
| --- | --- |
| `rejectLast` | Rejects back to the previous node |
| `stay` | Keeps the task at the AI node for manual handling by the initiator |
| `transfer:role:<roleCode>` | Transfers to users with that role in the same tenant; falls back to `rejectLast` if empty |

On failure or rejection, the backend writes `ai_error_code` and `ai_error_msg` to flow variables:

| Error code | Cause |
| --- | --- |
| `AI_APP_MISSING` | No app bound, app missing, or AI module unavailable |
| `AI_APP_DISABLED` | Bound AI app is disabled |
| `AI_APP_TYPE_DENIED` | App type is neither `workflow` nor `chatflow` |
| `AI_TENANT_DENIED` | Cross-tenant binding or missing tenant metadata |
| `AI_CAPABILITY_DENIED` | App DSL contains a forbidden side-effect node |
| `AI_NOT_PASSED` | App succeeded but returned `ai_pass=false` |
| `AI_TIMEOUT` | Execution exceeded `timeoutMs` |
| `AI_EXECUTE_ERROR` | Invalid node config, runtime error, or write-back failure |

### Forbidden nodes {#ai-approval-forbidden}

AI apps embedded in approval flows cannot contain side-effect nodes; any match fails with `AI_CAPABILITY_DENIED`:

| Category | Node types |
| --- | --- |
| Database access | `db`, `sql`, `jdbc` |
| Outbound HTTP | `http`, `https`, `rest`, `fetch`, `webhook` |
| External tools | `mcp`, `tool` |
| Scripting | `code`, `js`, `javascript`, `groovy`, `script` |
| Notifications | `notice`, `notify`, `notification`, `channel`, `webhook_notice` |

LLM (`llm`), knowledge-base retrieval (`rag`), and variable assignment (`updateVar`) nodes are allowed.

### Run record: `aiTrace`

Whenever an AI node passes, rejects, or transfers, it stores an `aiTrace` JSON payload in the approval history viewable in Approval Center:

| Field | Description |
| --- | --- |
| `aiFlowId` / `runId` | Bound AI app ID and execution run ID |
| `inputSummary` | Redacted summary of forwarded inputs |
| `output` | Written `ai_summary`, `ai_pass`, and `ai_reason` values |
| `errorCode` / `errorMsg` | Failure code and message (`null` on pass) |
| `durationMs` | Elapsed execution time in milliseconds |

When `onFailure` is `stay`, the task remains open; inspect `ai_error_code` and `ai_error_msg` in flow variables.

::: details Local pre-check demo data and limits
- Enabling `mugsun.lab.seed-fronttest=true` locally seeds the demo workflow app and approval flow `ai-preaudit` without requiring a live LLM. Never enable this in production.
- AI apps cannot trigger approval flows in reverse, and edits to an AI app take effect immediately on the next pre-check run.
:::

## For each and Parallel nodes {#ai-flow-control}

AI app orchestration provides `foreach` and `parallel` control nodes (`AiFlowControlConstants`) executed by the AI flow engine independently of Warm-Flow. For canvas editing, see [Designers](/en/pc/designer#ai-flow-control).

| Node type | Designer label | Purpose |
| --- | --- | --- |
| `foreach` | Loop | Run a body sequence once per element in an array |
| `parallel` | Parallel | Run multiple branches concurrently and join when all finish |

### For each: `foreach`

| Field | Default | Description |
| --- | --- | --- |
| `inputPath` | Required | Variable name or dot path resolving to an array |
| `bodyNodeIds` | Required | Ordered body node IDs executed each iteration (max 50) |
| `itemVar` / `indexVar` | `item` / `index` | Current element and zero-based index variable names |
| `maxIterations` | `20` | Max iterations (hard cap `100`); excess items set `truncated: true` |
| `timeoutMs` | `120000` | Node timeout in milliseconds (hard cap `300000`) |
| `aggregate` | `array` | Aggregation mode: `array` (successful outputs), `last`, or `none` |
| `outputVar` | `foreachResults` | Variable receiving aggregated results |
| `onItemFailure` | `continue` | Per-item error handling: `continue` or `abort` |

Iterations run sequentially and share variable state; body nodes are linked via `bodyNodeIds` without canvas edges and cannot nest control nodes.

### Parallel: `parallel`

| Field | Default | Description |
| --- | --- | --- |
| `branches` | Required | Branch definitions (at least 2, up to `maxBranches`) |
| `branches[].id` | Required | Unique branch ID within the node |
| `branches[].bodyNodeIds` | Required | Ordered node IDs executed within the branch |
| `branches[].outputVar` | `branch_<branchId>` | Output variable written on branch success |
| `maxBranches` | `8` | Branch limit (hard cap `16`) |
| `timeoutMs` | `120000` | Whole-node timeout in milliseconds (hard cap `300000`) |

Branches run concurrently under the run's tenant context with isolated variable copies. A failed branch does not cancel siblings; combined results write to `parallelResults` with `partial: true`.

### Error codes and demo data

In run details, `foreach` exposes `iterations` and `truncated`, while `parallel` exposes `branches` and `partial`.

| Error code | When it occurs |
| --- | --- |
| `AI_FOREACH_INPUT_NOT_ARRAY` | `inputPath` is blank or does not resolve to an array |
| `AI_FOREACH_MAX_ITERATIONS` | Configured `maxIterations` exceeds 100 |
| `AI_FOREACH_TIMEOUT` | `foreach` node timed out |
| `AI_FOREACH_BODY_INVALID` | Body is empty, missing nodes, nested, or exceeds 50 nodes |
| `AI_FOREACH_ITEM_ERROR` | An iteration failed under `onItemFailure: abort` |
| `AI_PARALLEL_BRANCH_INVALID` | Invalid branch count, duplicate ID, or invalid body |
| `AI_PARALLEL_TIMEOUT` | `parallel` node or a branch timed out |
| `AI_PARALLEL_BRANCH_FAILED` | A branch failed (recorded inside that branch's result) |
| `EXECUTE_ERROR` | Unclassified execution error |

Apps bound to an [AI pre-check node](#ai-approval) may use `foreach` and `parallel`; [forbidden node](#ai-approval-forbidden) checks scan loop bodies and branches as well.

::: details Control-node demo data and limits
- Local `mugsun.lab.seed-fronttest=true` also seeds three demo apps (array loop, two-way parallel, and loop pre-check) plus approval flow `ai-foreach-preaudit`.
- Nesting control nodes, concurrent `foreach` execution, `parallel` `failFast`, and the `loop` alias are not supported.
:::

## Notes

- Flow design, publishing, and definition management are platform super admin only.
- Starting a flow requires no extra permission code; handling a task is restricted to assigned approvers.
- Published flows are immutable; redesign and publish under the same code to supersede the previous version.
- The default handler for an AI pre-check node is the flow initiator, who receives the task when `onFailure` is `stay`.

## Verify

After starting a flow, inspect the instance and pending task tables:

```sql
SELECT id, flow_status, node_name, create_time FROM flow_instance ORDER BY create_time DESC LIMIT 5;
SELECT id, instance_id, node_name, create_time FROM flow_task ORDER BY create_time DESC LIMIT 5;
```

Tasks shown in the approver's Todo Workbench correspond directly to rows in `flow_task`.

## Next steps

<div class="ms-cards">

- [Forms](./form) Bind custom forms to workflow nodes with per-node field permissions.
- [Designers](/en/pc/designer) Use the flow designer and AI app orchestration canvas.

</div>
