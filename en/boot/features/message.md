# Messages and announcements

Deliver direct in-app messages and scoped announcements in real time over a one-time ticket WebSocket channel with Redis multi-node fanout.

![My Messages page: one row per message showing type, read status, and sent time](/screenshots/features/message.png)

## What it does

- Send direct messages to chosen recipients with freeform content or reusable message templates.
- Update the header bell unread counter live and mark individual or all messages read under My Messages.
- Publish pinned or scoped announcements restricted to specific users or departments, complete with read receipts and view counts.
- Show each user only announcements within their visibility scope under My Notices.

## Enable it

Messages and announcements start with the backend automatically. WebSocket handshakes use a two-step one-time ticket so long-lived access tokens never appear in URLs:

<div class="ms-flow ms-flow--3">

1. Call `POST /auth/ws-ticket` with your `Authorization` header to mint a one-time ticket (300-second TTL).
2. Connect to `ws://localhost:8080/ws/message?ticket=<one-time-ticket>`.
3. `WsHandshakeInterceptor` consumes the ticket atomically, rechecks session and tenant state, and opens the socket.

</div>

In multi-instance deployments, keep the default Redis fanout mode so frames broadcast across nodes via `mugsun:ws:broadcast`:

```yaml
mugsun:
  websocket:
    sender-type: redis
```

Use `local` only for single-instance local debugging.

## Use it

The admin console handles ticket exchange, reconnection, and heartbeats automatically. Custom frontends can connect with the same flow:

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

From backend services, send an in-app message via `POST /system/message/send` or through `NotifySendApi` from [SMS and mail](./notify) with the `in_app` channel.

WebSocket frame types and heartbeat protocol:

| Frame type / text | Direction | Purpose |
| --- | --- | --- |
| `message.new` | Server → Client | Push a new in-app message and increment unread count |
| `notice.new` | Server → Client | Push a newly published announcement |
| `force.offline` | Server → Client | Notify the browser of session kickout and redirect to login |
| `ping` / `pong` | Bidirectional text | Client sends `ping`; server replies `pong` |

## Notes

- Sending messages or managing templates requires `sys:message:manage`; managing announcements requires `sys:notice:manage`.
- Legacy `?token=` WebSocket URLs are disabled; expired, reused, revoked-session, or disabled-tenant handshakes are rejected.
- Scoped announcements enforce visibility strictly; unauthorized users receive a not-found response even by ID.
- In read-only demo mode, all inbound WebSocket payloads except `ping` heartbeats are discarded.

::: details Production pitfalls: 300s ticket expiry, multi-node Pub/Sub, and proxy timeouts
- Handshake tickets expire after 300 seconds and are burned atomically on first use. Always mint a fresh ticket via `POST /auth/ws-ticket` on every reconnect attempt.
- Never configure proxy retries or caching on `/ws/message`; a second handshake with the same ticket is rejected immediately.
- Leaving `mugsun.websocket.sender-type: local` in a multi-instance cluster causes pushes to reach only clients connected to the sending node—always use `redis` in production so `mugsun:ws:broadcast` fans out everywhere.
- Reverse proxies such as Nginx must forward `Upgrade` and `Connection` headers and set `proxy_read_timeout` longer than your `ping` heartbeat interval.
:::

## Verify

Request a one-time WebSocket handshake ticket and confirm `ticket` and `expiresIn: 300`:

```bash
curl -s -X POST http://localhost:8080/auth/ws-ticket -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":{"ticket":"<one-time-ws-ticket>","expiresIn":300},"msg":"Operation succeeded","dataType":null}
```

Send a test in-app message to yourself:

```bash
curl -s -X POST http://localhost:8080/system/message/send \
  -H "Authorization: $TOKEN" -H 'Content-Type: application/json' \
  -d '{"title":"Test message","content":"In-app message check","recipientIds":["<your-user-id>"]}'
```

The header bell unread count increases by one and matches SQL:

```sql
SELECT count(*) FROM sys_message_user
WHERE user_id = <your-user-id> AND is_read = 0 AND is_deleted = 0;
```

## Next steps

<div class="ms-cards">

- [SMS and mail](./notify) Fan out notifications across in-app, mail, and SMS through one API.
- [Online sessions and login clients](./session) See how `force.offline` pairs with session kickout.
- [Admin console overview](/en/pc/) Explore console pages and local startup steps.

</div>
