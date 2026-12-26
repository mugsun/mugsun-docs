# 站内信与公告

向指定用户发送站内信或定向发布公告，并经一次性票据鉴权 WebSocket 实时送达。

![我的消息页：每条消息一行，列出类型、状态和发送时间](/screenshots/features/message.png)

## 能做什么

- 在「发送站内信」选定收件人并填写正文，或套用「消息模板」发送。
- 收件人在「我的消息」阅读与筛选，顶栏铃铛实时刷新未读数，支持批量已读。
- 在「通知公告」发布并置顶公告，可限定可见用户或部门，并统计阅读记录。
- 普通用户在「我的通知」仅能看到自己可见范围内的公告。

## 启用

站内信与公告随后端默认启用。建连分两步完成，访问令牌不进入 URL 查询串：

<div class="ms-flow ms-flow--3">

1. 登录态调 `POST /auth/ws-ticket` 换取一次性握手票据（有效期 300 秒）。
2. 客户端连接 `ws://localhost:8080/ws/message?ticket=<一次性票据>`。
3. `WsHandshakeInterceptor` 原子消费票据并复核会话与租户，通过后建连。

</div>

多实例部署时保持默认的集群扇出配置，消息经 `mugsun:ws:broadcast` 广播：

```yaml
mugsun:
  websocket:
    sender-type: redis
```

`local` 仅用于单机本地调试。

## 使用

管理后台已内置换票、断线重连与心跳保活，自研前端可按以下模式建连：

```ts
const { data } = await fetch('/auth/ws-ticket', {
  method: 'POST',
  headers: { Authorization: token }
}).then(r => r.json())

const ws = new WebSocket(`ws://localhost:8080/ws/message?ticket=${data.ticket}`)
ws.onmessage = (e) => {
  if (e.data === 'pong') return
  const frame = JSON.parse(e.data)
  console.log(frame.type, frame.data)
}
setInterval(() => ws.readyState === 1 && ws.send('ping'), 30000)
```

后端发站内信可调 `POST /system/message/send`，或调[短信与邮件](./notify)的 `NotifySendApi`。

服务端推送帧类型与心跳协议：

| 帧类型 / 文本 | 方向 | 作用 |
| --- | --- | --- |
| `message.new` | 服务端 → 客户端 | 推送新站内信并刷新未读数 |
| `notice.new` | 服务端 → 客户端 | 推送新通知公告 |
| `force.offline` | 服务端 → 客户端 | 会话被踢线或停用，前端弹窗并跳转登录页 |
| `ping` / `pong` | 双向文本心跳 | 客户端发送 `ping`，服务端回复 `pong` |

## 注意事项

- 发送站内信与管理模板需 `sys:message:manage`，管理公告需 `sys:notice:manage`。
- 旧版 `?token=` 直连已下线；票据过期、重用或会话失效均会在握手阶段拒绝。
- 定向公告严格校验可见范围，无权用户即使知道编号也按不存在处理。
- 只读演示模式下，除 `ping` 心跳外的 WebSocket 入站消息一律丢弃。

::: details 生产踩坑：300 秒一次性票据、多实例扇出与反代超时
- 票据仅 300 秒有效且握手时一次性消费；重连前必须重新调 `POST /auth/ws-ticket`。
- 切勿对 WebSocket 握手开启自动重试或缓存，否则第一次消费后重试必定握手失败。
- 多实例若误设为 `sender-type: local`，只有发信节点能收到推送，其余节点静默漏推。
- Nginx 等反代须转发 `Upgrade` 与 `Connection` 头，且 `proxy_read_timeout` 须大于心跳间隔。
:::

## 验证

先换取一次握手票据，核对返回 `ticket` 与 `expiresIn: 300`：

```bash
curl -s -X POST http://localhost:8080/auth/ws-ticket -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":{"ticket":"<one-time-ws-ticket>","expiresIn":300},"msg":"操作成功","dataType":null}
```

再给自己发送一条测试站内信：

```bash
curl -s -X POST http://localhost:8080/system/message/send \
  -H "Authorization: $TOKEN" -H 'Content-Type: application/json' \
  -d '{"title":"测试消息","content":"站内信测试","recipientIds":["<your-user-id>"]}'
```

接口返回已发送人数，顶栏未读数同步加一。在数据库核对未读条数：

```sql
SELECT count(*) FROM sys_message_user
WHERE user_id = <your-user-id> AND is_read = 0 AND is_deleted = 0;
```

## 下一步

<div class="ms-cards">

- [短信与邮件](./notify) 使用统一接口将通知同时分发到站内信、邮件和短信。
- [在线会话与登录客户端](./session) 了解 `force.offline` 推送与踢线回收机制。
- [管理后台概述](/pc/) 查看管理后台页面结构与本地启动方式。

</div>
