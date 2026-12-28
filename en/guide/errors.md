---
title: Error Reference
description: Look up HTTP codes, captcha codes, GM/T crypto, startup guards, and database migration errors in mugsun 1.0.0.
---

# Error Reference

This page indexes common API, startup guard, migration, and console errors directly from `1.0.0` source code.

Paste any HTTP status, captcha code, or log keyword below to jump straight to the root cause and fix; for HTTP 500, trace the stack in backend logs via `X-Trace-Id`.

<ErrorLookup />

## HTTP Status Codes

Backend APIs return `{"code":…,"msg":…}`. Headings below refer to HTTP status codes.

### 400 Operation failed

```text
操作失败
```

Returned for bad parameter types, missing required fields, or invalid JSON. Validation failures replace `msg` with the field message.

### 400 Data already exists

```text
数据已存在，请勿重复提交
```

A database unique constraint was violated. The response omits column names intentionally and is not written to the error log table.

Pick a unique value and retry, or enable DEBUG logging locally to inspect the SQL statement.

### 401 Unauthorized

```text
请求未授权
```

The session token is missing, expired, or revoked. The console signs you out automatically.

Sign in again. Tokens live in `sessionStorage` per browser tab, so opening a new tab requires signing in again.

### 403 No access permission

```text
没有访问权限
```

The current role lacks the `@SaCheckPermission` or `@SaCheckRole` grant required by this endpoint.

Ask an administrator to grant the corresponding menu or button permission under System settings -> Roles.

### 403 No API scope permission

```text
没有接口「…」的访问权限。请让管理员在接口权限中把该路径授给当前角色
```

This path is protected by `sys_api_scope` rules and is not granted to the current role.

Grant the path to the role in API Permissions.

### 403 Platform resource only

```text
仅平台超管可访问平台级资源
```

A regular tenant user attempted to access a platform-only feature such as tenant management, storage settings, jobs, or reports.

Sign in as a platform superadmin under tenant `000000`.

### 403 Demo environment is read-only

```text
演示环境只读
```

Read-only demo mode (`errorCode: DEMO_READONLY`) blocks all state-changing requests.

