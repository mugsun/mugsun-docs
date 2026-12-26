# Rule chains

Rule chains run on LiteFlow, splitting complex business logic into reusable components orchestrated sequentially or in parallel through EL expressions.

## What it does

- Encapsulate each step as a Spring component sharing state through a typed context object.
- Compose execution graphs with LiteFlow EL syntax such as `THEN(a, b, c)` for sequential runs or `WHEN(a, b)` for parallel runs.
- Include the built-in `tenantInitChain` sample combining `initRole`, `initDept`, and `initAdmin`.

## Enable it

Rule chains start automatically with the backend. Rule paths are configured in `application.yml`:

```yaml
liteflow:
  rule-source: flow/*.el.xml
```

All `.el.xml` files under `classpath:flow/` are scanned automatically on startup.

## Use it

<div class="ms-steps">

### Write node components

Extend `NodeComponent`, annotate with `@LiteflowComponent("nodeId")`, and read or update your context bean inside `process()`.

### Declare a chain XML file

Add an `.el.xml` file under `src/main/resources/flow/` declaring the EL chain:

```xml
<flow>
	<chain name="orderChain">
		THEN(checkStock, createOrder, notifyUser);
	</chain>
</flow>
```

### Execute from a service

Inject `FlowExecutor`, call `execute2Resp("orderChain", param, ContextClass.class)`, and verify `isSuccess()`.

</div>

## Notes

- Rule chains are packaged and deployed with application code rather than edited online in the admin console.
- The demo endpoint `POST /system/rule/tenant-init` requires platform super admin and permission `sys:rule:tenant-init`.
- Chain failures do not throw automatically; always inspect `LiteflowResponse.isSuccess()` and handle errors explicitly.

## Verify

Trigger the built-in sample chain as platform super admin:

```bash
curl -s -X POST http://localhost:8080/system/rule/tenant-init -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":["Init default role","Init default department","Init default admin"],"msg":"Operation succeeded","dataType":null}
```

The sample chain records step names without writing to the database. Confirm `sys_role` row counts remain unchanged:

```sql
SELECT count(*) FROM sys_role WHERE is_deleted = 0;
```

## Next steps

<div class="ms-cards">

- [Workflow](./workflow) Use Warm-Flow when processes need human approvals, rejections, or AI pre-checks.
- [Features](./) Return to the features overview for other built-in modules.

</div>
