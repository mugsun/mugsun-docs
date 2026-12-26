# 定时任务

定时任务基于 PowerJob 实现。管理后台经 `JobController` 维护任务，由 PowerJob Server 调度并在后端执行器运行。

## 能做什么

- 在「定时任务」页维护任务与启停状态，支持 CRON 定时或手动触发（`API`）。
- 支持立即执行一次任务并查看最近 20 条执行实例与运行状态。
- 在「任务服务」页（`/system/job-server`）登记多套 PowerJob Server 地址并按环境切换。
- 后端自动扫描 Spring 容器中的 `BasicProcessor` Bean，通过 `/system/job/processors` 下拉选取。

后端核心模块内置三个处理器（埋点模块另附统计与维护处理器）：

| 处理器类 | 用途 |
| --- | --- |
| `DemoProcessor` | 联调示例任务，用于验证调度链路与任务参数传递 |
| `LogCleanProcessor` | 立即触发一次访问、错误与操作日志的过期清理 |
| `CacheEvictProcessor` | 按白名单分组触发业务 Redis 缓存清理 |

## 启用

PowerJob Server 不包含在默认 Docker 编排中，需自行部署。部署完成后在生产环境配置以下环境变量：

```bash
POWERJOB_ENABLED=true
POWERJOB_SERVER=127.0.0.1:7700
POWERJOB_APP_NAME=mugsun
POWERJOB_OPENAPI_PASSWORD=<你的应用密码>
```

| 环境变量 | 默认值 | 说明 |
| --- | --- | --- |
| `POWERJOB_ENABLED` | `false` | 设为 `true` 才启动 PowerJob Worker 连接调度服务 |
| `POWERJOB_SERVER` | 空 | PowerJob Server 地址，格式为 `主机:端口` |
| `POWERJOB_APP_NAME` | `mugsun` | 在 PowerJob Server 上登记的应用名称 |
| `POWERJOB_OPENAPI_PASSWORD` | `mugsun` | 应用对应的 OpenAPI 密码，用于后台代理管理任务 |

本地开发时可在 `application-local.yml` 中将 `powerjob.worker.enabled` 设为 `true`。

## 使用

<div class="ms-steps">

### 编写处理器 Bean

实现 PowerJob 的 `BasicProcessor` 接口并注册为 Spring Bean，重启后端即可自动进入处理器下拉列表。

### 配置触发方式

在「系统管理 → 定时任务」新建任务，选中处理器并填写 `CRON` 表达式（六位「秒 分 时 日 月 周」）或选手动触发。

### 启用并查看实例

保存后启用或点「执行」立即运行，在实例列表中核对状态码（`3` 运行中、`4` 失败、`5` 成功）。

</div>

单进程简单任务无需可视化调度，直接使用 Spring `@Scheduled` 即可，见[第一个定时任务](/boot/tutorial/first-job)。

## 注意事项

- 保存任务时后端强制校验处理器是否已注册且 CRON 格式合法，拒绝指向不存在类的无效配置。
- 任务服务口令以 SM4-GCM 密文存储；定时任务与任务服务管理页均仅平台超管可访问。
- 任务管理权限码统一归属 `sys:job:*`（包含 `list`/`save`/`edit`/`run`/`remove`）。

## 验证

PowerJob Server 未启动时，页面会给出友好连接提示而不报 500。启动服务并点击一次「执行」后，在 PowerJob 库中可查到对应实例：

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
