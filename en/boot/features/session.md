# Online sessions and login clients

Control login authentication, per-client concurrency, RFC 6238 TOTP MFA, and instant per-terminal kickout from one cohesive pipeline.

<AuthFlowDiagram />

## What it does

- Inspect every active terminal under Online Sessions and kick individual devices; raw tokens are never returned, only masked values.
- Revoke paired refresh tokens and close WebSocket push channels automatically via `AuthTokenListener` on logout, kickout, or replacement.
- Enforce per-client concurrency caps and token lifetimes under Login Clients, with built-in `web` and `app` policies.
- Protect user accounts with personal RFC 6238 TOTP MFA backed by SM4-GCM encrypted secrets and Argon2id-hashed recovery codes.
- Bound Argon2id password verification with a fair semaphore so login bursts never exhaust virtual-thread memory.
- Track failed sign-in attempts per tenant and account via `LoginLockService`, supporting automatic lockouts and manual admin locks.

![Online Sessions page: four active terminals showing account, device, login IP, and Force Logout](/screenshots/features/session-online.png)

## Enable it

Sessions and login locks default to Redis storage so online state survives restarts. Default settings live in `application.yml`:

```yaml
sa-token:
  token-name: Authorization
  timeout: 7200
  activity-timeout: 1800
  auto-renew: true
  is-read-cookie: false
  is-read-body: false
  is-concurrent: true
  is-share: false
  max-login-count: 12
mugsun:
  auth:
    totp:
      issuer: ${MUGSUN_TOTP_ISSUER:Mugsun}
```

| Setting | Default | Purpose |
| --- | --- | --- |
| `sa-token.timeout` | `7200` | Default access token TTL (2 hours); renewed via `/auth/refresh` rotation |
| `sa-token.activity-timeout` | `1800` | Idle timeout (30 minutes), refreshed on every authenticated call |
| `sa-token.max-login-count` | `12` | Max concurrent terminals per account across all clients |
| `mugsun.auth.totp.issuer` | `Mugsun` | Issuer label displayed inside authenticator apps |

## Use it

### End-to-end authentication pipeline

Every password sign-in and real-time push connection walks through five verified stages:

<div class="ms-flow">

1. Solve the [behavioral captcha](/en/boot/captcha) to earn a one-time `captchaToken` before submitting credentials.
2. Verify the password inside `KdfBoundedPasswordEncoder` using concurrency-bounded Argon2id.
3. Enforce RFC 6238 TOTP or one-time recovery codes via `TwoFactorService` whenever MFA is active.
4. Mint a short-lived Sa-Token (`7200s`) paired with a 30-day rotating refresh token in Redis.
5. Exchange the active session at `POST /auth/ws-ticket` for a 300-second one-time WebSocket ticket.

</div>

### Dual-token rotation and terminal kickout

Signing in issues a short-lived access token (clamped to 60–7200 s) and a 30-day refresh token managed in Redis by `AuthTokenSessionService`.

Rotate a refresh token before expiry to obtain a fresh pair:

```bash
curl -s -X POST http://localhost:8080/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"<your-refresh-token>"}'
```

```json
{"code":200,"success":true,"data":{"token":"<new-access-token>","refreshToken":"<new-refresh-token>","expiresIn":7200},"msg":"Operation succeeded","dataType":null}
```

- Consuming a refresh token immediately deletes the primary Redis entry and writes a 600-second rotated tombstone.
- Reusing the rotated token within the 60-second grace window is treated as a concurrent retry and returns the exact rotated pair if the new access token is still live.
- Reusing a rotated token past the 60-second grace window (or after the new access token is revoked) flags token theft and revokes the entire session family.
- Clicking **Force Logout** under System Settings → Online Sessions resolves the real token server-side from `tokenMask` and kicks only that terminal.
- `AuthTokenListener` reacts to logout, kickout, and replacement events by revoking the paired refresh token and disconnecting active WebSocket sessions.
- If direct database edits leave orphaned Redis sessions behind, run **Clean Stale Sessions** (`POST /system/online/cleanup-stale`).

### Login client policies

Open System Settings → Login Clients to configure concurrency limits and token expiry per client ID.

![Login Clients page: Mini Program, Mobile Workbench, and Admin Console with max online, expiry, and status](/screenshots/features/session-client.png)

| Field | Rule |
| --- | --- |
| Client ID | Starts with a lowercase letter, up to 64 chars, immutable after creation |
| Max online | Concurrent terminal limit per account; `0` means unlimited, max `9999` |
| Token timeout | Form accepts 60 s to 365 days; issued access tokens are clamped to 60–7200 s |

The `clientId` in the login payload selects the active policy (defaults to `web`; mobile workbench uses `app`). Built-in `web` and `app` cannot be disabled or deleted.

### RFC 6238 TOTP multi-factor authentication

