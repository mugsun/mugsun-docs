# 在线会话与登录客户端

按需把控登录认证、多端并发与 TOTP 双因子，并在单端异常时秒级踢线。

<AuthFlowDiagram />

## 能做什么

- 在「在线会话」查看各终端登录态并单独踢线，列表仅返回脱敏令牌。
- 通过 `AuthTokenListener` 在登出、踢线或顶号时回收刷新令牌并断连。
- 在「登录客户端」维护多端并发策略，内置 `web` 与 `app` 两个客户端。
- 支持个人 RFC 6238 TOTP 双因子与恢复码，密钥经 SM4-GCM 加密存库。
- 使用并发有界 Argon2id 校验口令，高并发登录时防止虚拟线程内存溢出。
- 借助 `LoginLockService` 记录失败次数，支持自动锁定与管理员手工锁定。

![在线会话页：四个在线终端各占一行，列出账号、设备和登录 IP，行尾是强制下线](/screenshots/features/session-online.png)

## 启用

会话与登录锁默认存 Redis，重启后在线状态不丢失，默认配置如下：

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

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `sa-token.timeout` | `7200` | 访问令牌默认有效期（2 小时），由 `/auth/refresh` 轮换续期 |
| `sa-token.activity-timeout` | `1800` | 30 分钟无操作自动过期，每次鉴权请求自动续活 |
| `sa-token.max-login-count` | `12` | 单账号全局最大并发在线端数，超限后挤掉最早登录端 |
| `mugsun.auth.totp.issuer` | `Mugsun` | 认证器 App 显示的签发者名称 |

## 使用

### 端到端认证链路

一次完整的密码登录与推送建连依次经过五个环节：

<div class="ms-flow">

1. 通过[行为验证码](/boot/captcha)换取一次性 `captchaToken` 并发起登录。
2. `KdfBoundedPasswordEncoder` 在有界信号量下执行 Argon2id 校验。
3. 若已绑定 TOTP，`TwoFactorService` 校验六位动态码或恢复码。
4. 签发短时 Sa-Token（`7200s`）与 30 天轮换刷新令牌。
5. 持登录态调 `POST /auth/ws-ticket` 换 300 秒一次性推送票据。

</div>

### 双令牌轮换与终端踢线

登录成功后签发短时访问令牌（60 至 7200 秒）与 30 天刷新令牌。

元数据由 `AuthTokenSessionService` 写入 Redis，前端按需轮换续期：

```bash
curl -s -X POST http://localhost:8080/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"<your-refresh-token>"}'
```

```json
{"code":200,"success":true,"data":{"token":"<new-access-token>","refreshToken":"<new-refresh-token>","expiresIn":7200},"msg":"操作成功","dataType":null}
```

- 每次轮换都会立即删除旧刷新令牌，并在 Redis 写入 600 秒墓碑记录。
- 60 秒宽限窗内重用旧值视为并发竞态，直接返回同一次轮换的新令牌对。
- 超出 60 秒窗重用旧值判定为令牌被盗，系统立即撤销整族访问与刷新令牌。
- 在「在线会话」点「强制下线」，`OnlineController` 按脱敏令牌踢出单端。
- `AuthTokenListener` 监听登出、踢线与顶号事件，回收刷新令牌并断连。
- 直接删库残留孤儿会话时，点「清理失效会话」调 `cleanup-stale` 清理。

### 登录客户端策略

打开「系统管理 → 登录客户端」，按客户端码设置并发上限与令牌有效期。

![登录客户端页：小程序、移动工作台和管理后台三行，列出最大在线数、令牌有效期和状态](/screenshots/features/session-client.png)

| 字段 | 规则说明 |
| --- | --- |
| 客户端码 | 小写字母开头，最长 64 位，创建后不可修改 |
| 最大在线 | 单账号并发上限，`0` 表示不限，最大 `9999` |
| 令牌有效期 | 表单支持 60 秒至 365 天；访问令牌实际签发钳制在 60 至 7200 秒 |

登录请求中的 `clientId` 决定命中策略，缺省为 `web`，移动端固定 `app`。

内置 `web` 与 `app` 不可停用或删除。

### RFC 6238 TOTP 双因子认证

`TotpService` 采用 30 秒步长 HMAC-SHA1 六位码（容差正负 1 步长）。

