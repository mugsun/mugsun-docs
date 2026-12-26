# Designers

The admin console ships four visual designers: two for approval workflows, one for Vue Flow AI app orchestration, and one for drag-and-drop forms.

This page shows when to pick each designer and covers publishing flows, AI pre-review nodes, and control nodes; see [Forms](/en/boot/features/form) for the form designer.

## Choosing a designer

| Designer | Where to open | Best for |
| --- | --- | --- |
| Flow designer | "Design Flow" under "System Settings → Flow Definitions" | Sequential approvals with form binding and per-node field permissions |
| Graphical flow designer | "Design Flow Graphically" under "System Settings → Flow Designer" | Approvals needing conditional branches, parallel joins or AI pre-review |
| AI app orchestration | "Orchestrate" on a card in "AI Center → Apps" | Wiring LLM, knowledge base, HTTP and MCP nodes on a Vue Flow canvas |
| Form designer | "System Settings → Form Designer" | Drag-and-drop business forms for workflows or standalone entries |

- Both flow designers publish into the same definition list and are restricted to the platform super admin.

## Flow designer

Open "System Settings → Flow Definitions" and click "Design Flow" (requires `sys:flow:design`).

<div class="ms-steps">

### Enter code and name

Provide a unique English "Flow Code" (such as `purchase`) and a display "Flow Name". Both are required.

### Bind a form (optional)

Attach a designed form so initiators fill it on start and approvers see fields according to node permissions.

### Add approval nodes

Start from the default "Department Approval" node and click "+ Add Approval Node" in execution order, assigning at least one candidate per node.

### Publish

Click "Publish Flow". Once "Flow published" appears, click "Start" in the list to run an instance.

</div>

For runtime execution and approvals, see [Workflow](/en/boot/features/workflow).

### Choosing candidates {#candidates}

Both flow designers share five candidate types and allow multiple candidates per node:

| Type | Approvers |
| --- | --- |
| Role | Users holding the role |
| Department | Users in the department |
| Specific User | User chosen by username or nickname search |
| Initiator | Account that started the flow |
| Department Leader | Leader of the initiator's department |

### Field permissions

With a form bound, each node displays a "Field Permissions" button to mark each field "Writable" (default), "Read-only" or "Hidden".

Rebinding to another form clears previously configured field permissions.

## Graphical flow designer

![A leave approval flow in the graphical flow designer](/screenshots/pc/flow-graph-designer.png)

Open "System Settings → Flow Designer" and click "Design Flow Graphically" (requires `sys:flow:design-graph`).

Fill in "Flow Code", "Flow Name" and optional "Category". The canvas starts with "Start → Approval → End"; click "+" between nodes to insert steps.

### Node types and sign modes

