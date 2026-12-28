---
title: 报错速查
description: 按状态码、验证码业务码、国密加密、启动守卫与数据库迁移原文快速定位解法。
---

# 报错速查

本页收录接口返回、启动守卫、数据库迁移与管理后台常见报错，均对应 `1.0.0` 源码原文。

把状态码、业务码或报错关键词粘贴到下方搜索框即可直达原因与修法；HTTP 500 可凭响应头 `X-Trace-Id` 反查后端堆栈。

<ErrorLookup />

## 接口返回的状态码

后端统一返回 `{"code":…,"msg":…}`，本节小标题中的数字为 HTTP 状态码。

### 400 操作失败

```text
操作失败
```

请求参数类型错误、缺必填项或 JSON 格式不合法时返回。

请核对请求体格式；字段校验未通过时，`msg` 会直接显示对应的字段校验提示。

### 400 数据已存在

```text
数据已存在，请勿重复提交
```

写入触发数据库唯一约束（如重复账号或编码），响应故意不暴露字段名且不记错误日志表。

请更换唯一值后重试；排查具体字段时，可在开发环境开启 DEBUG 日志查看完整 SQL。

### 401 请求未授权

```text
请求未授权
```

未携带登录令牌、令牌已过期或被踢下线，管理后台收到后会自动退出并提示重新登录。

请重新登录；令牌默认存在当前标签页的 `sessionStorage`，新开标签页需重新登录。

### 403 没有访问权限

```text
没有访问权限
```

当前角色缺少接口要求的 `@SaCheckPermission` 或 `@SaCheckRole` 授权。

请由管理员在「系统管理 → 角色管理」为当前角色勾选对应菜单或按钮权限。

### 403 没有接口的访问权限

```text
没有接口「…」的访问权限。请让管理员在接口权限中把该路径授给当前角色
```

接口已受 `sys_api_scope` 规则管控，而当前角色未获授该路径。

请按提示在「接口权限」中把该路径授予当前角色。

### 403 平台级资源

```text
仅平台超管可访问平台级资源
```

普通租户账号访问了平台专属资源（如租户管理、存储配置、定时任务或报表）。

请切换到平台租户 `000000` 下的超级管理员账号后再操作。

### 403 演示环境只读

```text
演示环境只读
```

环境处于只读演示模式（`errorCode` 为 `DEMO_READONLY`），一切写操作均被拒绝。

