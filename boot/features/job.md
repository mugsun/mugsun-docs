# 定时任务

在需要可视化编排 CRON、手动补跑与追踪集群执行实例时，用 PowerJob 管理定时任务。

## 能做什么

- 在「定时任务」维护任务与启停状态，支持 `CRON` 定时或手动触发（`API`）。
- 支持立即执行一次任务，并查看最近 20 条执行实例与运行状态。
- 在「任务服务」（`/system/job-server`）登记多套 PowerJob Server 并按环境切换。
- 后端自动扫描 Spring 容器中的 `BasicProcessor` Bean，由 `/system/job/processors` 返回。

核心模块内置三个处理器（埋点模块另附统计与维护处理器）：

| 处理器类 | 用途 |
| --- | --- |
| `DemoProcessor` | 联调示例任务，用于验证调度链路与任务参数传递 |
| `LogCleanProcessor` | 立即触发一次访问、错误与操作日志的过期清理 |
| `CacheEvictProcessor` | 按白名单分组触发业务 Redis 缓存清理 |

## 启用

PowerJob Server 不在默认 Docker 编排中，需单独部署并在生产配好环境变量：

```bash
POWERJOB_ENABLED=true
POWERJOB_SERVER=127.0.0.1:7700
POWERJOB_APP_NAME=mugsun
POWERJOB_OPENAPI_PASSWORD=<your-app-password>
```

| 环境变量 | 默认值 | 说明 |
| --- | --- | --- |
| `POWERJOB_ENABLED` | `false` | 设为 `true` 才启动 PowerJob Worker 连接调度服务 |
| `POWERJOB_SERVER` | 空 | PowerJob Server 地址，格式为 `主机:端口` |
| `POWERJOB_APP_NAME` | `mugsun` | 在 PowerJob Server 上登记的应用名称 |
| `POWERJOB_OPENAPI_PASSWORD` | `mugsun` | 应用对应的 OpenAPI 密码，用于后台代理管理任务 |

默认 Worker 配置位于 `application.yml`（本地可在 `application-local.yml` 开启）：

```yaml
powerjob:
  worker:
    enabled: false
    app-name: mugsun
    server-address: 127.0.0.1:7700
    protocol: http
    store-strategy: disk
    port: 27777
```

## 使用

<div class="ms-steps">

### 编写处理器 Bean

实现 `BasicProcessor` 并注册为 Spring Bean，重启后自动进入处理器下拉列表：

```java
@Component
@ConditionalOnNotDemo
public class ReportSyncProcessor implements BasicProcessor {

	@Override
	public ProcessResult process(TaskContext context) {
		context.getOmsLogger().info("开始执行，参数={}", context.getJobParams());
		return new ProcessResult(true, "执行成功");
	}
}
```

### 配置触发方式

在「系统管理 → 定时任务」新建任务，选处理器并填六位 `CRON` 或选手动触发。

### 启用并查看实例

保存后启用或点「执行」立即运行，在实例列表核对状态码（`3` 运行、`4` 失败、`5` 成功）。

</div>

单进程轻量任务无需可视化调度，用 Spring `@Scheduled` 即可，见[第一个定时任务](/boot/tutorial/first-job)。

## 注意事项

- 保存任务时强制校验处理器已注册且 CRON 合法，拒绝无效类或表达式。
- 任务服务口令经 SM4-GCM 密文落库；定时任务与任务服务页仅平台超管可见。
- 权限码归属 `sys:job:*`，含 `list`、`save` 与 `edit`，以及 `run` 和 `remove`。
- 处理器中若访问多租户业务表，须显式设定租户上下文或按租户循环处理。

::: details 生产踩坑：Worker 注册失败与跨容器网络不通
- Server 调度时会回连 Worker 的 `powerjob.worker.port`（默认 `27777`）。
- 跨容器或跨网段部署须放通 `27777` 端口，否则实例会停在派发超时。
- `app-name` 与口令须与 Server 一致，`JobServerRegistry` 同步超时为 3 秒。
- Worker 默认 `store-strategy: disk` 写本地库，只读容器须挂可写卷或改内存。
- 演示模式下带 `@ConditionalOnNotDemo` 的处理器不会注册，防误触清理。
:::

## 验证

先查询后端已扫描到的处理器列表，确认自定义 Bean 已注册：

```bash
curl -s http://localhost:8080/system/job/processors -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":[{"className":"com.mugsun.boot.job.DemoProcessor","simpleName":"DemoProcessor"}],"msg":"操作成功","dataType":null}
```

PowerJob Server 未启动时页面会友好提示而不报 500。启动并点一次「执行」后查库：

```sql
SELECT instance_id, job_id, status, actual_trigger_time
FROM instance_info
ORDER BY id DESC
LIMIT 5;
```

`status` 为 `5` 表示成功，`actual_trigger_time` 为毫秒时间戳。

若 Server 配置了 `oms.table-prefix`，查询时表名须加对应前缀。

## 下一步

<div class="ms-cards">

- [第一个定时任务](/boot/tutorial/first-job) 无需管理后台维护的轻量任务，写 `@Scheduled` 方法即可。
- [配置参考](/boot/configuration) 查看后端生产环境变量与调度池配置。

</div>
