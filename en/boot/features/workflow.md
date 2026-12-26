# Workflow

Orchestrate visual multi-level approvals on Warm-Flow and optionally place an AI pre-check node ahead of human reviewers.

![Flow Definitions page: each workflow listed with a Start button on the right](/screenshots/pc/workflow-definitions.png)

## What it does

- Design approval nodes, conditional gateways, parallel branches, and AI nodes visually in Flow Designer.
- Publish, suspend, activate, clone new versions, and delete flow definitions.
- Process tasks in Approval Center across My Todos, Initiated, Done, and CC views.
- Support approve, reject, transfer, delegate, add/remove signers, withdraw, terminate, and CC.
- Bind [forms](./form) to individual nodes with per-node read-only, writable, or hidden field rules.

## Enable it

Workflow starts with the backend automatically; core tables come from the single-baseline Flyway migration. Enabling AI pre-check nodes requires two prerequisites:

- The `mugsun-boot-ai` module is active (`LocalAiFlowApprovalPort` available).
- The current tenant has an enabled AI app of type `workflow` or `chatflow`.

## Use it

<div class="ms-steps">

### Design and publish a flow

As platform super admin, open System Settings → Flow Designer, configure the flow code, nodes, and candidate approvers, then publish.

### Start a flow

Open Flow Definitions and click **Start** on the target row to submit a new instance.

### Handle the task

Approvers open pending tasks in Approval Center or Todo Workbench and record their decision.

![Approval Center todo list with a Handle button on each task row](/screenshots/pc/workflow-approval-center.png)

### Manage running flows

Inspect active instances under Running Flows; users holding `sys:flow:running:terminate` can terminate a stuck instance.

</div>

From backend services or custom UIs, start a flow with initial variables over HTTP:

```bash
curl -s -X POST "http://localhost:8080/system/flow/start-by/leave/LV-2026-001" \
  -H "Authorization: $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"days":3,"reason":"Annual leave"}'
```

```json
{"code":200,"success":true,"data":189460988842000201,"msg":"Operation succeeded","dataType":null}
```

Approvers come strictly from the published flow definition and cannot be injected via request payloads. Starting a duplicate active instance for the same `flowCode` and `businessId` is rejected until the prior instance completes, terminates, or is withdrawn.

## AI pre-check node {#ai-approval}

When execution reaches an AI pre-check node, `AiApprovalNodeListener` invokes the bound AI app through `AiFlowApprovalPort` and writes allowlisted outputs back to flow variables.

| Outcome | Transition |
| --- | --- |
| Run succeeds and `ai_pass` is not `false` | Auto-passes (`PASS`) to the next node |
| Run succeeds and `ai_pass` is `false` | Records `AI_NOT_PASSED`, preserves output variables, and runs the [failure strategy](#ai-approval-failure) |
| Run fails or times out | Records the error code and runs the [failure strategy](#ai-approval-failure) |

A negative verdict (`ai_pass=false`) never passes silently, so downstream nodes do not need extra guard conditions. Subsequent approvers inspect the AI summary, verdict, and reasoning directly.

### Bind an app

Configure `aiFlowId` on the node to bind an AI app. `AiApprovalAppGate` verifies five gates before execution:

| Check | Error code if violated |
| --- | --- |
| App exists | `AI_APP_MISSING` |
| App and flow share the same tenant | `AI_TENANT_DENIED` |
| App status is enabled | `AI_APP_DISABLED` |
| App type is `workflow` or `chatflow` | `AI_APP_TYPE_DENIED` |
| App contains no [forbidden nodes](#ai-approval-forbidden) | `AI_CAPABILITY_DENIED` |

Missing tenant metadata on either the app or the flow instance fails closed with `AI_TENANT_DENIED`. In local frontend development, set `VITE_FLOW_AI_MOCK=true` to populate mock app choices.

### Input: `inputMap`

`inputMap` explicitly maps flow variable names to AI input keys (leaving a target blank forwards the same key name):

- Only keys declared in `inputMap` and present in flow variables are forwarded; `{}` sends no inputs.
- Omitting `inputMap` never dumps all flow variables to the AI app.
- Approval history saves a masked input summary where keys containing `password`, `token`, or `secret` render as `***`.

### Output: `outputMap`

`outputMap` maps AI output keys back to flow variables. Target keys are strictly allowlisted:

| Flow variable | Meaning |
| --- | --- |
| `ai_summary` | Summary text; falls back to app variable `output` when absent |
| `ai_pass` | Pass recommendation; coerces booleans and `true`/`false`/`1`/`0` |
| `ai_reason` | Reasoning or rejection explanation |
| `ai_run_id` | AI run ID written automatically on success |
| `ai_ext_*` | Custom extension keys using letters, digits, and underscores only |

Disallowed target keys fail at publish time and are dropped at runtime so AI output cannot overwrite approval state. Leaving `outputMap` empty writes back `ai_summary`, `ai_pass`, and `ai_reason` by matching names.

### Timeout and failure strategy {#ai-approval-failure}

| Option | Default | Description |
| --- | --- | --- |
| `timeoutMs` | `120000` | AI execution timeout in milliseconds (hard cap `300000`) |
| `onFailure` | `rejectLast` | Action taken on execution failure or `ai_pass=false` |

| `onFailure` value | Effect |
| --- | --- |
| `rejectLast` | Rejects back to the previous node |
| `stay` | Keeps the task at the AI node for manual handling by the initiator |
| `transfer:role:<roleCode>` | Transfers to users holding that role in the same tenant; falls back to `rejectLast` if empty |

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

Whenever an AI node passes, rejects, or transfers, it stores an `aiTrace` JSON payload in approval history viewable in Approval Center:

| Field | Description |
| --- | --- |
| `aiFlowId` / `runId` | Bound AI app ID and execution run ID |
| `inputSummary` | Redacted summary of forwarded inputs |
| `output` | Written `ai_summary`, `ai_pass`, and `ai_reason` values |
| `errorCode` / `errorMsg` | Failure code and message (`null` on pass) |
| `durationMs` | Elapsed execution time in milliseconds |

When `onFailure` is `stay`, the task remains open; inspect `ai_error_code` and `ai_error_msg` in flow variables.

::: details Production pitfalls: Warm-Flow non-transactional hooks and AI_NOT_PASSED
- Warm-Flow state transitions and `create` listeners such as `AiApprovalNodeListener` execute outside an external atomic rollback boundary. Always finish business precondition checks before invoking `FlowEngine` instead of relying on rollback after a listener runs.
- `startByCode` acquires a distributed lock (`mugsun:flow:start:<tenant>:<flowCode>:<businessId>`) that auto-renews while synchronous AI pre-check nodes run (up to 5 minutes), blocking duplicate submissions from impatient double-clicks.
- Returning `ai_pass=false` never fails open: the listener records `AI_NOT_PASSED`, preserves `ai_summary` and `ai_reason`, and runs `onFailure`. Configure `transfer:role:<roleCode>` or `stay` if you want human triage instead of returning to the previous node.
- Setting `mugsun.lab.seed-fronttest=true` locally seeds the demo workflow app and `ai-preaudit` flow without a live LLM—never enable it in production. AI apps cannot trigger approval flows in reverse.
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