| 接口 | 说明 |
| --- | --- |
| `GET /auth/2fa/totp/status` | 查询当前账号启用状态与剩余恢复码数量 |
| `POST /auth/2fa/totp/setup` | 生成 Base32 密钥与 `otpauth://totp/...` 绑定地址 |
| `POST /auth/2fa/totp/confirm` | 校验首个动态码后正式启用，一次性返回 10 组恢复码 |
| `POST /auth/2fa/totp/disable` | 校验动态码或恢复码后停用并删除绑定记录 |

- 绑定存入 `sys_user_mfa`（`SysUserMfa`），`secret` 经 SM4-GCM 加密。
- 10 组恢复码（`XXXX-XXXX`）经 Argon2id 哈希存库，用后原子移除。
- 已用动态码写入 Redis 防重放键 `mugsun:totp:used:<uid>:<step>`（90 秒）。
- 个人开启 TOTP 后，即使全局未开双因子，登录仍强制要求二次校验。

### 并发有界 Argon2id 与登录锁定

`SecurityConfig` 默认启用 `KdfBoundedPasswordEncoder`，采用 OWASP 参数。

默认参数为盐 16B、哈希 32B，以及 `p=1`、`m=19456KiB` 与 `t=2`。

- 内置公平信号量（`clamp(2 * CPU, 2, 16)`）与 2 秒等待上限。
- 信号量打满超时返回 HTTP `503` 与 `Retry-After: 2`，保护虚拟线程内存。
- 兼容存量 BCrypt 哈希，账号登录成功时自动无感升级为 `{argon2}`。
- 暴露 `mugsun.kdf.active.permits` 等三项 Micrometer 并发与拒绝指标。
- `LoginLockService` 按 `租户:账号` 计数，超阈值自动锁，也支持手工锁定。

### WebSocket 一次性换票

建连前持访问令牌调 `POST /auth/ws-ticket` 换 300 秒一次性票据：

```bash
curl -s -X POST http://localhost:8080/auth/ws-ticket -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":{"ticket":"<one-time-ws-ticket>","expiresIn":300},"msg":"操作成功","dataType":null}
```

客户端持 `?ticket=` 建连时由拦截器原子消费，并复核当前会话仍在线。

## 注意事项

- 在线会话与登录客户端仅平台超管可访问，归属 `sys:session:*` 与 `sys:client:*`。
- 账号停用、锁定、删除或重置密码时，全部在线端与刷新令牌会同步失效。
- 修改客户端策略只对后续新登录生效，不影响已在线终端的剩余时长。
- 反代后须配[可信代理](/boot/open-api#客户端-ip-与可信代理)，列表才能显示真实 IP。

::: details 生产踩坑：并发刷新、KDF 限流与演示模式差异
- 前端多请求同时遇 401 刷新时，务必做单飞队列；60 秒宽限窗只兜底网络竞态，超窗重放旧 `refreshToken` 会触发整族会话撤销。
- 登录突发流量触发 Argon2id 信号量排队超时会返回 `503`，客户端应尊重 `Retry-After: 2` 做退避重试，勿高频死循环。
- 仅账号密码登录读取客户端策略；短信、社交与双因子登录沿用全局默认参数。
- 只读演示模式下，密码锁键自动附加来源 IP 后缀，避免单个访客锁死演示账号。
- 本地开发未连 Redis 时，`LoginLockStore` 自动降级为进程内存储。
:::

## 验证

查看在线终端列表（仅返回脱敏后的 `tokenMask`）：

```bash
curl -s http://localhost:8080/system/online/list -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":[{"loginId":"109460988842000151","stale":false,"username":"admin","nickname":"超级管理员","tokenMask":"1f3a****9c2e","deviceType":"web","ip":"192.168.1.20","loginTime":"2026-12-26 10:00:00"}],"msg":"操作成功","dataType":null}
```

查询当前登录账号的 TOTP 状态与剩余恢复码数：

```bash
curl -s http://localhost:8080/auth/2fa/totp/status -H "Authorization: $TOKEN"
```

踢出某一终端后，再用该终端的访问令牌或刷新令牌访问接口均返回未授权。

## 下一步

<div class="ms-cards">

- [日志与审计](./log) 在登录日志查看认证记录，并一键解锁被锁定账号。
- [站内信与公告](./message) 查看 `force.offline` 如何经 WebSocket 推送到浏览器。
- [行为验证码](/boot/captcha#tenant-switch) 登录验证码由全局开关和租户开关共同控制。
- [密钥与加密](/boot/crypto-keys) 查看 SM4-GCM 加密与 TOTP 密钥落库细节。

</div>
