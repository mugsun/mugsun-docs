# 规则编排

规则编排基于 LiteFlow 引擎，将复杂业务拆分为独立组件，用 EL 表达式编排成顺序或并行规则链执行。

## 能做什么

- 每个处理步骤是一个独立 Spring 组件，组件间通过自定义上下文对象共享状态。
- 使用 LiteFlow EL 表达式组合流程，例如 `THEN(a, b, c)` 顺序执行或 `WHEN(a, b)` 并行执行。
- 后端自带示例链 `tenantInitChain`，顺序编排 `initRole`、`initDept` 和 `initAdmin` 三个步骤。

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

继承 `NodeComponent` 并标注 `@LiteflowComponent("组件名")`，在 `process()` 中读取并更新上下文。

### 定义规则链文件

在 `src/main/resources/flow/` 下新增 `.el.xml` 文件，用 EL 表达式声明链路：

```xml
<flow>
	<chain name="orderChain">
		THEN(checkStock, createOrder, notifyUser);
	</chain>
</flow>
```

### 在业务层触发执行

注入 `FlowExecutor` 调用 `execute2Resp("orderChain", 入参, 上下文类)`，并检查 `isSuccess()`。

</div>

## 注意事项

- 规则链随代码与资源文件一起构建发布，管理后台不提供在线修改 EL 表达式的入口。
- 示例接口 `POST /system/rule/tenant-init` 仅限平台超管调用，且要求权限码 `sys:rule:tenant-init`。
- 规则链执行失败时不会自动抛业务异常，调用方须检查 `LiteflowResponse.isSuccess()` 并处理错误信息。

## 验证

以平台超管身份触发内置示例链：

```bash
curl -s -X POST http://localhost:8080/system/rule/tenant-init -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":["初始化默认角色","初始化默认部门","初始化默认管理员"],"msg":"操作成功","dataType":null}
```

返回数组按执行顺序记录各节点轨迹；该示例链仅做步骤演示而不改动数据库，可用以下 SQL 核对角色数未变化：

```sql
SELECT count(*) FROM sys_role WHERE is_deleted = 0;
```

## 下一步

<div class="ms-cards">

- [工作流](./workflow) 需要人工审批、退回或 AI 预审的多级流程请使用工作流。
- [功能特性](./) 返回功能概览，查看其余内置业务模块。

</div>
