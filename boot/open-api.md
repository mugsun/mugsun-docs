# 开放平台

开放平台为外部服务、第三方应用与 AI Agent 提供独立凭据通道，无需借用管理后台登录会话。

按接入方选择对应凭据，所有渠道统一纳入租户隔离、限流、出站校验与审计日志：

| 凭据 / 通道 | 申请位置 | 作用与路径 |
| --- | --- | --- |
| OAuth 客户端 | 开放平台 → 客户端管理 | 换取访问令牌调用 `/open/**`，持有 `ai:mcp:invoke` 时也可调用 `/api/mcp` |
| API 密钥（AK/SK） | 开放平台 → API密钥 | 供 `/system/api-key/verify` 核对，或直接以请求头认证 `/api/mcp` |
| MCP Server | AI 中心 → MCP 管理 + API 密钥 / OAuth | 经 `POST /api/mcp` 对外暴露已启用的本租户 MCP 工具（JSON-RPC） |
| AI 密钥（`sk-` 开头） | AI 中心 → 超级密钥 | 调用 `/v1/models` 与 `/v1/chat/completions` OpenAI 兼容接口 |

![客户端管理页：每个客户端一行，列出授权类型、授权范围和令牌有效期](/screenshots/pc/open-platform-oauth-clients.png)

## 调通第一个开放接口

示例中的 `http://localhost:8080` 为本地后端地址，请按实际部署替换。

<div class="ms-steps">

### 新建客户端

用管理员登录管理后台，打开「开放平台 → 客户端管理」点「新建客户端」，勾选授权类型「客户端凭证」与授权范围 `user:read`。

保存后弹出「客户端密钥」窗口，`ClientSecret` 只展示这一次，请立刻复制并存入终端变量：

```bash
CLIENT_ID='<列表里的 ClientId>'
read -rs CLIENT_SECRET
```

### 取访问令牌

```bash
curl -s -X POST http://localhost:8080/oauth2/token \
  -u "$CLIENT_ID:$CLIENT_SECRET" \
  -d grant_type=client_credentials \
  -d scope=user:read
```

响应返回 `mo_` 开头的访问令牌，将其保存进 `TOKEN`：

```bash
TOKEN='<响应里的 access_token>'
```

### 带签名调用接口

开放接口默认校验 HMAC-SHA256 签名与防重放随机数，先算签名再发请求：

```bash
TS=$(($(date +%s) * 1000))
NONCE=$(openssl rand -hex 16)
SIGN=$(printf 'GET\n/open/user/list\n\n%s\n%s\n' "$TS" "$NONCE" \
  | openssl dgst -sha256 -hmac "$CLIENT_SECRET" | awk '{print $NF}')

curl -s http://localhost:8080/open/user/list \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Timestamp: $TS" -H "X-Nonce: $NONCE" -H "X-Sign: $SIGN"
```

返回的 `data` 为客户端所属租户下的用户（最多 20 条，仅含 `username` 与 `nickname`）。

</div>

重复发送最后一条请求会返回 401「重放请求（nonce 已使用）」，每次调用都必须换新的 `TS` 与 `NONCE`。

::: tip 浏览器内直接调试
打开管理后台「开放平台 → 接口调试」，填入 `ClientId` 与 `ClientSecret`，点击「获取令牌」即可自动签名调用。
:::

## 签名校验

`OpenApiSignService` 对每个 `/open/**` 请求校验三个请求头，并使用恒定时间比较防止时序侧信道：

| 请求头 | 说明 |
| --- | --- |
| `X-Timestamp` | 当前毫秒时间戳，与服务器时钟偏差不能超过 300 秒 |
| `X-Nonce` | 随机串，经 Redis `SETNX` 在 600 秒内防重放 |
| `X-Sign` | 以 `ClientSecret` 为密钥对六段基串计算的 HMAC-SHA256 十六进制串 |

签名基串由六段用 `\n` 拼接：方法、后端路径（不含反代剥离的 `/api`）、原始查询串、时间戳、随机数和请求体 SHA-256。

