# 在线会话与登录客户端

认证与会话基于 Sa-Token 构建，集成了双令牌轮换、多端踢线与 TOTP 双因子认证，并内置有界 Argon2id 哈希与登录锁定。

![在线会话页：四个在线终端各占一行，列出账号、设备和登录 IP，行尾是强制下线](/screenshots/features/session-online.png)

## 能做什么

- 在「在线会话」按终端查看登录状态并单独强制下线，列表仅展示脱敏令牌。
- 通过 `AuthTokenListener` 在登出、踢线或顶号时同步回收刷新令牌并断开推送。
- 在「登录客户端」维护多端策略，内置 `web` 与 `app` 两个客户端。
- 支持个人 RFC 6238 TOTP 双因子认证与一次性恢复码，密钥以 SM4-GCM 落库。
- 使用并发有界 Argon2id 校验口令，高并发登录下防止虚拟线程内存溢出。
- 借助 `LoginLockService` 记录失败次数并支持自动锁定与管理员手工锁定。

## 启用

会话与登录锁定默认使用 Redis 存储，服务重启后在线状态不丢失。默认配置位于 `application.yml`：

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

### 双令牌轮换与终端踢线

登录成功后签发短时访问令牌（60 至 7200 秒）与 30 天刷新令牌，元数据由 `AuthTokenSessionService` 存于 Redis。

- 前端调用 `POST /auth/refresh` 换发新令牌对，旧刷新令牌立即失效并写入墓碑。
- 轮换后 60 秒宽限窗内重用旧值视为网络并发竞态，超窗重用则判定盗用并撤销整族会话。
- 打开「系统管理 → 在线会话」点「强制下线」，`OnlineController` 按脱敏令牌解析并踢出单端。
- `AuthTokenListener` 监听 Sa-Token 终局事件，自动回收对应刷新令牌并关闭 WebSocket 连接。
- 若直接删库留下孤儿会话，页面上方会出现「清理失效会话」（`POST /system/online/cleanup-stale`）。

### 登录客户端策略

打开「系统管理 → 登录客户端」，可按客户端码设置最大在线数与令牌有效期。

![登录客户端页：小程序、移动工作台和管理后台三行，列出最大在线数、令牌有效期和状态](/screenshots/features/session-client.png)

| 字段 | 规则说明 |
| --- | --- |
| 客户端码 | 小写字母开头，最长 64 位，创建后不可修改 |
| 最大在线 | 单账号并发上限，`0` 表示不限，最大 `9999` |
| 令牌有效期 | 表单支持 60 秒至 365 天；访问令牌实际签发钳制在 60 至 7200 秒 |

登录请求中的 `clientId` 决定命中哪条策略，缺省为 `web`，移动工作台固定为 `app`。内置 `web` 与 `app` 不可停用或删除。

### RFC 6238 TOTP 双因子认证

`TotpService` 实现标准 HMAC-SHA1 六位动态码（30 秒步长，容差正负 1 步长），兼容常见认证器 App。

| 接口 | 说明 |
| --- | --- |
| `GET /auth/2fa/totp/status` | 查询当前账号启用状态与剩余恢复码数量 |
| `POST /auth/2fa/totp/setup` | 生成 Base32 密钥与 `otpauth://totp/...` 绑定地址 |
| `POST /auth/2fa/totp/confirm` | 校验首个动态码后正式启用，一次性返回 10 组恢复码 |
| `POST /auth/2fa/totp/disable` | 校验动态码或恢复码后停用并删除绑定记录 |

- 绑定记录存入 `sys_user_mfa`（实体 `SysUserMfa`），`secret` 列经 `Sm4GcmTypeHandler` 加密。
- 10 组一次性恢复码（格式 `XXXX-XXXX`）经 Argon2id 哈希存库，核销后立即原子移除。
- 已使用的动态码写入 Redis 防重放键 `mugsun:totp:used:<uid>:<step>`（90 秒过期），不可重放。
- 用户主动启用 TOTP 后，即使平台未开启全局双因子，`TwoFactorService` 仍会在登录时要求二次校验。

### 并发有界 Argon2id 与登录锁定

`SecurityConfig` 默认启用 `KdfBoundedPasswordEncoder`，采用 OWASP Argon2id 参数。

默认参数为盐 16B 与哈希 32B，以及 `p=1`、`m=19456KiB` 和 `t=2`。

- 内置公平信号量（`clamp(2 * CPU, 2, 16)`）与 2 秒等待上限，超时返回 `503` 与 `Retry-After: 2`。
- 兼容存量 BCrypt 哈希，账号登录成功时自动无感重哈希升级为 `{argon2}`。
- 暴露 `mugsun.kdf.active.permits` 等三项 Micrometer 并发与拒绝指标。
- `LoginLockService` 按 `租户:账号` 累计失败次数，达阈值自动锁定；支持管理员定时或永久手工锁定。

## 注意事项

- 在线会话与登录客户端接口仅平台超管可访问，权限码归属 `sys:session:*` 与 `sys:client:*`。
- 账号被停用、锁定、删除或重置密码时，该账号全部在线终端与刷新令牌都会被立即清理。
- 修改客户端策略只对后续新登录生效，不影响已在线终端。
- 反向代理后须配置[可信代理](/boot/open-api#客户端-ip-与可信代理)，在线列表才能显示用户真实 IP。

::: details 演示模式与多端策略补充说明
- 仅账号密码登录读取客户端策略；短信、社交与双因子登录沿用全局默认参数。
- 只读演示模式下，密码登录锁键自动附加来源 IP 后缀，避免单个访客输错密码锁死公开演示账号。
- 本地开发未连接 Redis 时，`LoginLockStore` 自动降级为进程内存储。
:::

## 验证

查看在线终端列表（返回结果仅含脱敏后的 `tokenMask`）：

```bash
curl -s http://localhost:8080/system/online/list -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":[{"loginId":"109460988842000151","stale":false,"username":"admin","nickname":"超级管理员","tokenMask":"1f3a****9c2e","deviceType":"web","ip":"192.168.1.20","loginTime":"2026-12-26 10:00:00"}],"msg":"操作成功","dataType":null}
```

查询当前登录账号的 TOTP 状态：

```bash
curl -s http://localhost:8080/auth/2fa/totp/status -H "Authorization: $TOKEN"
```

强制下线某一终端后，再用该终端的访问令牌或刷新令牌请求接口，均返回未授权错误。

## 下一步

<div class="ms-cards">

- [日志与审计](./log) 在登录日志中查看认证记录，并一键解锁被锁定账号。
- [站内信与公告](./message) 了解强制下线通知如何经 WebSocket 推送到浏览器。
- [行为验证码](/boot/captcha#tenant-switch) 登录验证码由全局开关和租户开关共同控制。
- [密钥与加密](/boot/crypto-keys) 查看 SM4-GCM 字段加密与 TOTP 密钥存储细节。

</div>