| Node | Purpose | Key settings |
| --- | --- | --- |
| Approval Node | Human review | Name, candidates (see [above](#candidates)) and sign mode |
| Condition Branch | Route by flow variables | Branch labels, expressions and "Otherwise" default branch |
| Parallel Branch | Run branches concurrently and join | At least two branches |
| AI node | Invoke an AI app and write results back | AI app, timeout, failure policy and variable maps |

| Sign mode | Pass rule |
| --- | --- |
| Any-sign | Passes when any single candidate approves |
| All-sign | Passes only when every candidate approves |
| Majority-sign | Passes when more than half approve |

### Condition branch

A new condition branch starts with "Branch One" and "Otherwise". Click "+ Branch" to expand and combine multiple rules with AND or OR.

- Tick "Otherwise (default branch)" for the fallback branch with no conditions.
- Variable names start with a letter or underscore and use letters, digits or underscores; values must not contain `|`, `@@` or newlines.

| Comparison | Use |
| --- | --- |
| Equals / Not equals | Exact comparison |
| Greater / Greater or equal / Less / Less or equal | Numeric or ordered comparison |
| Contains / Does not contain | Substring match |

### AI node

| Setting | Notes |
| --- | --- |
| AI app | Enabled workflow or chat flow app in the current tenant (up to 100 per type) |
| Timeout | `1000` to `300000` ms, default `120000` |
| On failure | Reject to previous, stay on node, or transfer to a role |
| Input / Output map | Maps variables between flow and AI app; input map is required but may have zero rows |

Prompts live inside the AI app itself; see [Workflow AI pre-check](/en/boot/features/workflow#ai-approval) for full runtime rules.

### Publish and version management

Before publishing, clicking "Publish Flow" validates three groups of requirements:

- Flow code and flow name are filled in, and the canvas contains at least one node.
- Every approval node has at least one candidate and every AI node selects an app.
- Every condition branch has conditions or "Otherwise" ticked, and every parallel node has at least two branches.

::: warning The graphical designer keeps no draft
Canceling or closing the dialog discards unsaved work. To revise a published flow, redraw and publish under the same flow code to create a new version.
:::

Each version occupies a row on "Flow Designer" (actions require `sys:flow:definition`):

| Action | Effect |
| --- | --- |
| Disable / Enable | Blocks or restores starting new instances |
| Copy as New Version | Clones an "Unpublished" copy with version + 1 |
| Delete | Removes an unused version; disable flows that already have instances |

## AI app orchestration {#ai-app-orchestration}

![The app orchestration canvas with node properties on the right](/screenshots/pc/ai-app-orchestration.png)

Open "AI Center → Apps", create an app, then click "Orchestrate" on its card.

| App type | Orchestration view |
| --- | --- |
| Workflow / Chat flow | Canvas pre-wired with "Start → LLM → End" |
| Text generation | Canvas pre-wired with "Start → Text → End" |
| Chat assistant | Form for model parameters, system prompt, opening and starter questions (no canvas) |

### Canvas actions and node catalog

Drag nodes from the left palette, wire right-to-left handles, edit settings in "Node properties" on the right, and press Backspace to remove selected items.

Each canvas allows exactly one "Start" and one "End", with no self-loops or duplicate edges in the same direction.

| Node | Type | Purpose | Inspector fields |
| --- | --- | --- | --- |
| Start / End | `start` / `end` | Entry and final output | Name |
| Branch | `switch` | Route next node by expression | Expression and expected value |
| For each / Parallel | `foreach` / `parallel` | Array loop or concurrent branches | See [For each and Parallel nodes](#ai-flow-control) |
| LLM | `llm` | Send prompt to chat model | Prompt |
| Knowledge base | `rag` | Retrieve knowledge-base chunks | Knowledge base ID |
| Extract / Optimize | `extract` / `optimize` | Extract fields or rewrite/summarize | Prompt |
| Database | `db` | Run a read-only SQL query | SQL |
| Text | `text` | Render a string template | Template |
| HTTP | `http` | Call an external endpoint | URL |
| Classifier / Update var / MCP / Notice / Code | `question` / `updateVar` / `mcp` / `notice` / `code` | Classify, mutate vars, call MCP, notify or placeholder | Name (extra fields via DSL below) |

All nodes except Start and End accept an "Output variable". Reference variables with <code v-pre>{{name}}</code>; `input` holds user input and `output` holds the prior node result.

### Save, run and export

| Button | Action | Permission |
| --- | --- | --- |
| Save | Validates and persists the canvas | `ai:app:design` |
| Run | Executes once with a fixed greeting and displays output below | `ai:app:run` |
| Share | Generates a shareable link | `ai:app:publish` |
| Export DSL | Downloads canvas JSON as `ai-app-<app id>.json` | None |

::: warning Save before running or leaving
"Run" executes the last saved revision, and leaving the page does not prompt before discarding unsaved edits.
:::

## For each and Parallel nodes {#ai-flow-control}

"For each" and "Parallel" are control nodes: drop child nodes on the canvas first, then select them inside "Node properties" without drawing wires.

| Node | Key settings and defaults |
| --- | --- |
| For each (`foreach`) | Required "Input path" (`items`, `data.list`); item/index vars default `item`/`index`; max iterations 1–100 (default 20); timeout 1000–300000 ms (default 120000); aggregate (Array/Last/None); item failure (Continue/Abort); output var default `foreachResults` |
| Parallel (`parallel`) | At least 2 branches, max 2–16 (default 8); unique branch IDs (`b1`/`b2`); output var default `branch_<branch ID>`; timeout default 120000 ms; wait-for-all and isolated branch failure are locked |

- Loop bodies and parallel branches cannot nest another `foreach` or `parallel` node.
- Running displays "Control node results": "Truncated" means array length exceeded max iterations; "Partial success" means at least one branch failed.
- See [Workflow control nodes](/en/boot/features/workflow#ai-flow-control) for runtime rules and error codes.

::: details Common orchestration gotchas
- **"Run" ignores recent edits**: Run executes the last saved revision—always click Save before testing.
- **AI app missing in approval AI node dropdown**: confirm the app is enabled, belongs to the current tenant, and is of type Workflow or Chat flow.
- **Child nodes inside For each / Parallel complain about edges**: select child nodes inside the control node's inspector panel instead of wiring them on the canvas.
:::

## Limits and extending via DSL

A single execution runs at most 200 steps. Non-branch nodes with multiple outgoing edges follow the first edge only. The `code` node returns a notice without executing scripts, and `extract` / `optimize` do not read inspector prompts yet.

::: details Adding fields not yet exposed in Node properties
These runtime fields are configured via DSL: Database `datasourceId`, MCP `mcpToolId`, Notification `channelId`, Classifier `categories`, Update variable `operations` and Branch downstream `case`.

Save on the canvas, click "Export DSL", add the fields inside each node's `data`, and POST the updated string (requires `ai:app:design`); later canvas saves preserve them:

```http
POST /system/ai/app/dsl/save?id=<app id>
Content-Type: application/json

{ "dsl": "<edited DSL JSON string>" }
```
:::

## Next steps

<div class="ms-cards">

- [Workflow](/en/boot/features/workflow) Start flows, handle approvals and configure AI pre-checks.
- [Forms](/en/boot/features/form) Design forms and bind them to approval flows.
- [AI center](/en/pc/ai-center) Configure models, knowledge bases and the MCP toolbox.

</div>
