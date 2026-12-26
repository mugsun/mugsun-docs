# Rule chains

Split complex synchronous business logic into reusable Spring components and wire them sequentially or in parallel with LiteFlow EL expressions.

## What it does

- Encapsulate each step as a Spring bean sharing typed state through a request-scoped context object.
- Compose execution graphs with LiteFlow EL syntax such as `THEN(a, b, c)` for sequential steps or `WHEN(a, b)` for parallel branches.
- Ship the built-in `tenantInitChain` example combining `initRole`, `initDept`, and `initAdmin`.

## Enable it

Rule chains start automatically with the backend. Rule paths are configured in `application.yml`:

```yaml
liteflow:
  rule-source: flow/*.el.xml
```

All `.el.xml` files under `classpath:flow/` are loaded automatically on startup.

## Use it

<div class="ms-steps">

### Write node components

Extend `NodeComponent`, annotate with `@LiteflowComponent("nodeId")`, and read or update your context bean inside `process()`:

```java
@LiteflowComponent("checkStock")
public class CheckStockCmp extends NodeComponent {

	@Override
	public void process() {
		OrderContext ctx = getContextBean(OrderContext.class);
		ctx.addStep("Stock verified");
	}
}
```

### Declare a chain XML file

Add an `.el.xml` file under `src/main/resources/flow/` declaring the EL chain:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<flow>
	<chain name="orderChain">
		THEN(checkStock, WHEN(lockInventory, notifyWarehouse), createOrder);
	</chain>
</flow>
```

### Execute and check the result

Inject `FlowExecutor`, call `execute2Resp`, and always check `isSuccess()` before reading context output:

```java
LiteflowResponse resp = flowExecutor.execute2Resp("orderChain", null, OrderContext.class);
if (!resp.isSuccess()) {
	throw new ServiceException("Rule chain failed: " + resp.getMessage());
}
List<String> steps = resp.getContextBean(OrderContext.class).getSteps();
```

</div>

## Notes

- Rule chains are packaged and deployed with application code rather than edited online in the admin console.
- The sample endpoint `POST /system/rule/tenant-init` requires platform super admin and permission `sys:rule:tenant-init`.
- Component exceptions do not propagate out of `execute2Resp`; always inspect `LiteflowResponse.isSuccess()` and handle `getMessage()` or `getCause()`.

::: details Production pitfalls: rule reload, parallel context safety, and node IDs
- The default `rule-source: flow/*.el.xml` loads from the packaged classpath inside the JAR, so editing files on disk does not hot-reload rules. If you need runtime rule updates, plug in an external DB or config-center rule source before calling `flowExecutor.reloadRule()`.
- Under `WHEN(...)` parallel branches, sibling components mutate the same context bean concurrently. A plain `ArrayList` like the sequential `RuleContext` demo is not thread-safe—use `CopyOnWriteArrayList` or `ConcurrentHashMap` in parallel chains.
- Every `@LiteflowComponent("nodeId")` must match the exact ID referenced in `.el.xml`; typos or duplicate IDs fail fast during chain parsing.
- Chains execute synchronously within the request lifecycle; use [Workflow](./workflow) instead whenever steps require human approval, rejection, or long waits.
:::

## Verify

Trigger the built-in sample chain as platform super admin:

```bash
curl -s -X POST http://localhost:8080/system/rule/tenant-init -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":["Init default role","Init default department","Init default admin"],"msg":"Operation succeeded","dataType":null}
```

The sample chain records step names without touching the database. Confirm `sys_role` row counts remain unchanged:

```sql
SELECT count(*) FROM sys_role WHERE is_deleted = 0;
```

## Next steps

<div class="ms-cards">

- [Workflow](./workflow) Use Warm-Flow when processes need human approvals, rejections, or AI pre-checks.
- [Features](./) Return to the features overview for other built-in modules.

</div>