这是预期行为；如需修改数据请在本机启动，步骤见[在线演示](/demo#local)与[只读演示模式](/boot/demo-mode#responses)。

### 404 资源不存在

```text
资源不存在
```

请求路径拼错，或对应可选模块（埋点、GIS、AI）在构建期或启动期已关闭。

请核对路径，并检查 `MUGSUN_GIS_ENABLED`、`MUGSUN_TRACK_ENABLED` 与 `MUGSUN_AI_ENABLED`。

### 405 请求方法不允许

```text
请求方法不允许
```

使用了错误的 HTTP 方法（如对 `POST` 接口发起 `GET` 请求），请按接口文档修正方法。

### 415 不支持的媒体类型

```text
Unsupported Media Type
```

在未登记于 `mugsun.security.multipart.allowed-paths` 的路径发起 `multipart` 上传时触发。

自定义上传接口须将路径加入白名单，且保留默认白名单项，见[权限与附件](/boot/permissions#未登录的-multipart-请求)。

### 429 请求过于频繁

```text
请求过于频繁，请稍后再试
```

触发了动态限流或开放平台 / 注册频率限制，请按响应头 `Retry-After` 等待后重试。

若反向代理后整站误判为同一 IP，请检查 `MUGSUN_OPENAPI_TRUSTED_PROXIES`。

### 500 服务器内部异常

```text
服务器内部异常
```

后端发生未捕获异常，堆栈仅写入服务端日志（「系统未捕获异常」）与「错误日志」表。

请用响应头 `X-Trace-Id` 在服务端日志或管理后台错误日志中检索完整堆栈。

### 503 服务繁忙（口令校验限流）

```text
服务繁忙，请稍后再试
```

登录并发超出 `KdfBoundedPasswordEncoder` 的 Argon2id 公平信号量上限并等待超时。

该保护用于防止高并发登录耗尽虚拟线程内存，请稍后重试或适当扩容实例。

## 验证码业务码

验证码错误均返回 HTTP 200，业务码定义在 `CaptchaCodes`。

### 40010 验证已过期

```text
验证已过期，请重新验证
```

题目或验证通过后的 `captchaToken` 已过期，请重新取题并完成验证。

### 40011 验证未通过

```text
验证未通过，请再试一次
```

滑块、旋转或点选结果不匹配；为防枚举探测，所有失败统一返回本提示，请重试。

### 40012 尝试次数过多

```text
尝试次数过多，请稍后再试
```

同一来源短时间连续验证失败触发限流，请等待 `data.retryAfter` 秒后再试。

### 40013 请先完成安全验证

```text
请先完成安全验证
```

验证码开启状态下，登录、注册或发码请求缺少 `captchaToken`。

请先调用 `/auth/captcha/challenge` 与 `/auth/captcha/verify` 获取令牌，见[行为验证码](/boot/captcha)。

### 40014 当前无需安全验证

```text
当前无需安全验证
```

当前租户关闭了验证码但客户端仍发起取题；前端应先调 `GET /auth/captcha/config` 判断。

### 40015 未启用无障碍验证方式

```text
未启用无障碍验证方式
```

键盘无障碍模式仅支持滑块或旋转题型，请在租户验证码设置中至少启用其一。

### 40016 验证方式暂不可用

```text
验证方式暂不可用，请联系管理员
```

租户启用的题型资源缺失或全部不可用，请补齐资源或额外启用一种题型。

## 登录、MFA 与账号

### 账号或密码错误

```text
账号或密码错误。请核对账号和密码后再登录
```

账号不存在或口令错误均返回相同文案以防探测，连续输错将触发账号锁定。

### 账号已锁定

```text
账号已锁定，请 … 分钟后再试
账号已锁定，请联系管理员解锁
```

连续失败达到阈值会按策略自动锁定，也可由管理员手动锁定，请在「用户管理」中解锁。

### 账号已停用

```text
账号已停用，请联系管理员
```

账号状态已被停用，请由管理员在「用户管理」中重新启用。

### 登录已失效

```text
登录已失效，请重新登录
```

会话超时、令牌被注销或被管理员强制下线，请重新登录。

### 租户账号数已达上限

```text
租户账号数已达上限（…），请联系管理员开通
```

当前租户用户数达到套餐配额上限，请由平台超管在「租户管理」调高限额。

## 国密与接口加密

标注 `@ApiDecrypt` 的接口仅接受 SM4-GCM 加密报文，错误返回 HTTP 200 且 `code=400`。

### 请求体没有加密

```text
请求体须为加密报文
缺少加密字段 encryptData
```

请求体非合法 JSON 或缺少 `encryptData`，请按[密钥与加密](/boot/crypto-keys#api-key-format)封装密文。

### 加密报文解密失败

```text
加密报文解密失败
```

客户端密钥与服务端不一致或密文校验标签失败；多见于容器重启未挂卷导致密钥变更。

浏览器刷新页面可重新拉取密钥；生产与多实例须配置固定 `MUGSUN_API_KEY`，见[常见问题](/guide/faq#transport-key)。

## 启动与配置守卫 {#startup}

以下报错出现在启动日志中，触发后应用主动退出以防止不安全配置上线。

### 未配置 SM4 字段加密密钥

```text
未配置 SM4 字段加密密钥 MUGSUN_SM4_KEY，拒绝启动
```

非 `dev` 环境缺少字段加密密钥；本地调试请加 `--spring.profiles.active=dev`。

生产环境用 `openssl rand -hex 16` 生成 32 位 hex 注入 `MUGSUN_SM4_KEY`。

### SM4 密钥格式不对

```text
MUGSUN_SM4_KEY 格式不对：须为 32 位 hex、解码后 16 字节的标准 base64
```

密钥长度或编码不合规（不自动补零或截断），请重新生成标准 32 位 hex 密钥。

### SM4 密钥解不开已有数据

```text
MUGSUN_SM4_KEY 解不开库里已有的加密数据（…），拒绝启动
```

启动自检 `Sm4KeySelfCheck` 发现当前密钥无法解密库内密文，通常因更换密钥未迁移。

请恢复原密钥，或按[密钥与加密](/boot/crypto-keys#migrate)使用 `Sm4KeyMigrationTool` 迁移旧密文。

### 接口传输密钥被拒绝

```text
MUGSUN_API_KEY 等于已删除的旧内置默认值，拒绝启动
MUGSUN_API_KEY 格式不对：须为 32 位 hex，或带填充的标准 base64 且解码后正好 16 字节
```

删掉旧默认值让系统自动生成到 `~/.mugsun`，或用 `openssl rand -hex 16` 配置新值。

### 缺少初始口令

```text
生产环境必须注入初始口令（环境变量 MUGSUN_INIT_PASSWORD 或配置 mugsun.security.init-password）
```

未激活 `dev` 时默认按生产处理；生产请设置 `MUGSUN_INIT_PASSWORD`，本机调试请激活 `dev`。

### 缺少 SM2 传输密钥

```text
strict-keys 模式：未注入 SM2 传输密钥（MUGSUN_SM2_PRIVATE_KEY/MUGSUN_SM2_PUBLIC_KEY），拒绝启动
```

`prod` 默认开启 `strict-keys`，须配置 SM2 密钥对，生成脚本见[生成密钥](/boot/crypto-keys#生成密钥)。

### 本地文件签名密钥不合规

```text
prod 开启了本地存储直出，必须配置 mugsun.file.local-access.sign-secret（MUGSUN_FILE_SIGN_SECRET，至少 32 字符）
```

生产启用本地直出下载时须配置不少于 32 字符的 `MUGSUN_FILE_SIGN_SECRET`，多实例须一致。

### 生产环境不能用内存存储

```text
mugsun.captcha.store=memory 不能用于生产，请改为 redis
mugsun.login-lock.store=memory 不能用于生产，请改为 redis
```

生产环境验证码与登录锁状态须存 Redis，删掉 `memory` 覆盖配置或显式改为 `redis`。

### 生产环境禁止开启 API 文档

```text
生产环境（未激活 dev/test/local 时按生产对待，见 DeployProfiles）禁止开启 API 文档（springdoc.api-docs.enabled=true）
```

`ProdHardeningGuard` 拦截了在生产模式下暴露 OpenAPI 文档的风险配置。

请激活 `prod` 或设 `springdoc.api-docs.enabled=false`；本机开发请用 `dev`。

### 盲索引密钥与 SM4 主密钥重复

```text
MUGSUN_SM4_INDEX_KEY 不得与 MUGSUN_SM4_KEY 相同，请使用独立密钥
```

`BlindIndexService` 强制字段加密密钥与 HMAC-SM3 盲索引密钥分离。

请用 `openssl rand -hex 32` 单独生成 `MUGSUN_SM4_INDEX_KEY`，或留空由主密钥域分隔 HKDF 派生。

### 缺少前端地址

```text
未配置 mugsun.web.front-url（环境变量 MUGSUN_FRONT_URL），无法跳转 OAuth 同意页
```

开放平台 OAuth 授权跳转时触发 500，请将 `MUGSUN_FRONT_URL` 设为 `https://` 完整域名。

## 数据库迁移与信创适配

### 迁移校验和不一致

```text
Migration checksum mismatch for migration version 1
```

目标库由 `1.0.0` 之前的旧开发版脚本建立，与单基线 `V1__baseline.sql` 校验和不一致。

开发环境重建空库即可，详见[常见问题](/guide/faq#checksum)与[后端升级指南](/boot/upgrade#baseline)。

### openGauss 启动 Flyway 失败

```text
SET ROLE ... requires password
```

社区版 Flyway PG 驱动在 openGauss 上执行 `SET ROLE` 会被拒绝。

openGauss 请用 `gsql` 手动导入 `db/migration-og/V1__baseline.sql`，见[信创与多数据库](/guide/xinchuang)。

### openGauss 6.0 默认认证 SCRAM 报错

```text
Invalid SCRAM client initialization
```

内置 PostgreSQL JDBC 驱动不兼容 openGauss 6.0 默认认证方式。

请前置 `org.opengauss:opengauss-jdbc:6.0.0` 并关 Flyway，见[信创与多数据库](/guide/xinchuang)。

### 缺少国产库或 MySQL 驱动

```text
Failed to load driver class ...
```

默认包只含 PostgreSQL 驱动；连接 MySQL、达梦、金仓、Oracle 或 SQL Server 须带对应 Profile 重新打包。

例如 `-Pmysql`、`-Pdameng`、`-Pkingbase`，完整命令见[信创与多数据库](/guide/xinchuang)。

## 管理后台提示

后端对 JSON、规则链、导出、IO 及上游异常统一收敛为友好提示，不直接返回内部堆栈或原始异常消息。

密码校验未通过时，提示会列出当前缺少的字符类别；`ParamService` 等校验异常统一走业务异常返回。

后端响应含 `msg` 时管理后台直接展示原文（401 除外）；无 `msg` 时按 HTTP 状态码映射如下：

| 管理后台提示 | 触发状态 | 处理方式 |
| --- | --- | --- |
| 未授权访问，请重新登录 | HTTP 401 | 重新登录；确认未跨标签页丢失 `sessionStorage` |
| 禁止访问该资源 | HTTP 403（无 `msg`） | 多为反向代理或网关拦截，核对网关访问策略 |
| 请求的资源不存在 | HTTP 404（无 `msg`） | 核对 `/api` 前缀重写与后端模块开关 |
| 服务器内部错误，请稍后重试 | HTTP 500（无 `msg`） | 查看后端日志与 `X-Trace-Id` |
| 网关错误 / 服务不可用 / 超时 | HTTP 502 / 503 / 504 | 检查后端进程存活、反代地址或调大代理超时 |
| 网络连接异常，请检查网络连接 | 无响应 | 核对网络连通性、后端端口与跨域配置 |

### WebSocket 握手失败（400 / 401 / 426）

```text
WebSocket connection failed
```

管理后台站内信走一次性票据握手（`POST /auth/ws-ticket`，300 秒有效），不再接受 URL `?token=` 参数。

若反代返回 400 或 426，请确认 Nginx `/api/` 已配置 `Upgrade` 与 `Connection` 头，见[生产部署与上线指南](/guide/production)。

## 没有找到你的报错

请继续查阅[常见问题](/guide/faq)，或附带版本号、操作系统与复现步骤到对应仓库提交 Issue。
