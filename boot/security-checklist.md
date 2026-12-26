# 安全清单（上线前）

配合[生产部署与上线指南](/guide/production)使用：公网放量前逐项跑一遍只读自检，不会改动任何业务数据。

页面复选框支持本地勾选留痕，勾选状态仅保存在当前浏览器。

## 开始之前

将示例中的 `https://your-host` 替换为正式域名。经管理后台网关转发时接口带 `/api` 前缀，先定义一个状态码速查别名：

```bash
alias CODE="curl -s -o /dev/null -w '%{http_code}\n'"
```

## 等保 2.0 三级实时合规自检

`1.0.0` 内置等保 2.0 三级实时自检接口（`SecurityComplianceController`），仅平台超管可调用：

- [ ] 调用合规自检报告并确认 6 项控制全为 `PASS`、`overallStatus` 为 `COMPLIANT`

```bash
curl -s https://your-host/api/system/security/compliance-report \
  -H "Authorization: $SUPER_ADMIN_TOKEN" | jq '{overallStatus, score, controls: [.controls[] | {clause, status}]}'
```

接口实时核验 Argon2id、TOTP MFA、SM4-GCM 与盲索引、SSRF 拦截、`ProdHardeningGuard` 与审计链。

## 账号、认证与密钥

- [ ] 已注入非默认的 `MUGSUN_INIT_PASSWORD`，且内置 `admin` 首次登录后已改密
  - 检查注入状态：`printenv MUGSUN_INIT_PASSWORD >/dev/null && echo set || echo MISSING`。
- [ ] 已激活生产配置：`SPRING_PROFILES_ACTIVE` 包含 `prod` 且不含 `dev`、`test`、`local`
  - 核对启动日志含 `The following 1 profile is active: "prod"`，规则见[启动守卫](/boot/configuration#启动守卫与豁免开关)。
- [ ] 五类密钥均有持久化或显式注入来源，日志无临时密钥告警（[密钥与加密](/boot/crypto-keys)）
  - 确认已配 `MUGSUN_SM4_KEY`、SM2 传输密钥对，生产建议同时配独立 `MUGSUN_SM4_INDEX_KEY`。
  - 容器不挂卷或多实例部署必须固定 `MUGSUN_API_KEY` 与审计签名密钥对，自检日志：

```bash
grep -E "临时生成|自动生成的密钥|本地开发密钥文件|检测到容器环境" <日志文件> \
  && echo CHECK || echo OK
```

- [ ] 平台超管与高权限账号已绑定 RFC 6238 TOTP 双因素认证，并妥善保存一次性恢复码
- [ ] 国密开关 `mugsun.crypto.gm-enabled` 保持 `true`，且未启用任何 `i-understand-...` 豁免开关
  - 在部署配置与环境变量中检索 `i-understand` / `I_UNDERSTAND` 应无命中，见[安全与密钥](/boot/configuration#安全与密钥)。
- [ ] mock 社交登录与 `mugsun.lab.seed-fronttest` 均为关闭状态
  - 确认 `curl -s https://your-host/api/auth/social/sources` 的 `data.mockEnabled` 为 `false`，且用户表中无 `fronttest`。
- [ ] 不需要自助注册时保持 `OFF`（prod 默认）
  - 确认 `curl -s 'https://your-host/api/auth/captcha/config?scene=login'` 的 `data.registerMode` 为 `OFF`，详见[自助注册](/boot/configuration#自助注册)。

## 网络、网关与开放平台

- [ ] 生产接口文档已关闭（`ProdHardeningGuard` 强守卫）
  - `CODE https://your-host/api/v3/api-docs` 与 `CODE https://your-host/api/swagger-ui/index.html` 均不应返回 `200`。
- [ ] Actuator 未登录仅放行 `health` 与 `info`
  - `CODE https://your-host/api/actuator/health` 返回 `200`；`/actuator/prometheus` 与 `/actuator/env` 未登录返回 `401`。
- [ ] 可信代理仅填真实反代网段，未放宽为 `0.0.0.0/0` 或整段内网
  - 核对 `printenv MUGSUN_OPENAPI_TRUSTED_PROXIES`，登录后检查「登录日志」是否记录真实出口 IP，见[开放平台](/boot/open-api#客户端-ip-与可信代理)。
- [ ] 开放接口验签保持开启（`mugsun.open-api.sign-required=true`）
  - 按[调通第一个开放接口](/boot/open-api#调通第一个开放接口)获取有效 `$TOKEN` 后，故意发送错误签名应返回 `401`：

```bash
curl -s -w '\n%{http_code}\n' https://your-host/api/open/ping \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Timestamp: $(($(date +%s) * 1000))" \
  -H "X-Nonce: $(openssl rand -hex 16)" \
  -H "X-Sign: invalid"
```

- [ ] MCP Server（`POST /api/mcp`）未登录调用返回 `401`，且仅对必要凭据授予 `ai:mcp:invoke`
  - 未登录执行下面命令，应返回 `401`（关 AI 模块时为 `404`）：

```bash
CODE -X POST https://your-host/api/mcp -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"ping"}'
```
- [ ] 每把 AI 超级密钥的「允许 IP」仅填真实调用方网段，且 `MUGSUN_FRONT_URL` 为正式 `https://` 域名
- [ ] 行为验证码开启且未单独使用辅助题型（[行为验证码](/boot/captcha)）
  - 核对 `store=redis`、`show-code=false`，生产已替换仓库默认图片与词库，避免只启用 `ROTATE` 或 `ICON_CLICK`。

## 数据、附件与出站安全

- [ ] 附件高危权限仅授予必要角色（[附件权限码](/boot/permissions#附件权限码)）
  - 在「角色管理」逐项检查 `sys:file:manage`、`sys:file:public` 与 `sys:file:remove`。
- [ ] 本地文件目录不在 Nginx 静态根目录下，且生产已禁用 `/file/**` 匿名直出
- [ ] 出站白名单仅放行必需内网主机（[AI 出站白名单](/boot/configuration#ai-出站白名单)）
  - 核对 `ai.outbound.allow-hosts` 与 `oss.outbound.allow-hosts` 不含 `*` 或云元数据地址。
- [ ] 不使用 AI 模块时已设置 `MUGSUN_AI_ENABLED=false` 或按 `-Pbasic,'!full'` 裁剪打包
  - 确认未登录访问 `CODE https://your-host/api/system/ai/model/list` 返回 `404`。

## 供应链与埋点隐私

- [ ] Trivy、Semgrep、SpotBugs + FindSecBugs、gitleaks 扫描通过，且 `tika-core` ≥ `3.2.2`
  - 核对产物版本：`unzip -l mugsun-boot.jar | grep tika-core`。
- [ ] 埋点会话回放、响应体采集与输入遮罩符合[隐私与合规](/track/privacy#开启遮罩与过滤)

## 报告安全问题

如发现安全漏洞，请遵循各仓 `SECURITY.md` 或 [mugsun/.github](https://github.com/mugsun/.github) 中的私下披露流程，切勿公开提交 Issue。

## 下一步

<div class="ms-cards">

- [生产部署与上线指南](/guide/production) 推荐拓扑、JVM 与连接池调优、探针与备份回滚步骤。
- [安全与工程质量](/guide/security) 查看四层安全纵深、100% 核心变异测试与 OIDC 供应链门禁。
- [配置参考](/boot/configuration) 核对本页提及的全部配置项与豁免规则。
- [密钥与加密](/boot/crypto-keys) 查看五类密钥格式与离线轮换步骤。

</div>