This is expected. To edit data, run locally via [Live demo](/en/demo#local) or review [Read-only demo mode](/en/boot/demo-mode#responses).

### 404 Resource not found

```text
资源不存在
```

The route path is wrong, or the optional module (analytics, GIS, or AI) was excluded at build time or disabled at startup.

Verify the URL and check `MUGSUN_GIS_ENABLED`, `MUGSUN_TRACK_ENABLED`, and `MUGSUN_AI_ENABLED`.

### 405 Method not allowed

```text
请求方法不允许
```

The HTTP method does not match the endpoint (for example, `GET` sent to a `POST` route).

### 415 Unsupported Media Type

```text
Unsupported Media Type
```

A `multipart` upload targeted a path not listed in `mugsun.security.multipart.allowed-paths`.

Add your custom upload path alongside the default entries; see [Permissions](/en/boot/permissions#anonymous-multipart-requests).

### 429 Too many requests

```text
请求过于频繁，请稍后再试
```

Triggered by dynamic rate limiting, Open API quotas, or registration limits. Wait `Retry-After` seconds before retrying.

Behind a reverse proxy, set `MUGSUN_OPENAPI_TRUSTED_PROXIES` so all users do not collapse onto one proxy IP.

### 500 Internal server error

```text
服务器内部异常
```

An unhandled backend exception occurred. Full stack traces are recorded only in server logs and the Error Log table.

Search server logs or Error Log using the `X-Trace-Id` response header.

### 503 Service busy (KDF concurrency limit)

```text
服务繁忙，请稍后再试
```

Concurrent logins exceeded the fair semaphore bound on `KdfBoundedPasswordEncoder` (Argon2id) and timed out.

This guardrail prevents Virtual Thread memory exhaustion under login floods. Retry shortly or scale out instances.

## Captcha Business Codes

Captcha errors return HTTP 200 with business codes defined in `CaptchaCodes`.

### 40010 Challenge expired

```text
验证已过期，请重新验证
```

The captcha challenge or `captchaToken` expired. Request a new challenge and verify again.

### 40011 Verification failed

```text
验证未通过，请再试一次
```

The slide offset, rotation angle, or click sequence did not match. Retry with a fresh challenge.

### 40012 Too many attempts

```text
尝试次数过多，请稍后再试
```

Repeated failures triggered captcha rate limiting. Wait `data.retryAfter` seconds before retrying.

### 40013 Security verification required

```text
请先完成安全验证
```

Captcha is enabled, but the login, registration, or SMS request omitted `captchaToken`.

Complete `/auth/captcha/challenge` and `/auth/captcha/verify` first; see [Behavioral captcha](/en/boot/captcha).

### 40014 Verification not required

```text
当前无需安全验证
```

The client requested a challenge even though captcha is disabled for this tenant. Check `GET /auth/captcha/config` first.

### 40015 Accessible verification unavailable

```text
未启用无障碍验证方式
```

Keyboard-accessible verification requires either slider or rotation enabled in tenant captcha settings.

### 40016 Verification unavailable

```text
验证方式暂不可用，请联系管理员
```

All enabled captcha types are unavailable (for example, missing icon assets). Enable another type or restore assets.

## Login, MFA, and Accounts

### Invalid username or password

```text
账号或密码错误。请核对账号和密码后再登录
```

Returned for both unknown accounts and wrong passwords to prevent account enumeration. Repeated failures lock the account.

### Account locked

```text
账号已锁定，请 … 分钟后再试
账号已锁定，请联系管理员解锁
```

Triggered by excessive failed attempts or an admin lock. Wait for the lockout window or ask an admin to unlock in User Management.

### Account disabled

```text
账号已停用，请联系管理员
```

The account is disabled. Ask an administrator to re-enable it in User Management.

### Session expired

```text
登录已失效，请重新登录
```

Your session expired, was revoked, or was force-logged out by an administrator. Sign in again.

### Tenant account limit reached

```text
租户账号数已达上限（…），请联系管理员开通
```

The tenant reached its configured user cap. Ask a platform superadmin to raise the quota in Tenant Management.

## GM/T Crypto and Payload Encryption

Endpoints annotated with `@ApiDecrypt` accept only SM4-GCM payloads and return HTTP 200 with `code=400` on failure.

### Unencrypted request body

```text
请求体须为加密报文
缺少加密字段 encryptData
```

The request body is not valid JSON or lacks `encryptData`. Wrap the ciphertext per [Keys and encryption](/en/boot/crypto-keys#api-key-format).

### Failed to decrypt payload

```text
加密报文解密失败
```

The client key does not match the backend key, or GCM tag verification failed (often after a container restart without a persistent key volume).

Refresh the browser to fetch the current key, and configure a fixed `MUGSUN_API_KEY` in production; see [FAQ](/en/guide/faq#transport-key).

## Startup and Configuration Guards {#startup}

These errors appear in startup logs and terminate the process fail-closed to prevent unsafe production launches.

### Missing SM4 field encryption key

```text
未配置 SM4 字段加密密钥 MUGSUN_SM4_KEY，拒绝启动
```

Non-`dev` environments require `MUGSUN_SM4_KEY`. Pass `--spring.profiles.active=dev` locally, or generate 32 hex chars with `openssl rand -hex 16`.

### Invalid SM4 key format

```text
MUGSUN_SM4_KEY 格式不对：须为 32 位 hex、解码后 16 字节的标准 base64
```

Keys are never padded or truncated. Provide a valid 32-character hex key or standard 16-byte Base64 value.

### SM4 key cannot decrypt existing rows

```text
MUGSUN_SM4_KEY 解不开库里已有的加密数据（…），拒绝启动
```

`Sm4KeySelfCheck` detected ciphertext that cannot be decrypted with the current key, usually after changing keys without migrating data.

Restore the original key or migrate ciphertext using `Sm4KeyMigrationTool`; see [Keys and encryption](/en/boot/crypto-keys#migrate).

### Rejected API transport key

```text
MUGSUN_API_KEY 等于已删除的旧内置默认值，拒绝启动
MUGSUN_API_KEY 格式不对：须为 32 位 hex，或带填充的标准 base64 且解码后正好 16 字节
```

Remove the legacy default to let the backend generate a key under `~/.mugsun`, or supply a new 32-char hex key via `openssl rand -hex 16`.

### Missing initial password

```text
生产环境必须注入初始口令（环境变量 MUGSUN_INIT_PASSWORD 或配置 mugsun.security.init-password）
```

Launching without a `dev` profile enforces production rules. Export `MUGSUN_INIT_PASSWORD` in prod, or activate `dev` locally.

### Missing SM2 transport keypair

```text
strict-keys 模式：未注入 SM2 传输密钥（MUGSUN_SM2_PRIVATE_KEY/MUGSUN_SM2_PUBLIC_KEY），拒绝启动
```

The `prod` profile enables `strict-keys`. Generate and inject both SM2 variables; see [Generate keys](/en/boot/crypto-keys#generate-keys).

### Invalid local file signing secret

```text
prod 开启了本地存储直出，必须配置 mugsun.file.local-access.sign-secret（MUGSUN_FILE_SIGN_SECRET，至少 32 字符）
```

Local storage direct download in `prod` requires `MUGSUN_FILE_SIGN_SECRET` with at least 32 characters shared across all instances.

### In-memory stores forbidden in production

```text
mugsun.captcha.store=memory 不能用于生产，请改为 redis
mugsun.login-lock.store=memory 不能用于生产，请改为 redis
```

Remove the `memory` override or explicitly set both stores to `redis` for production deployments.

### API docs forbidden in production

```text
生产环境（未激活 dev/test/local 时按生产对待，见 DeployProfiles）禁止开启 API 文档（springdoc.api-docs.enabled=true）
```

`ProdHardeningGuard` blocks launching with Swagger/OpenAPI exposed in production mode.

Activate `--spring.profiles.active=prod` or set `springdoc.api-docs.enabled=false`; use `dev` for local development.

### Blind-index key matches master SM4 key

```text
MUGSUN_SM4_INDEX_KEY 不得与 MUGSUN_SM4_KEY 相同，请使用独立密钥
```

`BlindIndexService` enforces strict key separation between column encryption and HMAC-SM3 blind indexes.

Generate a separate key with `openssl rand -hex 32`, or leave `MUGSUN_SM4_INDEX_KEY` unset to derive a domain-separated HKDF subkey.

### Missing frontend URL

```text
未配置 mugsun.web.front-url（环境变量 MUGSUN_FRONT_URL），无法跳转 OAuth 同意页
```

Logged when OAuth authorization attempts to redirect. Set `MUGSUN_FRONT_URL` to your full `https://` admin console origin.

## Database Migrations and Xinchuang

### Migration checksum mismatch

```text
Migration checksum mismatch for migration version 1
```

The database was initialized by a pre-`1.0.0` snapshot and does not match the frozen single-baseline `V1__baseline.sql`.

Recreate an empty database for dev environments; see [FAQ](/en/guide/faq#checksum) and [Backend upgrade](/en/boot/upgrade#baseline).

### openGauss Flyway startup failure

```text
SET ROLE ... requires password
```

Community Flyway's PostgreSQL driver issues `SET ROLE` without a password, which openGauss rejects.

Load `db/migration-og/V1__baseline.sql` manually via `gsql`; see [Xinchuang & multi-DB](/en/guide/xinchuang).

### openGauss 6.0 SCRAM authentication error

```text
Invalid SCRAM client initialization
```

The bundled PostgreSQL JDBC driver fails on openGauss 6.0 default SCRAM authentication.

Prepend `org.opengauss:opengauss-jdbc:6.0.0` to the startup classpath and pass `--spring.flyway.enabled=false`; see [Xinchuang & multi-DB](/en/guide/xinchuang).

### Missing MySQL or domestic JDBC driver

```text
Failed to load driver class ...
```

The default JAR bundles PostgreSQL only. Rebuild with the matching Maven profile (`-Pmysql`, `-Pdameng`, `-Pkingbase`, `-Poracle`, or `-Psqlserver`).

See [Xinchuang & multi-DB](/en/guide/xinchuang) for exact build commands.

## Admin Console Messages

Backend errors from JSON parsing, rule chains, exports, IO, and upstream APIs return sanitized user-facing messages instead of leaking raw exception strings or stack traces.

Password validation failures list the exact missing character classes, and parameter errors such as `ParamService` raise unified business exceptions.

When a backend error includes `msg`, the console shows it directly (except 401). Without `msg`, HTTP codes map as follows:

| Console Message | HTTP Status | Resolution |
| --- | --- | --- |
| Unauthorized, please sign in again | 401 | Sign in again; note `sessionStorage` is per tab |
| Access forbidden | 403 (no `msg`) | Often blocked by proxy/gateway rules; inspect gateway logs |
| Resource not found | 404 (no `msg`) | Check `/api` prefix rewrite and module toggles |
| Internal server error | 500 (no `msg`) | Inspect backend logs with `X-Trace-Id` |
| Gateway error / unavailable / timeout | 502 / 503 / 504 | Verify backend health, proxy target, or proxy timeout |
| Network connection failed | No response | Check network connectivity, backend port, and CORS |

### WebSocket handshake failed (400 / 401 / 426)

```text
WebSocket connection failed
```

Live notifications authenticate with a one-time 300s ticket from `POST /auth/ws-ticket` instead of a `?token=` query parameter.

If a proxy returns 400 or 426, verify Nginx `/api/` passes `Upgrade` and `Connection` headers; see [Production & go-live](/en/guide/production).

## Still stuck?

Check the [FAQ](/en/guide/faq), or open an issue on the relevant repository with your exact version, OS, and reproduction steps.
