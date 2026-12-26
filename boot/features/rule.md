# 规则编排

把多步骤同步业务逻辑拆成可复用 Spring 组件，用 LiteFlow EL 表达式顺序或并行编排。

## 能做什么

- 每个业务步骤写成独立 Spring 组件，组件间经自定义上下文对象传递状态。
- 用 EL 表达式声明编排图，如 `THEN(a, b, c)` 顺序执行或 `WHEN(a, b)` 并行执行。
- 后端自带示例链 `tenantInitChain`，顺序串起 `initRole`、`initDept` 与 `initAdmin`。

## 启用

规则编排随后端默认启用，规则文件路径配置在 `application.yml`：

```yaml
liteflow:
  rule-source: flow/*.el.xml
```

启动时自动扫描 `classpath:flow/*.el.xml` 下的全部规则链定义。

## 使用

<div class="ms-steps">

### 编写规则组件

继承 `NodeComponent` 并标注 `@LiteflowComponent`，在 `process()` 读写上下文：

```java
@LiteflowComponent("checkStock")
public class CheckStockCmp extends NodeComponent {

	@Override
	public void process() {
		OrderContext ctx = getContextBean(OrderContext.class);
		ctx.addStep("校验库存通过");
	}
}
```

### 定义规则链文件

在 `src/main/resources/flow/` 下新增 `.el.xml` 文件，用 EL 表达式声明链路：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<flow>
	<chain name="orderChain">
		THEN(checkStock, WHEN(lockInventory, notifyWarehouse), createOrder);
	</chain>
</flow>
```

### 在业务层触发并校验结果

注入 `FlowExecutor` 调用 `execute2Resp`，必须检查 `isSuccess()` 再取上下文：

```java
LiteflowResponse resp = flowExecutor.execute2Resp("orderChain", null, OrderContext.class);
if (!resp.isSuccess()) {
	throw new ServiceException("规则链执行失败：" + resp.getMessage());
}
List<String> steps = resp.getContextBean(OrderContext.class).getSteps();
```

</div>

## 注意事项

- 规则链随代码与资源文件一起构建发布，管理后台不提供在线改 EL 入口。
- 示例接口 `POST /system/rule/tenant-init` 仅限平台超管，且要求 `sys:rule:tenant-init`。
- 节点抛异常时 `execute2Resp` 不会直接外抛，必须判断 `isSuccess()` 显式处理。

::: details 生产踩坑：规则热加载、并行上下文线程安全与组件命名
- 默认 `rule-source: flow/*.el.xml` 从 JAR 包读取，改磁盘文件不会热加载。
- 如需动态更新规则，请接入外部规则源后再调 `flowExecutor.reloadRule()`。
- `WHEN` 并行分支共用上下文，`ArrayList` 仅限串行，并行请换线程安全集合。
- `@LiteflowComponent` 名称须与 `.el.xml` 节点名一致，否则启动即报错。
- 规则链在请求线程同步运行；需人工审批与回退的流程请用[工作流](./workflow)。
:::

## 验证

以平台超管身份触发内置示例链：

```bash
curl -s -X POST http://localhost:8080/system/rule/tenant-init -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":["初始化默认角色","初始化默认部门","初始化默认管理员"],"msg":"操作成功","dataType":null}
```

返回数组按执行顺序记录轨迹；示例链不写库，可用 SQL 核对角色数未变化：

```sql
SELECT count(*) FROM sys_role WHERE is_deleted = 0;
```

## 下一步

<div class="ms-cards">

- [工作流](./workflow) 需要人工审批、退回或 AI 预审的多级流程请使用工作流。
- [功能特性](./) 返回功能概览，查看其余内置业务模块。

</div>
