---
title: Boot 与 Cloud 架构护栏
description: 核对 Boot 与 Cloud 的路由与鉴权策略，运行双端契约测试，了解迁移、事务、脱敏、RPC 回签、缓存与会话隔离。
---

# Boot 与 Cloud 架构护栏

从 [Boot](/boot/) 切换到 [Cloud](/cloud/) 时，管理后台和移动端沿用同一套接口契约，切换后须重新建立会话。

切换前，先核对源码中的路由与策略，再用运行中的两套服务验证实际响应。

## 1. 验证两端的接口与事务行为 {#parity}

### 静态检查

在 `mugsun-cloud` 根目录运行以下命令。脚本默认读取同级的 `mugsun-boot`。

```bash
python3 -B scripts/check_boot_cloud_drift.py
```

脚本对比 `/auth/` 和 `/app/` 下可解析的路由、访问策略与公开路径。三项的未声明差异均为 0。

| 检查项 | 两端一致的条目 |
| --- | --- |
| HTTP 路由 | 56/56 |
| 访问策略 | 57/57 |
| 公开路径 | 49/49 |

完整报告还会列出类、服务和未解析的映射。即使上表三项全部一致，这些差异仍可能使静态检查返回 `drift`。

### 运行时对拍

在 `mugsun-app` 根目录使用 Node.js 22.15.0 或更高版本。直连时填写服务根地址，经代理时保留所需的 `/api` 前缀。

```bash
npm run check:parity -- --boot "${BOOT_URL}" --cloud "${CLOUD_URL}" --strict
```

该命令调用 `scripts/e2e/boot-cloud-parity.mjs --strict`。两端都要能用测试账号登录，缺失或跳过必测用例会失败。

让脚本分别登录两端以取得刷新凭据。仅提供现成的访问令牌无法验证五路并发刷新。

| 入口 | 对拍内容 |
| --- | --- |
| HTTP | 比较状态码、业务码、响应结构与鉴权结果，检查用户权限、并发刷新与退出 |
| WebSocket | 在 `/ws/message` 验证有效票据可建立连接，重放同一票据会被拒绝 |

若代理剥离 `/api`，客户端连接 `/api/ws/message`。切换移动端 `baseUrl` 时更新 HTTP 和 WebSocket 地址。

### 数据库迁移与事务

两端只追加更高版本的迁移，已发布的脚本保持不变。主库与追踪库分别按自己的版本序列升级。

| 部署方式 | 六种主库方言 | 追踪库（PostgreSQL、MySQL） |
| --- | --- | --- |
| Boot | `V21` | `T7` |
| Cloud | 各相关服务的 `V3` | `T7` |

六种方言为 PostgreSQL、MySQL、Oracle、SQL Server、达梦和 openGauss。

[mugsun-core](/core/) 的 `mugsun-starter-tx` 提供 `FlexTransactionSupport`，识别当前事务。

它将 MyBatis-Flex 的 `FlexTransactionManager` 与 Spring TX 事务同步机制衔接。

Outbox 写入与业务变更共用事务，幂等消费者的处理记录也与本次业务写入一起提交或回滚。

## 2. 在 JSON 输出时脱敏 {#masking}

若查询时把掩码写回实体，更新昵称也可能把掩码当作新手机号存入数据库。两端将存储加密和响应脱敏分开处理。

| 边界 | 生效机制 | 结果 |
| --- | --- | --- |
| ORM 读写 | `Sm4GcmTypeHandler` 写入时加密，读取时解密 | 数据库存储密文，业务代码可使用原值 |
| JSON 输出 | Jackson 3（`tools.jackson.*`）序列化器处理 `@MaskField` | 按权限输出，序列化不改写实体 |

`phone`、`idCard` 和 `email` 默认受保护。无法确认明文权限或找不到脱敏规则时，响应不会回退到原值。

- `ContactMask` 处理联系方式。登录日志中的手机号即使用作用户名，也会脱敏。
- `NotifyRecordVO` 按渠道处理收件人。短信遮盖手机号，邮件遮盖邮箱，正文和错误信息中的同一联系方式也会被替换。

