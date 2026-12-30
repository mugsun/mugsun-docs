# 日志与审计

自动留痕登录、操作与接口访问，并用 SM3 哈希链与 SM2 签名定位篡改记录。

![操作日志页：点「完整性验签」后弹出结果，提示审计链完整和验签条数](/screenshots/features/log-oper-verify.png)

## 能做什么

| 日志类型 | 记录内容 | 数据表 |
| --- | --- | --- |
| 登录日志 | 每次登录的结果、IP、归属地与登录方式 | `sys_login_log` |
| 操作日志 | 写请求的参数、操作人、耗时与防篡改哈希链 | `sys_oper_log` |
| 访问日志 | 接口状态码、耗时与 `X-Trace-Id` 链路号 | `sys_api_log` |
| 错误日志 | 未处理异常的堆栈、位置与认领处理状态 | `sys_error_log` |
| 通用日志 | 业务代码经 `UsualLogService` 写入的事件 | `sys_usual_log` |
| 变更记录 | 数据修改前后的快照与 `@AuditField` 差异 | `sys_data_audit` |

- `OperationLogService` 逐条计算 SM3 链哈希并做 SM2 签名，全链验签定位篡改。
- `AuditMask` 在落库前自动脱敏口令、密钥与令牌，并支持转义 JSON 脱敏。
- 操作日志支持 Keyset 游标流式导出 CSV，单次最高 10 万行且防公式注入。
- 访问、错误与操作日志按保留天数自动清理，并自动维护链截断锚点。

## 启用

六种日志随后端自动生效。可在「参数管理」动态调整以下参数，保存即生效：

| 参数键 | 默认值 | 作用 |
| --- | --- | --- |
| `monitor.access-log.sample-rate` | `100` | GET 请求记入访问日志的采样百分比（0 到 100） |
| `monitor.access-log.slow-ms` | `1000` | 耗时达到该毫秒数的请求标为慢接口 |
| `monitor.log.retention-days` | `30` | 访问日志与错误日志保留天数（1 到 3650） |
| `monitor.oper-log.retention-days` | `180` | 操作日志保留天数，默认按等保三级留存 180 天 |

采样仅作用于 GET，慢接口不受采样限制。文件、埋点、WebSocket 与文档路径不记访问日志。

日志格式与链路导出另有以下配置项：

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `mugsun.log.format` | `plain` | 设为 `json` 输出结构化 ECS JSON 日志 |
| `mugsun.trace.otlp.enabled` | `false` | 开启后将链路 Span 经 OTLP HTTP 导出 |
| `mugsun.ip2region.enabled` | `false` | 开启并配置 `xdb-path` 后填充登录日志归属地 |
| `mugsun.crypto.gm-enabled` | `true` | 为 `false` 时通用摘要门面 `GmDigestUtil` 回退 SHA-256 |

## 使用

六个日志页面都在「系统管理」菜单下。

### 操作日志与 `@OperationLog`

所有写请求由 `AutoAuditAspect` 自动留痕。加 `@OperationLog` 可自定义标题或记录 GET：

```java
@OperationLog("导出行政区划")
@GetMapping("/export")
public void export(HttpServletResponse response) {
    // ...
}
```

不需要留痕的路径可加入 `mugsun.oper-log.exclude-paths`，见[配置参考](/boot/configuration)。

### SM3 + SM2 按租户分链审计与验签

六方言 `V19` 新增 `sys_oper_log_tenant_chain` 表按租户分链，消除全局单行锁竞争：

1. 每租户独立持链头行锁、`last_log_id`、`last_hash` 与锚点（匿名入 `__ANON__`）。
2. 计算 `record_hash = SM3(规范字段 | prev_hash)`，各租户从创世 `0` 起链，并发写入零阻塞。
3. 使用独立审计签名密钥调 `Sm2Util.signHex(record_hash)` 生成签名 `sign`。

打开「操作日志」点「完整性验签」（支持全库或按单租户验签），发现异常时返回首条 `tamperedId` 与原因：

```json
{"code":200,"success":true,"data":{"valid":false,"tamperedId":189460988842000105,"reason":"记录内容被篡改","verifiedBefore":42},"msg":"操作成功","dataType":null}
```

| 返回原因 | 判定依据 |
| --- | --- |
| 哈希链断裂（记录被删除或插入） | 当前 `prev_hash` 与上一条 `record_hash` 不一致 |
| 记录内容被篡改 | 重算的 SM3 哈希与库中 `record_hash` 不一致 |
| 签名无效（记录被伪造） | 哈希一致但 SM2 验签不通过 |

