# Messages and announcements

In-app messages target specific recipients, while announcements broadcast to all users or scoped departments and accounts. Both push in real time over a ticket-authenticated WebSocket channel.

![My Messages page: one row per message showing type, read status, and sent time](/screenshots/features/message.png)

## What it does

- Send direct messages to chosen recipients with custom content or reusable message templates.
- Track live unread counts on the header bell icon and mark single or all messages as read under My Messages.
- Publish pinned or scoped announcements restricted to specific users or departments, with read receipts and read counts.
- Show each user only the announcements within their visibility scope under My Notices.

## Enable it

Messages and announcements start with the backend automatically. WebSocket handshakes use a two-step one-time ticket so long-lived access tokens never appear in URLs:

<div class="ms-flow ms-flow--3">

1. Call `POST /auth/ws-ticket` with your `Authorization` header to obtain a one-time ticket (300-second TTL).
2. Connect to `ws://localhost:8080/ws/message?ticket=<one-time-ticket>`.
3. `WsHandshakeInterceptor` atomically consumes the ticket, rechecks session and tenant status, and opens the socket.

</div>

In multi-instance deployments, keep the default Redis fanout mode so messages broadcast across nodes via `mugsun:ws:broadcast`:

```yaml
mugsun:
  websocket:
    sender-type: redis
```

Use `local` only for single-instance local debugging.

## Use it

The admin console handles ticket exchange, reconnection, and heartbeats automatically.

From backend code, send an in-app message via `POST /system/message/send` or use `NotifySendApi` from [SMS and mail](./notify) with the `in_app` channel.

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
- In read-only demo mode, all inbound WebSocket payloads except `ping` heartbeats are ignored.

## Verify

Request a one-time WebSocket handshake ticket:

```bash
curl -s -X POST http://localhost:8080/auth/ws-ticket -H "Authorization: $TOKEN"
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
