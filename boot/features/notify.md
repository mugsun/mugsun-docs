# 短信与邮件

通过一个 Java 接口将业务通知同步分发到站内信、邮件与短信，并自动留痕重试。

![通知模板页：每个模板一行，列出编码、主题、渠道和状态](/screenshots/features/notify.png)

## 能做什么

- 「短信配置」基于 sms4j 支持 6 家通道，同租户启用一套并支持试发。
- 「邮件模板」维护标题与 HTML 正文，内置 `login_2fa` 与 `forget_password`。
- 「通知渠道」集中控制 `in_app`、`mail`、`sms` 开关与 SMTP 参数。
- 「通知模板」用 `${key}` 占位编排正文与默认渠道，内置欢迎模板 `welcome`。
- 每次发送逐渠道逐接收人落 `sys_notify_record`，失败后集群锁退避重试。

支持的 6 家短信通道与特有必填项：

| 通道编码 | 厂商 | 除签名与模板外特有必填项 |
| --- | --- | --- |
| `alibaba` | 阿里云短信 | 无额外字段 |
| `tencent` | 腾讯云短信 | 无额外字段 |
| `huawei` | 华为云短信 | 通道地址（`endpoint`）、发送方号码（`sender`） |
| `qiniu` | 七牛云短信 | 模板变量名（`templateVar`） |
| `yunpian` | 云片短信 | 模板变量名（`templateVar`） |
| `ctyun` | 天翼云短信 | 模板变量名（`templateVar`） |

## 启用

在「短信配置」启用一套短信通道，在「通知渠道」配好 SMTP 并开启邮件渠道。

重试调度由系统参数控制，保存后立即生效：

| 参数键 | 默认值 | 作用 |
| --- | --- | --- |
| `notify.retry.scan-interval-ms` | `60000` | 重试任务扫描间隔（毫秒） |
| `notify.retry.max-times` | `3` | 单条失败流水的最大重试次数，超限标记 `DEAD` |
| `notify.retry.backoff-ms` | `300000` | 线性退避基数（默认 5 分钟） |

## 使用

业务代码注入 `NotifySendApi` 触发分发（事务提交后异步扇出）：

```java
// 按模板默认渠道发送
notifySendApi.send("welcome",
	List.of(NotifyReceiver.of(userId, "张三", "zhangsan@example.com", "13800000000")),
	Map.of("name", "张三"));

// 显式覆盖指定渠道
notifySendApi.send("welcome", receivers, Map.of("name", "张三"), "in_app", "mail");
```

`NotifyService` 在调用线程先完成模板渲染与缺参校验，再落 `INIT` 流水异步投递。

流水状态说明：

| 状态 | 含义 |
| --- | --- |
| `INIT` | 已落库待投递 |
| `SUCCESS` | 发送成功（终态） |
| `FAILURE` | 发送失败，等待后台退避重试 |
| `IGNORE` | 渠道未启用或接收人缺少联系方式（终态） |
| `DEAD` | 重试达到上限不再投递（终态） |

## 注意事项

- 模板声明的必填参数缺失任意一项时，调用线程会直接报错拒绝。
- 内置 `welcome` 模板不可删除或停用；`login_2fa` 与 `forget_password` 受保护。
- 短信密钥与邮件口令经 SM4-GCM 加密存库，编辑时留空表示保留原值。
- 邮件端口 465 默认隐式 SSL，587 默认 STARTTLS，连接读写超时上限 3 秒。
- 短信、邮件与通知配置页面均仅平台超管可访问。

::: details 生产踩坑：缺参拦截、状态排查与 SMTP 端口模式
- `NotifyService.send` 先同步校验必填占位符，缺参立即抛错；不要依赖异步日志才发现漏传参数。
- 流水出现 `IGNORE` 代表渠道开关未启或接收人缺邮箱/手机号，不会进入重试队列；只有 `FAILURE` 会按退避策略重发。
- SMTP 465 走隐式 SSL、587 走 STARTTLS；若企业邮局端口与加密模式非常规组合，请在通道配置显式指定。
- 只读演示模式下 `NotifyService` 会记录日志并跳过实际外发，不会发出真实短信或邮件。
:::

## 验证

打开「系统管理 → 通知模板」确认 `welcome` 存在，触发一次发送后查流水表：

```sql
SELECT template_code, channel, receiver_contact, status, error_msg, retry_count
FROM sys_notify_record
ORDER BY create_time DESC
LIMIT 10;
```

每个渠道与接收人组合各占一行，失败记录会在 `error_msg` 写明原因。

## 下一步

<div class="ms-cards">

- [站内信与公告](./message) 查看 `in_app` 渠道消息如何经 WebSocket 推送到浏览器。
- [密钥与加密](/boot/crypto-keys) 了解短信密钥与邮件口令的 SM4-GCM 加密机制。

</div>