可用低权限账号读取资料并修改昵称，再由授权账号核对原值。存储细节见[安全与工程质量](/guide/security)。

## 3. 检查路由策略与内部 RPC 回签 {#policy}

### Web 鉴权与租户隔离

两端纳入对比的 Web `/auth/**` 策略全部一致（16/16）。

`EndpointSecurityPolicies` 按 HTTP 方法和路径声明访问条件。

`LoginPublicPaths` 只放行明确列出的免登录入口。`TenantGuardInterceptor` 覆盖以下三个路径范围。

| 路径范围 | 示例 | 检查内容 |
| --- | --- | --- |
| `/auth/**` | `GET /auth/info` | 验证 Web 登录会话与租户 |
| `/system/**` | `/system/user/page` | 校验管理操作所属租户 |
| `/app/**` | `GET /app/auth/me` | 验证移动端登录会话与租户 |

免登录入口仍可有独立校验。例如，`POST /app/auth/refresh` 必须验证刷新凭据。

### Cloud 内部 RPC

`InnerRequestFilter` 对所有 `2xx` 响应和带业务标记的 `422` 响应回签。签名涵盖状态码和响应体，包括 `204` 的空响应体。

调用方的 `MugsunZeroTrustSigningInterceptor` 在反序列化前验签。应回签的响应若缺少签名或验签失败，调用立即失败。

## 4. 限制本地缓存并同步失效 {#cache}

`mugsun-core` 的 `BoundedLocalCache` 用 Caffeine 实现 L1 缓存。容量上限约束键数量，TTL 限制存活时间。

例如，按租户和字典编码区分缓存键，可以隔离不同租户的同名数据。只给 Redis 设置过期时间无法限制进程内的缓存大小。

多实例部署通过 Redis Pub/Sub 广播失效通知，其他实例收到通知后清除对应的本地条目。

Boot 与 Cloud 的 CI 都运行 `NoUnboundedCacheMapTest`，拦截新增的无界缓存映射。

验证时写入超过容量的不同键，等待淘汰后检查条目数。再从另一实例更新数据，确认本地缓存失效并重新加载。

## 5. 用 SessionScope 管理会话资源 {#session}

`mugsun-pc` 与 `mugsun-app` 在异步操作启动时捕获当前 `SessionScope`。会话切换后，旧任务不能再向新会话写入结果。

| 客户端 | 作用域标识 | 统一管理的资源 |
| --- | --- | --- |
| [管理后台](/pc/) | `epoch`、`tenantId` | KeepAlive、HTTP 取消与缓存、空闲检测、跨标签页同步 |
| [移动端](/app/) | `sessionVersion`、`tenantId`、`origin` | 认证、HTTP 刷新与缓存、队列、草稿、字典 |

后台用 `AbortController` 取消请求，移动端用 `onAbort` 注册取消回调。两端用 `registerDisposer` 登记清理操作。

无法取消的任务仅在 `isCurrent()` 为真时写回结果。正常轮换令牌时保留当前作用域。

可在 Boot 的刷新请求返回前切到 Cloud。即使租户编号相同，旧响应也不能恢复登录，旧队列中的操作不能发往新地址。

## 6. 分阶段提取共享领域契约（RFC） {#domain}

两端目前分别维护 `com.mugsun.boot.*` 与 `com.mugsun.cloud.*`。

提案按领域逐步提取纯 Java 模块，统一放在 `com.mugsun.domain.*` 下。

1. **记录现有行为**。选一个领域，整理请求、预期响应和拒绝访问时的错误码。先让两端独立通过同一组契约测试。
2. **提取稳定类型**。迁移值对象、DTO 和错误码。保留两端各自的映射器，逐项核对 JSON 字段、空值与错误语义。
3. **共享策略描述**。将鉴权策略描述与对拍样例纳入同一版本管理。两端分别适配，待静态检查与运行时对拍通过后再移除重复定义。

共享模块不得依赖 Boot 实体、ORM、Cloud 网关、RPC 或服务发现。对拍样例只供测试使用，部署与存储仍由各自的适配层负责。

每次只迁移一个领域。若契约发生偏差，保留原适配器并回退该模块版本。部署边界见[架构](/guide/architecture)。