请求体为空时第六段为空串；哈希值使用十六进制小写。

带请求体的调用示例（`/open/echo` 要求 `user:write` 范围）：

```bash
BODY='{"demo":"hello"}'
BODY_HASH=$(printf '%s' "$BODY" | openssl dgst -sha256 | awk '{print $NF}')
TS=$(($(date +%s) * 1000))
NONCE=$(openssl rand -hex 16)
SIGN=$(printf 'POST\n/open/echo\n\n%s\n%s\n%s' "$TS" "$NONCE" "$BODY_HASH" \
  | openssl dgst -sha256 -hmac "$CLIENT_SECRET" | awk '{print $NF}')

curl -s -X POST http://localhost:8080/open/echo \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -H "X-Timestamp: $TS" -H "X-Nonce: $NONCE" -H "X-Sign: $SIGN" \
  -d "$BODY"
```

### 关闭验签

`mugsun.open-api.sign-required` 默认为 `true`。

在生产环境设为 `false` 时，`OpenApiSignProdGuard` 会直接拒绝启动。

确需在非开发环境下临时关闭，须同时配置豁免开关，并会在启动时打 WARN 日志（规则见[启动守卫与豁免开关](/boot/configuration#启动守卫与豁免开关)）：

```properties
mugsun.open-api.i-understand-unsigned-requests-are-insecure=true
```

## 请求被拒绝时

`OpenApiInterceptor` 按固定顺序逐级核验，并将每次放行与拒绝记入「开放平台 → 调用日志」：

| 阶段 | 状态码 | 典型原因 |
| --- | --- | --- |
| 令牌 | 401 | 令牌无效或已过期 |
| 签名 | 401 | 缺签名头、时间戳超窗、nonce 重放或验签失败 |
| 范围 | 403 | 令牌缺少接口 `@OpenScope` 要求的授权范围 |
| 租户 | 401 / 403 | 令牌所属租户已删除（401）、停用或过期（403） |

## 授权类型与授权码接入

| 授权类型 | `grant_type` | 适用场景 |
| --- | --- | --- |
| 客户端凭证 | `client_credentials` | 服务端对服务端直连，不发刷新令牌 |
| 授权码 | `authorization_code` | 第三方应用经用户同意后换取令牌，支持 PKCE `S256` |
| 刷新令牌 | `refresh_token` | 续期换新令牌并作废旧刷新令牌（有效 30 天） |

访问令牌以 `mo_` 开头（有效 60 秒至 30 天，默认 7200 秒），刷新令牌以 `mr_` 开头，授权码有效 300 秒且仅限使用一次。

<div class="ms-steps">

### 登记回调地址并跳转授权页

在客户端勾选「授权码」并填写回调地址，生成 PKCE 参数后引导访问 `/oauth2/authorize`：

```bash
VERIFIER=$(openssl rand -hex 32)
CHALLENGE=$(printf '%s' "$VERIFIER" | openssl dgst -sha256 -binary \
  | openssl base64 -A | tr '+/' '-_' | tr -d '=')
```

授权确认页地址取自 `MUGSUN_FRONT_URL`，用户同意后浏览器携 `code` 与 `state` 返回回调地址。

### 换取与刷新令牌

```bash
curl -s -X POST http://localhost:8080/oauth2/token \
  -u "$CLIENT_ID:$CLIENT_SECRET" \
  -d grant_type=authorization_code -d code="$CODE" \
  --data-urlencode redirect_uri="$REDIRECT_URI" -d code_verifier="$VERIFIER"

curl -s -X POST http://localhost:8080/oauth2/token \
  -u "$CLIENT_ID:$CLIENT_SECRET" \
  -d grant_type=refresh_token -d refresh_token="$REFRESH_TOKEN"
```

### 检查与吊销令牌

```bash
curl -s -X POST http://localhost:8080/oauth2/introspect -u "$CLIENT_ID:$CLIENT_SECRET" -d token="$TOKEN"
curl -s -X POST http://localhost:8080/oauth2/revoke -u "$CLIENT_ID:$CLIENT_SECRET" -d token="$TOKEN"
```

</div>

### 给客户端开通刷新令牌 {#enable-refresh}

管理后台新建表单默认提供客户端凭证与授权码两项；如需同时启用 `refresh_token`，可调用保存接口创建（令牌取法见[取得令牌](/boot/tutorial/first-api#取得令牌)）：

```bash
curl -s -X POST http://localhost:8080/system/oauth-client/save \
  -H "Authorization: $ADMIN_TOKEN" -H 'Content-Type: application/json' \
  -d '{"name":"示例应用","grantTypes":"authorization_code,refresh_token","scopes":"user:read","redirectUri":"https://app.example.com/callback"}'
```

## 新增开放接口

在控制器声明 `/open/` 前缀路径，并用 `@OpenScope` 指定授权范围：

```java
@RestController
@RequestMapping("/open/order")
public class OpenOrderController {

	private final OrderMapper orderMapper;

	public OpenOrderController(OrderMapper orderMapper) {
		this.orderMapper = orderMapper;
	}

	@GetMapping("/count")
	@OpenScope("order:read")
	public R<Long> count() {
		return R.data(orderMapper.selectCountByQuery(QueryWrapper.create()));
	}
}
```

`/open/` 下的接口自动生效令牌、签名与范围检查，并记录日志且按令牌租户隔离。

在控制器里可从请求属性 `oauthClientId` 读取调用方标识。

## API 密钥（AK/SK）

在「开放平台 → API密钥」点击「生成密钥」可创建 `AK` 前缀与 32 位 `SecretKey` 的密钥对（密钥仅生成时展示一次）。

![API 密钥页：每把密钥一行，列出作用域、可调用路径和到期时间](/screenshots/pc/open-platform-api-keys.png)

API 密钥既可供业务服务调 `/system/api-key/verify` 核验，也可直接认证 `/api/mcp`。

```bash
curl -s -X POST http://localhost:8080/system/api-key/verify \
  -H "Authorization: $ADMIN_TOKEN" -H 'Content-Type: application/json' \
  -d "{\"accessKey\":\"$AK\",\"secretKey\":\"$SK\",\"path\":\"/open/order/count\"}"
```

校验依次核对启停状态、有效期、路径白名单，再核对租户可用性与恒定时间密钥匹配。

每次校验无论成败，都会自动写入密钥调用记录。

## MCP Server（`/api/mcp`）

AI 模块启用时，`McpServerController` 在 `POST /api/mcp` 提供双向 MCP Server。

接口采用 Streamable-HTTP JSON-RPC 2.0，协议版本为 `2025-03-26`。

| JSON-RPC 方法 | 作用 |
| --- | --- |
| `initialize` | 握手并返回协议版本、`mugsun-boot-mcp` 服务信息与工具声明 |
| `ping` | 探活心跳，返回空对象 |
| `tools/list` | 仅列出当前租户下已启用（`status = 1`）的 `AiMcpTool` 清单 |
| `tools/call` | 校验归属与状态后经 `AiMcpBizService.invoke` 执行并写入等保审计链 |

所有 `/api/mcp` 请求均由 `McpAuthFilter` 前置拦截，执行五道安全护栏：

| 护栏 | 规则与错误码 |
| --- | --- |
| 双模式认证 | 支持 `X-API-Key` + `X-API-Secret`、`Authorization: ApiKey <ak>:<sk>`，或 OAuth2 `Authorization: Bearer <token>`；无效返 401（`-32001`） |
| 作用域校验 | 凭据必须包含 `ai:mcp:invoke`（或 `*`），缺失返 403（`-32003`） |
| 租户与套餐 | 自动绑定调用主体租户并在 `finally` 清理；拦截伪造 `X-Tenant-Id`，同步校验租户状态与 AI/MCP 套餐授权 |
| Bucket4j 限流 | 按主体独立令牌桶限流（`mugsun.ai.mcp.rate-limit-per-minute`，默认 60 次/分），超限返 429（`-32029`）与 `Retry-After: 60` |
| SSRF 与审计 | 远程工具调用经 `AiOutboundProperties` 出站防 SSRF 校验（见[AI 出站白名单](/boot/configuration#ai-出站白名单)）；每次 `tools/call` 经 `OperLogSink` 记入哈希链审计日志 |

调用示例（将凭证替换为含 `ai:mcp:invoke` 作用域的 API 密钥或 OAuth2 令牌）：

```bash
# 1. 握手与拉取本租户已启用工具清单
curl -s -X POST http://localhost:8080/api/mcp \
  -H 'Content-Type: application/json' \
  -H "X-API-Key: $AK" -H "X-API-Secret: $SK" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

# 2. 调用指定 MCP 工具
curl -s -X POST http://localhost:8080/api/mcp \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"demo-tool","arguments":{"q":"ping"}}}'
```

::: details 关于旧路径 /sse 与 /mcp
Spring AI 原生 MCP 自动配置已在 Maven Enforcer 禁用，未鉴权的 `/sse` 与 `/mcp` 保持 404。

外部 AI 客户端请统一接入受 `McpAuthFilter` 保护的 `POST /api/mcp`；AI 模块停用时返回 404（`-32004`）。
:::

## AI 密钥（OpenAI 兼容接口）

AI 密钥以 `sk-` 开头，在「AI 中心 → 超级密钥」创建，用于调用 `/v1/models` 与 `/v1/chat/completions`。

对话接口仅支持同步补全，传入 `"stream": true` 会返回错误。

```bash
read -rs AI_KEY
curl -s http://localhost:8080/v1/chat/completions \
  -H "Authorization: Bearer $AI_KEY" -H 'Content-Type: application/json' \
  -d '{"messages":[{"role":"user","content":"你好"}]}'
```

每次调用自动计入租户配额并在「AI 中心 → 账单记录」留痕；模块停用时不可用，见[可选模块](/guide/architecture#可选模块)。

AI 密钥支持每把独立的「允许 IP」与「限流/分钟」（进程内自然分钟计数，0 或留空为不限）：

| 允许 IP 写法 | 匹配规则 |
| --- | --- |
| 留空或 `*` | 放行任意 IPv4 与 IPv6 |
| `203.0.113.10` / `10.0.0.0/8` / `2001:db8::/32` | 单个地址或 IPv4/IPv6 CIDR 网段（不解析域名） |
| `0.0.0.0/0` / `::/0` | 仅放行全部 IPv4 或全部 IPv6 |
| `10.1.2.*` / `10.1.*` / `10.*` | 兼容通配写法，自动换算为 `/24`、`/16`、`/8` |

## 客户端 IP 与可信代理

`ClientIpResolver` 默认只信对端 `remoteAddr`，不信 `X-Forwarded-For` 与 `X-Real-IP`。

这样调用方无法靠伪造请求头绕过 IP 白名单。

部署在反向代理后，须在 `MUGSUN_OPENAPI_TRUSTED_PROXIES` 声明代理 CIDR。

对应的配置键为 `mugsun.openapi.trusted-proxies`：

```bash
# 只填写反代自身地址或网段，逗号分隔
MUGSUN_OPENAPI_TRUSTED_PROXIES=172.30.88.10/32,::1/128
```

`remoteAddr` 命中可信代理时，从 `X-Forwarded-For` 右往左取首个非代理合法 IP。

遍历中遇到非法地址段时立即停止，回退为 `remoteAddr`。

::: warning 禁止把宽网段设为可信代理
切勿把 `0.0.0.0/0` 写入可信代理，否则等同于无条件信任任意伪造的 `X-Forwarded-For`。
:::

开放平台调用日志、MCP 审计日志、API 密钥记录与 AI 密钥白名单账单均统一通过 `ClientIpResolver` 获取客户端 IP。

## 下一步

<div class="ms-cards">

- [安全清单](/boot/security-checklist) 核对可信代理、验签守卫与出站白名单。
- [配置参考](/boot/configuration) 查阅本页涉及的全部环境变量与配置键。
- [权限与附件](/boot/permissions) 了解管理后台内部接口的权限与上传规则。

</div>
