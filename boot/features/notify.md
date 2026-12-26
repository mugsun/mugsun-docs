# 短信与邮件

短信平台与邮件模板在管理后台独立维护，业务代码只需调用统一通知接口，即可一次分发至站内信、邮件与短信多渠道并自动重试。

![通知模板页：每个模板一行，列出编码、主题、渠道和状态](/screenshots/features/notify.png)

## 能做什么

- 「短信配置」基于 sms4j 支持 6 家通道，同租户同时启用一套并支持指定手机号试发。
- 「邮件模板」维护标题与 HTML 正文，内置 `login_2fa` 与 `forget_password` 模板，支持测试发送。
- 「通知渠道」集中控制站内信（`in_app`）、邮件（`mail`）和短信（`sms`）开关及 SMTP 参数。
- 「通知模板」用 `${key}` 占位编排内容与默认渠道，内置欢迎模板 `welcome`。
- 每次发送按渠道和接收人落库流水 `sys_notify_record`，失败记录由集群锁调度退避重试。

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

在「系统管理 → 短信配置」保存并启用一套短信通道，在「系统管理 → 通知渠道」填写 SMTP 服务器并启用邮件渠道。

重试调度由系统参数控制，修改后即时生效：

| 参数键 | 默认值 | 作用 |
| --- | --- | --- |
| `notify.retry.scan-interval-ms` | `60000` | 重试任务扫描间隔（毫秒） |
| `notify.retry.max-times` | `3` | 单条失败流水的最大重试次数，超限标记 `DEAD` |
| `notify.retry.backoff-ms` | `300000` | 线性退避基数（默认 5 分钟） |

## 使用

业务代码注入 `NotifySendApi` 触发通知：

```java
notifySendApi.send("welcome",
	List.of(NotifyReceiver.of(userId, "张三", "zhangsan@example.com", "13800000000")),
	Map.of("name", "张三"));
```

未显式传渠道时按模板默认渠道发送，也可在末位参数覆盖指定渠道（如 `"in_app", "mail"`）。

流水状态说明：

| 状态 | 含义 |
| --- | --- |
| `INIT` | 已落库待投递 |
| `SUCCESS` | 发送成功（终态） |
| `FAILURE` | 发送失败，等待后台退避重试 |
| `IGNORE` | 渠道未启用或接收人缺少联系方式（终态） |
| `DEAD` | 重试达到上限不再投递（终态） |

## 注意事项

- 模板声明的必填参数缺失任意一项时，发送调用会直接报错拒绝。
- 内置欢迎模板 `welcome` 不能删除或停用；内置邮件模板 `login_2fa` 与 `forget_password` 受保护。
- 短信密钥与邮件口令以 SM4-GCM 密文落库且不回显列表，编辑时留空表示保留原值。
- 邮件端口 465 默认走隐式 SSL、587 走 STARTTLS，也可在通道配置中显式覆盖，超时上限 3 秒。
- 短信、邮件与通知配置页面均仅平台超管可访问。

## 验证

打开「系统管理 → 通知模板」确认内置 `welcome` 模板存在。触发一次通知后查询流水表：

```sql
SELECT template_code, channel, receiver_contact, status, error_msg, retry_count
FROM sys_notify_record
ORDER BY create_time DESC
LIMIT 10;
```

每个渠道与接收人组合各占一行，失败记录会在 `error_msg` 中说明原因。

## 下一步

<div class="ms-cards">

- [站内信与公告](./message) 查看 `in_app` 渠道消息如何经 WebSocket 推送到浏览器。
- [密钥与加密](/boot/crypto-keys) 了解短信密钥与邮件口令的 SM4-GCM 加密机制。

</div>
