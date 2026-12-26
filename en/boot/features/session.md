# Online sessions and login clients

Authentication and sessions run on Sa-Token with rotating dual tokens, per-terminal session kickout, RFC 6238 TOTP MFA, concurrency-bounded Argon2id hashing, and login lockouts.

![Online Sessions page: four active terminals showing account, device, login IP, and Force Logout](/screenshots/features/session-online.png)

## What it does

- List every active terminal under Online Sessions and kick individual terminals; tokens are always masked.
- Revoke paired refresh tokens and close WebSocket push channels automatically via `AuthTokenListener` on logout, kickout, or replacement.
- Manage per-client session policies under Login Clients, with built-in `web` and `app` clients.
- Support personal RFC 6238 TOTP two-factor authentication with SM4-GCM encrypted secrets and Argon2id recovery codes.
- Protect password hashing with concurrency-bounded Argon2id to prevent virtual-thread memory spikes during login bursts.
- Track failed login attempts and support automatic or admin-issued lockouts via `LoginLockService`.

## Enable it

Sessions and login locks default to Redis storage so online state survives backend restarts. Default settings live in `application.yml`:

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
| `sa-token.timeout` | `7200` | Access token lifetime (2 hours); renewed via `/auth/refresh` rotation |
| `sa-token.activity-timeout` | `1800` | Idle timeout (30 minutes), auto-renewed on each authenticated call |
| `sa-token.max-login-count` | `12` | Max concurrent terminals per account across all clients |
| `mugsun.auth.totp.issuer` | `Mugsun` | Issuer label shown in authenticator apps |

## Use it

### Dual-token rotation and terminal kickout

Signing in issues a short-lived access token (60 to 7200 s) and a 30-day refresh token managed in Redis by `AuthTokenSessionService`.

- Call `POST /auth/refresh` to rotate for a new pair; the consumed refresh token is deleted and replaced by a tombstone.
- Reusing a rotated refresh token within a 60-second grace window handles concurrent retries; reuse after the grace window revokes the entire token family as theft.
- Under System Settings → Online Sessions, clicking **Force Logout** lets `OnlineController` resolve the real token server-side from `tokenMask` and kick only that terminal.
- `AuthTokenListener` listens to Sa-Token lifecycle events, revoking the paired refresh token and disconnecting WebSocket sessions.
- If orphaned Redis sessions remain after direct database edits, use **Clean Stale Sessions** (`POST /system/online/cleanup-stale`).

### Login client policies

Open System Settings → Login Clients to configure concurrency caps and token expiry per client ID.

![Login Clients page: Mini Program, Mobile Workbench, and Admin Console with max online, expiry, and status](/screenshots/features/session-client.png)

| Field | Rule |
| --- | --- |
| Client ID | Starts with a lowercase letter, up to 64 chars, immutable after creation |
| Max online | Concurrent terminal limit per account; `0` means unlimited, max `9999` |
| Token timeout | Form accepts 60 s to 365 days; issued access tokens are clamped to 60–7200 s |

The `clientId` in the login payload selects the active policy (defaults to `web`; mobile workbench uses `app`). Built-in `web` and `app` cannot be disabled or deleted.

### RFC 6238 TOTP multi-factor authentication

`TotpService` implements 6-digit HMAC-SHA1 TOTP with 30-second steps and ±1 step clock drift tolerance, compatible with standard authenticator apps.

| Endpoint | Purpose |
| --- | --- |
| `GET /auth/2fa/totp/status` | Check TOTP status and remaining recovery code count |
| `POST /auth/2fa/totp/setup` | Generate a 160-bit Base32 secret and `otpauth://totp/...` URI |
| `POST /auth/2fa/totp/confirm` | Verify the first code, activate TOTP, and return 10 one-time recovery codes |
| `POST /auth/2fa/totp/disable` | Disable and remove TOTP binding after verifying a code or recovery code |

- Bindings are stored in `sys_user_mfa` (`SysUserMfa`) with `secret` encrypted by `Sm4GcmTypeHandler`.
- Ten one-time recovery codes (`XXXX-XXXX`) are Argon2id-hashed before storage and burned atomically on use.
- Verified codes write an anti-replay key `mugsun:totp:used:<uid>:<step>` in Redis (90-second TTL) so each code works once.
- Once a user enables personal TOTP, `TwoFactorService` enforces TOTP on sign-in even when global 2FA is off.

### Concurrency-bounded Argon2id and login lockouts

`SecurityConfig` enables `KdfBoundedPasswordEncoder` with OWASP Argon2id parameters (`salt=16B`, `hash=32B`, `p=1`, `m=19456KiB`, `t=2`).

- A fair semaphore capped at `clamp(2 * CPU, 2, 16)` with a 2-second wait timeout returns HTTP `503` and `Retry-After: 2` under saturation, preventing virtual-thread OOM.
- Legacy `{bcrypt}` and prefixless BCrypt hashes remain accepted and transparently re-hash to `{argon2}` on login.
- Micrometer gauges and counters expose `mugsun.kdf.active.permits`, `mugsun.kdf.max.permits`, and `mugsun.kdf.rejected.total`.
- `LoginLockService` counts failures per `tenantId:username` key in Redis and supports both automatic lockouts and timed or permanent admin locks.

## Notes

- Online Sessions and Login Clients are platform super admin only (`sys:session:list`, `sys:session:kickout`, and `sys:client:*`).
- Disabling, locking, deleting, or resetting the password of an account revokes all its active terminals and refresh tokens.
- Updating client policies affects future logins only; existing sessions keep their original expiry.
- Behind a reverse proxy, configure [trusted proxies](/en/boot/open-api) so Online Sessions displays real client IPs.

::: details Demo mode and login-policy caveats
- Client policies apply to username/password login; SMS, social, and 2FA login flows use global defaults.
- In read-only demo mode, password lockout keys include the caller IP suffix so one visitor cannot lock out shared demo accounts.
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

Check TOTP status for the signed-in user:

```bash
curl -s http://localhost:8080/auth/2fa/totp/status -H "Authorization: $TOKEN"
```

After forcing a terminal offline, calling any protected API or `/auth/refresh` with its tokens fails with unauthorized.

## Next steps

<div class="ms-cards">

- [Logs and auditing](./log) Inspect login logs and unlock locked accounts in one click.
- [Messages and announcements](./message) See how force-offline frames reach browsers over WebSocket.
- [Behavioral captcha](/en/boot/captcha#tenant-switch) Control login captcha via the global and tenant switches.
- [Keys and encryption](/en/boot/crypto-keys) Review SM4-GCM field encryption protecting TOTP secrets.

</div>