清理过期操作日志前，`LocalLogCleanPort` 按 2,000 行短事务分批删除并持久化各租户截断锚点。

全链与单租户验签自动从锚点续起，不会误报断链。

### PostgreSQL 原生日志按月分区

面向千万级大表，PostgreSQL 可执行幂等脚本将 5 张高频日志表切为按月声明式 RANGE 分区：

```bash
psql -U mugsun -d mugsun -v ON_ERROR_STOP=1 -f scripts/pg-enable-log-partitions.sql
```

- 覆盖 5 张日志表（`api`/`error`/`oper`/`login`/`usual`），原表归档为 `*_legacy_backup`。
- `LogPartitionManager` 与维护任务自动探测父表并预建未来 3 个月及 `default` 分区。
- 过期日志走毫秒级 `DROP PARTITION`，删 `sys_oper_log` 旧分区前保全各租户锚点。

### 流式导出操作日志

调用 `GET /system/oper-log/export?maxRows=100000` 可按 ID 游标分批导出 CSV：

```bash
curl -s "http://localhost:8080/system/oper-log/export?maxRows=10000" \
  -H "Authorization: $TOKEN" -o oper-log.csv
```

导出全程恒定内存占用，并对 `= + - @` 开头单元格加单引号防公式注入。

### 记录数据变更

在实体字段标注 `@AuditField`，再调用 `AuditService.record` 保存变更快照与差异：

```java
@AuditField("昵称")
private String nickname;

@AuditField(value = "状态", dict = "user_status")
private Integer status;
```

```java
auditService.record("sys_user", user.getId().toString(), before, after, operator);
```

`before` 为空记新增，`after` 为空记删除，均非空记修改，调用前先清敏感字段。

### 处理错误日志与写通用日志

未捕获异常自动进入「错误日志」，管理员可在行尾认领为「已处理」或「已忽略」。

业务自定义事件注入 `UsualLogService` 写入，级别支持 `info`/`debug`/`warn`/`error`：

```java
usualLogService.record("warn", "order-sync", "同步订单失败：" + reason, null);
```

内容超过 1000 字自动截断。

### 解锁被锁定账号

连续登录失败达阈值后，「登录日志」行尾会出现「解锁」，同时清除账号锁与短信锁。

阈值与时长由 `security.login.fail-max`（默认 5）和 `lock-minutes`（默认 10）控制。

## 注意事项

- 审计验签接口 `GET /system/oper-log/verify` 仅平台超管可调用，需 `sys:oper-log:verify`。
- 变更记录页仅平台超管可见；内置业务中编辑用户会自动写入变更记录。
- `AuditMask` 的脱敏词含 `code`，同名业务字段在操作日志中会显示为 `***`。
- 未登录写请求的异步审计队列上限为 `mugsun.audit.anonymous-max-pending`（默认 64）。
- 登录日志、通用日志与变更记录不会自动清理。

::: details 生产踩坑：tamperedId 排查、截断锚点与多实例 SM2 密钥
- 切勿手删 `sys_oper_log` 历史行，否则会绕过截断锚点导致验签报断链。
- `LocalLogCleanPort` 清理前会写 `monitor.oper-log.chain-anchor` 续接链条。
- 若 SM3 哈希一致但 SM2 验签失败，通常是多实例未共享同一对审计密钥。
- 未配环境变量时密钥落于 `<mugsun.home>/audit-sign-sm2.key`，重启易变。
- 生产须经环境变量统一注入 SM2 审计密钥对，配置见[密钥与加密](/boot/crypto-keys)。
- `AuditMask` 会脱敏名为 `code` 的字段，排错可按 `X-Trace-Id` 联查访问日志。
:::

## 验证

对最近 100 条操作日志执行验签（省略 `limit` 按 1000 条每批全链核验）：

```bash
curl -s "http://localhost:8080/system/oper-log/verify?limit=100" -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":{"valid":true,"verified":100,"message":"审计链完整，共验签 100 条记录"},"msg":"操作成功","dataType":null}
```

核对相邻记录的链式衔接：

```sql
SELECT id, title, request_uri, prev_hash, record_hash
FROM sys_oper_log
ORDER BY id DESC
LIMIT 3;
```

## 下一步

<div class="ms-cards">

- [配置参考](/boot/configuration) 审计排队上限、操作日志排除路径与链路导出开关。
- [密钥与加密](/boot/crypto-keys) 审计签名 SM2 密钥对的生成、注入与轮换规则。
- [定时任务](./job) 通过 `LogCleanProcessor` 手动触发一次过期日志清理。
- [报错速查](/guide/errors) 按报错信息定位原因与处理方式。

</div>