`TotpService` implements 6-digit HMAC-SHA1 TOTP with 30-second steps and ±1 step clock-drift tolerance, compatible with standard authenticator apps.

| Endpoint | Purpose |
| --- | --- |
| `GET /auth/2fa/totp/status` | Check TOTP activation status and remaining recovery code count |
| `POST /auth/2fa/totp/setup` | Generate a 160-bit Base32 secret and `otpauth://totp/...` provisioning URI |
| `POST /auth/2fa/totp/confirm` | Verify the first code, activate TOTP, and return 10 one-time recovery codes |
| `POST /auth/2fa/totp/disable` | Disable and delete TOTP binding after verifying a TOTP or recovery code |

- Bindings live in `sys_user_mfa` (`SysUserMfa`), with `secret` encrypted via `Sm4GcmTypeHandler`.
- Ten one-time recovery codes (`XXXX-XXXX`) are hashed with Argon2id before storage and burned atomically on use.
- Verified TOTP codes write an anti-replay key `mugsun:totp:used:<uid>:<step>` in Redis (90-second TTL) so codes cannot be replayed.
- Once a user enables personal TOTP, `TwoFactorService` requires it on sign-in even when global 2FA is disabled.

### Concurrency-bounded Argon2id and login lockouts

`SecurityConfig` enables `KdfBoundedPasswordEncoder` with OWASP Argon2id parameters (`salt=16B`, `hash=32B`, `p=1`, `m=19456KiB`, `t=2`).

- A fair semaphore capped at `clamp(2 * CPU, 2, 16)` with a 2-second acquire timeout bounds memory usage.
- Under login saturation, excess requests receive HTTP `503` with `Retry-After: 2` instead of triggering virtual-thread OOM.
- Legacy `{bcrypt}` and prefixless BCrypt hashes remain valid and upgrade silently to `{argon2}` on successful sign-in.
- Micrometer exposes `mugsun.kdf.active.permits`, `mugsun.kdf.max.permits`, and `mugsun.kdf.rejected.total`.
- `LoginLockService` tracks failures per `tenantId:username` key in Redis and supports automatic lockouts plus timed or permanent admin locks.

### One-time WebSocket ticket exchange

Before opening a push socket, exchange the current access token for a 300-second one-time ticket:

```bash
curl -s -X POST http://localhost:8080/auth/ws-ticket -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":{"ticket":"<one-time-ws-ticket>","expiresIn":300},"msg":"Operation succeeded","dataType":null}
```

`WsHandshakeInterceptor` consumes the ticket atomically on `?ticket=` connect and re-verifies that the bound session is still active.

## Notes

- Online Sessions and Login Clients are platform super admin only (`sys:session:list`, `sys:session:kickout`, and `sys:client:*`).
- Disabling, locking, deleting, or resetting an account's password revokes all active terminals and refresh tokens immediately.
- Changing client policies affects new logins only; existing sessions keep their original expiry.
- Behind a reverse proxy, configure [trusted proxies](/en/boot/open-api) so Online Sessions records real client IPs.

::: details Production pitfalls: concurrent refresh races, KDF shedding, and demo mode
- Always single-flight `/auth/refresh` on the client when parallel requests hit 401. The 60-second grace window absorbs network retries, whereas replaying a rotated `refreshToken` after 60 seconds triggers theft detection and logs out the whole session family.
- When a login spike saturates Argon2id permits, clients receive HTTP `503` with `Retry-After: 2`. Respect the header with backoff rather than retrying in a tight loop.
- Per-client policies apply to username/password login; SMS, social, and 2FA login flows use global defaults.
- In read-only demo mode, lockout keys append the caller IP suffix so one visitor cannot lock out shared demo accounts.
- When Redis is unavailable in local development, `LoginLockStore` falls back to an in-memory store.
:::

## Verify

List online terminals (only masked `tokenMask` values are returned):

```bash
curl -s http://localhost:8080/system/online/list -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":[{"loginId":"109460988842000151","stale":false,"username":"admin","nickname":"Super Admin","tokenMask":"1f3a****9c2e","deviceType":"web","ip":"192.168.1.20","loginTime":"2026-12-26 10:00:00"}],"msg":"Operation succeeded","dataType":null}
```

Check TOTP status and remaining recovery codes for the signed-in user:

```bash
curl -s http://localhost:8080/auth/2fa/totp/status -H "Authorization: $TOKEN"
```

After kicking a terminal offline, calling any protected endpoint or `/auth/refresh` with its tokens fails with unauthorized.

## Next steps

<div class="ms-cards">

- [Logs and auditing](./log) Inspect login logs and unlock locked accounts in one click.
- [Messages and announcements](./message) See how `force.offline` frames reach browsers over WebSocket.
- [Behavioral captcha](/en/boot/captcha#tenant-switch) Control login captcha via the global and tenant switches.
- [Keys and encryption](/en/boot/crypto-keys) Review SM4-GCM field encryption protecting TOTP secrets.

</div>
