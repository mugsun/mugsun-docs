---
title: 安全与工程质量
description: mugsun 1.0.0 的国密加密、认证隔离、等保三级自检、变异测试与供应链门禁。
---

# 安全与工程质量

很多系统只在验收前临时补安全配置，往往漏掉密文检索、越权隔离或弱默认口令。

mugsun 1.0.0 从启动守卫到 CI 门禁默认采用失败关闭（fail-closed）策略，不留静默降级漏洞。

<SecurityDefenseDiagram />

## 国密算法与数据加密

传统落库加密常陷入两难：用 ECB 容易暴露明文规律，用随机 IV 又会让手机号与身份证查不到。

mugsun 1.0.0 统一采用 GM/T 国密规范（BouncyCastle 与 Hutool），全链路落库改用 SM4-GCM 认证加密。

需要等值或模糊检索的敏感列叠加 HMAC-SM3 盲索引，兼顾防篡改与毫秒级检索；口令哈希由并发受控 Argon2id 防止虚拟线程 OOM。

| 场景 | 算法与实现类 | 保护细节 |
| --- | --- | --- |
| 密码与敏感传输 | SM2（`Sm2Util`、`GmCryptoConfig`） | 登录、改密与注册密文提交，`prod` 缺密钥拒绝启动 |
| 落库字段与接口加密 | SM4-GCM（`Sm4Util`、`Sm4GcmTypeHandler`） | 全量加密列写入认证密文（12B IV + 16B Tag），读取兼容旧数据 |
| 密文检索盲索引 | HMAC-SM3（`BlindIndexService`） | `@SearchableField` 支持 `phone`、`id_card` 精确与 3-gram 检索 |
| 通用摘要 | SM3（`GmDigestUtil`） | 审计链与摘要默认走 SM3；关国密时退回 SHA-256 |
| 口令单向哈希 | Argon2id（`KdfBoundedPasswordEncoder`） | OWASP 参数加公平信号量防虚拟线程 OOM，登录自动升级旧 BCrypt |

密钥生成脚本、环境变量格式与轮换迁移步骤见[密钥与加密](/boot/crypto-keys)。

## 认证、权限与三模式多租户

SaaS 初期可用共享表降本，大客户进场又常要求独立 Schema 或独享库——mugsun 在同一套业务代码下支持三档租户隔离平滑升级。

所有鉴权、租户上下文与 `@DataScope` 行级过滤都在服务端强制拦截，缺少上下文直接拒绝而非放行全部数据。

<AuthFlowDiagram />

| 防线 | 核心机制 | 详细文档 |
| --- | --- | --- |
| 会话与登录防护 | Sa-Token、行为验证码、登录锁定、`PlaintextPasswordTlsGate` | [在线会话](/boot/features/session) |
| 多因素认证（MFA） | RFC 6238 TOTP（`TotpService`），密钥 SM4-GCM 加密，恢复码 Argon2id 存储 | [在线会话](/boot/features/session) |
| 角色与接口权限 | `@SaCheckPermission`、`@SaCheckRole` 与 `sys_api_scope` 路径白名单 | [权限与附件](/boot/permissions) |
| 行级数据权限 | `@DataScope` 六级规则，无部门或无角色默认不返回数据 | [数据权限](/boot/datascope/) |
| 三模式多租户 | 共享表 `tenant_id`、独立 Schema 与独立数据库三档隔离 | [多租户](/boot/tenant/) |
| 开放平台与 MCP | OAuth2（含 PKCE）、API Key 验签、防重放与 `McpAuthFilter` 鉴权 | [开放平台](/boot/open-api) |
| 出站与动态限流 | `OutboundUrlValidator` 防 SSRF，Bucket4j 四维动态限流集群同步 | [动态限流](/boot/features/rate-limit) |

## 防篡改审计哈希链与等保自检

数据库管理员也能改普通日志表，等保审计时很难自证清白。`OperationLogService` 在写入期即把操作日志串成加密哈希链：

![操作日志哈希链验真弹窗，逐条校验 SM3 链与 SM2 签名](/screenshots/features/log-oper-verify.png)

- 每条记录计算 `record_hash = SM3(业务字段 || prev_hash)`，并用独立 SM2 审计密钥签名。
- 六方言 `V19` 新增 `sys_oper_log_tenant_chain`，按租户独立持行锁与截断锚点，消除全局单行锁竞争。
- 支持全局与单租户独立验链定位篡改，PG 5 表月分区清理时自动保全各租户最新链锚点。
- `SecurityComplianceService` 对照等保 2.0 三级（GB/T 22239-2019）输出实时合规自检报告。

微服务版另提供 Zero-Trust 2.0 防线，强化内部与入口安全。

具体含 `/inner/**` 双向 HMAC 与 Nonce 防重放、网关 WS 校验及 Cell 严格隔离。

自检项覆盖生产守卫 `ProdHardeningGuard`、Argon2id、SM4-GCM、TOTP、SSRF 拦截与审计链状态。

::: tip 生产上线自检
开放公网前，建议按[上线安全清单](/boot/security-checklist)逐项执行只读验证命令。
:::

## 工程质量与供应链硬门禁

行覆盖率高不代表测试真的会报错——把鉴权条件取反还能绿灯的测试毫无意义。

因此 mugsun 对 13 个核心安全类执行 **100% PITest 变异测试**，并配合 103 页零绕过真实浏览器 E2E 与供应链签名兜底：

| 门禁类型 | 工具与标准 | 实测结果 |
| --- | --- | --- |
| 后端单元测试 | JUnit 5 + jqwik 属性测试 | `mugsun-boot` 2,043 用例与 `mugsun-cloud` 1,622 用例全绿 |
| 核心安全变异测试 | PITest（安全核心类 + 网关/RPC/Common） | **100%** 变异覆盖率（`boot` 551/551、`cloud` 424/424） |
| 前端核心变异测试 | StrykerJS（`http/*`、`modules/cloud/api.ts`） | **90%** 熔断门禁（实测 `94.64%`），上次实测 3083 项单测，当前有 218 个测试文件 |
| 静态安全扫描 | SpotBugs + FindSecBugs + Semgrep SAST | `failOnError=true`，零告警阻断合并 |
| 依赖与镜像安全 | Trivy + OSV-Scanner + Gitleaks | 0 Critical CVE，0 硬编码密钥 |
| 供应链溯源 | CycloneDX SBOM + Sigstore OIDC Attestation | 构建产物随 CI 自动签名存证 |
| 全页面真 UI 验收 | 无头 Chrome Playwright（零绕过） | **103 / 103** 页满分通过，978 次真实点击，6/6 反作弊金丝雀通过 |
| 前端交付加固 | 非 root Nginx（`uid=101`）+ CSP E2E | 构建产物 0 `.map`、0 `eval` |
| 巡检健康度 | 自动化健康巡检面板 `HEALTH_BOARD` | `P0 = 0`、`P1 = 0`、`P2 = 0` |

## 下一步

<div class="ms-cards">

- [生产部署与上线指南](/guide/production) 生产拓扑、密钥生成脚本、探针与可勾选上线清单。
- [安全清单（上线前）](/boot/security-checklist) 逐项可执行只读验证命令，勾选状态自动保存在本地。
- [密钥与加密](/boot/crypto-keys) 查看 SM2、SM4-GCM、盲索引与 Argon2id 的配置和迁移细节。
- [信创与多数据库](/guide/xinchuang) 查看国密算法与国产操作系统、JDK、数据库的协同验证。

</div>
