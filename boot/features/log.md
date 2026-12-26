# 日志与审计

后端内置六种日志，登录、写操作与接口访问均自动记录。操作日志带 SM3 哈希链与 SM2 签名，任何删改都能精确定位。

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

- `OperationLogService` 逐条计算 SM3 链哈希并做 SM2 签名，全链验签可定位首条篡改记录。
- `AuditMask` 在落库前自动脱敏密码、密钥、令牌和手机号等字段，并支持转义 JSON 脱敏。
- 操作日志支持 Keyset 游标流式导出 CSV，单次最高导出 10 万行且防公式注入。
- 访问、错误与操作日志支持按保留天数自动清理，并自动维护链截断锚点。

## 启用

六种日志随后端自动生效。可在「系统管理 → 参数管理」调整以下参数，保存即生效。

| 参数键 | 默认值 | 作用 |
| --- | --- | --- |
| `monitor.access-log.sample-rate` | `100` | GET 请求记入访问日志的采样百分比（0 到 100） |
| `monitor.access-log.slow-ms` | `1000` | 耗时达到该毫秒数的请求标为慢接口 |
| `monitor.log.retention-days` | `30` | 访问日志与错误日志保留天数（1 到 3650） |
| `monitor.oper-log.retention-days` | `180` | 操作日志保留天数，默认按等保三级留存 180 天 |

采样仅作用于 GET 请求，慢接口不受采样限制。文件、埋点、WebSocket 与文档路径不记访问日志。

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

所有写请求默认由 `AutoAuditAspect` 自动留痕，标题记为「自动留痕」。加 `@OperationLog` 可自定义标题，且对 GET 同样生效：

```java
@OperationLog("导出行政区划")
@GetMapping("/export")
public void export(HttpServletResponse response) {
    // ...
}
```

不需要留痕的路径可加入 `mugsun.oper-log.exclude-paths`，见[配置参考](/boot/configuration)。

### SM3 + SM2 审计哈希链与验签

`OperationLogService` 写日志时先锁 `sys_oper_log_chain` 链头行，并用 `chain_prev` 唯一索引防分叉：

1. 读取全库上一条记录的 `record_hash` 作为本条 `prev_hash`（首条创世值为 `0`）。
2. 计算 `record_hash = SM3(规范字段 | prev_hash)`，覆盖操作人、请求信息与结果。
3. 使用独立审计签名密钥调用 `Sm2Util.signHex(record_hash)` 生成签名 `sign`。

打开「系统管理 → 操作日志」，点「完整性验签」即可全链核验。发现异常时返回首条被篡改记录 ID 与原因：

| 返回原因 | 判定依据 |
| --- | --- |
| 哈希链断裂（记录被删除或插入） | 当前 `prev_hash` 与上一条 `record_hash` 不一致 |
| 记录内容被篡改 | 重算的 SM3 哈希与库中 `record_hash` 不一致 |
| 签名无效（记录被伪造） | 哈希一致但 SM2 验签不通过 |

清理过期操作日志前，`LocalLogCleanPort` 会把截断锚点写入 `monitor.oper-log.chain-anchor`。

全链验签自动从该锚点续起，不会误报断链。

### 流式导出操作日志

调用 `GET /system/oper-log/export?maxRows=100000` 可按 ID 游标分批导出 UTF-8 CSV。

导出全程恒定内存占用，并对公式前缀字符（`= + - @`）加单引号防注入。

### 记录数据变更

在实体字段标注 `@AuditField` 后，调用 `AuditService.record` 保存变更前后快照与字段差异：

```java
@AuditField("昵称")
private String nickname;

@AuditField(value = "状态", dict = "user_status")
private Integer status;
```

```java
auditService.record("sys_user", user.getId().toString(), before, after, operator);
```

`before` 为 `null` 记为新增，`after` 为 `null` 记为删除，均非空记为修改。传入前请先清除密码等敏感字段。

### 处理错误日志与写通用日志

未捕获异常自动进入「错误日志」（状态为未处理），管理员可在行尾认领为「已处理」或「已忽略」并填写备注。

业务自定义事件可注入 `UsualLogService` 写入，级别支持 `info`/`debug`/`warn`/`error`，内容超 1000 字截断：

```java
usualLogService.record("warn", "order-sync", "同步订单失败：" + reason, null);
```

### 解锁被锁定账号

连续登录失败达阈值后，「登录日志」行尾会出现「解锁」按钮。点解锁会同时清除账号锁键与短信手机号锁键。

锁定阈值与时长由 `security.login.fail-max`（默认 5）和 `lock-minutes`（默认 10）控制。

## 注意事项

- 审计验签接口 `GET /system/oper-log/verify` 仅平台超管可调用，且需要 `sys:oper-log:verify` 权限。
- 变更记录页面仅平台超管可见；内置业务中编辑用户会自动写入变更记录。
- `AuditMask` 的脱敏键名包含 `code`，若业务字段同名，操作日志中会显示为 `***`。
- 未登录写请求的异步审计排队上限为 `mugsun.audit.anonymous-max-pending`（默认 64），满时转同步落库兜底。
- 登录日志、通用日志与变更记录不会自动清理。

::: details 审计签名密钥与多实例部署说明
未配置审计签名密钥时，后端会自动生成密钥存入 `<mugsun.home>/audit-sign-sm2.key`。

容器未挂持久卷或多实例各自生成时，重启或跨节点都会导致旧日志验签失败。生产部署请通过环境变量统一注入，详情见[密钥与加密](/boot/crypto-keys)。
:::

## 验证

对最近 100 条操作日志执行验签（省略 `limit` 则按 1000 条每批全链核验）：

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
