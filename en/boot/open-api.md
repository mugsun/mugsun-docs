# Open API

The Open Platform gives external services, third-party apps, and AI agents dedicated machine credentials—never sharing admin console user sessions.

Choose the channel matching your caller; every route enforces tenant isolation, rate limits, outbound checks, and audit logging:

| Credential / channel | Where to create | Endpoints & purpose |
| --- | --- | --- |
| OAuth2 client | Open Platform -> OAuth Clients | Exchange for Bearer tokens on `/open/**`, or `/api/mcp` with `ai:mcp:invoke` |
| API key (AK/SK) | Open Platform -> API Keys | Verify via `/system/api-key/verify`, or authenticate directly on `/api/mcp` |
| MCP Server | AI Center -> MCP Tools + API Key / OAuth | Expose enabled tenant MCP tools over `POST /api/mcp` (JSON-RPC) |
| AI key (`sk-` prefix) | AI Center -> Super Keys | Call OpenAI-compatible `/v1/models` and `/v1/chat/completions` |

![OAuth clients page listing each client with its grant types, scopes, and token TTL](/screenshots/pc/open-platform-oauth-clients.png)

## Make your first open API call

Replace `http://localhost:8080` with your backend URL if different.

<div class="ms-steps">

### Create a client

Sign in as an admin, open **Open Platform -> OAuth Clients**, click **New Client**, check **Client Credentials**, and add scope `user:read`.

After saving, the client secret dialog appears once. Copy `ClientSecret` right away and store both values in your shell:

```bash
CLIENT_ID='<ClientId from the list>'
read -rs CLIENT_SECRET
```

### Request an access token

```bash
curl -s -X POST http://localhost:8080/oauth2/token \
  -u "$CLIENT_ID:$CLIENT_SECRET" \
  -d grant_type=client_credentials \
  -d scope=user:read
```

Store the returned `mo_`-prefixed `access_token` in `TOKEN`:

```bash
TOKEN='<access_token from response>'
```

### Call a signed endpoint

Open endpoints require HMAC-SHA256 signing and nonce replay protection by default:

```bash
TS=$(($(date +%s) * 1000))
NONCE=$(openssl rand -hex 16)
SIGN=$(printf 'GET\n/open/user/list\n\n%s\n%s\n' "$TS" "$NONCE" \
  | openssl dgst -sha256 -hmac "$CLIENT_SECRET" | awk '{print $NF}')

curl -s http://localhost:8080/open/user/list \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Timestamp: $TS" -H "X-Nonce: $NONCE" -H "X-Sign: $SIGN"
```

`data` contains up to 20 users belonging to the client's tenant, exposing only `username` and `nickname`.

</div>

Replaying the last request returns HTTP 401 (nonce already used). Generate a fresh `TS` and `NONCE` for every call.

::: tip Test directly in the browser
Open **Open Platform -> API Debugger** in the admin console, paste `ClientId` and `ClientSecret`, fetch a token, and invoke endpoints with automatic signing.
:::

## Request signing

`OpenApiSignService` validates three headers on every `/open/**` request using constant-time digest comparison:

| Header | Description |
| --- | --- |
| `X-Timestamp` | Current Unix time in milliseconds, within 300 seconds of server time |
| `X-Nonce` | Random string deduplicated in Redis (`SETNX`) for 600 seconds |
| `X-Sign` | Hex HMAC-SHA256 of the six-line signing string using `ClientSecret` |

Join six lines with `\n`: HTTP method, backend request path (excluding stripped proxy prefixes such as `/api`), raw query string, `X-Timestamp`, `X-Nonce`, and lowercase hex SHA-256 of the body (empty string if no body).

Example with a JSON body (`/open/echo` requires scope `user:write`):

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

### Disabling signing

`mugsun.open-api.sign-required` defaults to `true`. Setting it to `false` in production causes `OpenApiSignProdGuard` to abort startup.

If you must disable signing outside `dev`, add the explicit exemption switch, which logs a startup `WARN` (see [Startup guards and exemption switches](/en/boot/configuration#startup-guards-and-exemption-switches)):

```properties
mugsun.open-api.i-understand-unsigned-requests-are-insecure=true
```

## When a request is rejected

`OpenApiInterceptor` evaluates checks in strict order and records every allowed or rejected call under **Open Platform -> Call Logs**:

| Stage | Status | Typical reason |
| --- | --- | --- |
| Token | 401 | Token invalid or expired |
| Signature | 401 | Missing headers, clock skew > 300s, replayed nonce, or invalid HMAC |
| Scope | 403 | Token lacks the scope required by `@OpenScope` |
| Tenant | 401 / 403 | Token's tenant deleted (401), disabled, or expired (403) |

## Grant types and authorization code flow

| Grant | `grant_type` | When to use |
| --- | --- | --- |
| Client credentials | `client_credentials` | Server-to-server integration; issues no refresh token |
| Authorization code | `authorization_code` | Third-party app acting after user consent; supports PKCE `S256` |
| Refresh token | `refresh_token` | Rotates access and refresh tokens (30-day TTL, old refresh invalidated) |

Access tokens start with `mo_` (60s–30d, default 7200s), refresh tokens start with `mr_`, and authorization codes last 300 seconds for one-time use.

<div class="ms-steps">

### Register callback URI and redirect user

Enable **Authorization Code** on the client, register the exact `redirect_uri`, generate a PKCE pair, and send the browser to `/oauth2/authorize`:

```bash
VERIFIER=$(openssl rand -hex 32)
CHALLENGE=$(printf '%s' "$VERIFIER" | openssl dgst -sha256 -binary \
  | openssl base64 -A | tr '+/' '-_' | tr -d '=')
```

The consent screen URL comes from `MUGSUN_FRONT_URL`. After approval, the browser returns to `redirect_uri` with `code` and `state`.

### Exchange and refresh tokens

```bash
curl -s -X POST http://localhost:8080/oauth2/token \
  -u "$CLIENT_ID:$CLIENT_SECRET" \
  -d grant_type=authorization_code -d code="$CODE" \
  --data-urlencode redirect_uri="$REDIRECT_URI" -d code_verifier="$VERIFIER"

curl -s -X POST http://localhost:8080/oauth2/token \
  -u "$CLIENT_ID:$CLIENT_SECRET" \
  -d grant_type=refresh_token -d refresh_token="$REFRESH_TOKEN"
```

### Introspect and revoke tokens

```bash
curl -s -X POST http://localhost:8080/oauth2/introspect -u "$CLIENT_ID:$CLIENT_SECRET" -d token="$TOKEN"
curl -s -X POST http://localhost:8080/oauth2/revoke -u "$CLIENT_ID:$CLIENT_SECRET" -d token="$TOKEN"
```

</div>

### Enable refresh tokens for a client {#enable-refresh}

The admin console form exposes Client Credentials and Authorization Code by default. To include `refresh_token`, save the client via API (see [Get a token](/en/boot/tutorial/first-api#get-a-token)):

```bash
curl -s -X POST http://localhost:8080/system/oauth-client/save \
  -H "Authorization: $ADMIN_TOKEN" -H 'Content-Type: application/json' \
  -d '{"name":"Sample App","grantTypes":"authorization_code,refresh_token","scopes":"user:read","redirectUri":"https://app.example.com/callback"}'
```

## Adding an open endpoint

Map a controller under `/open/` and declare the required scope with `@OpenScope`:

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

Endpoints under `/open/` automatically gain token, signature, scope, audit-log, and token-tenant isolation checks. Read the caller's client ID from request attribute `oauthClientId`.

## API keys (AK/SK)

Under **Open Platform -> API Keys**, click **Generate Key** to create an `AK`-prefixed AccessKey and 32-character SecretKey (shown once at creation).

![API keys page listing each key with its scopes, allowed paths, and expiry](/screenshots/pc/open-platform-api-keys.png)

API keys serve two purposes: validating credentials via `/system/api-key/verify` from your own services, or authenticating directly against `/api/mcp`.

```bash
curl -s -X POST http://localhost:8080/system/api-key/verify \
  -H "Authorization: $ADMIN_TOKEN" -H 'Content-Type: application/json' \
  -d "{\"accessKey\":\"$AK\",\"secretKey\":\"$SK\",\"path\":\"/open/order/count\"}"
```

Verification checks enabled status, expiry, path allowlist, tenant status, and constant-time secret comparison, recording every check in the key's call log.

## MCP Server (`/api/mcp`)

When the AI module is active, `McpServerController` exposes a live Streamable-HTTP JSON-RPC 2.0 MCP Server at `POST /api/mcp` (protocol version `2025-03-26`).

| JSON-RPC method | Behavior |
| --- | --- |
| `initialize` | Handshake returning protocol version, `mugsun-boot-mcp` server info, and tool capabilities |
| `ping` | Health ping returning an empty object |
| `tools/list` | Lists only enabled (`status = 1`) `AiMcpTool` entries belonging to the caller's tenant |
| `tools/call` | Verifies tenant ownership and status, invokes `AiMcpBizService.invoke`, and logs to the audit chain |

Every `/api/mcp` call passes through `McpAuthFilter` with five layers of protection:

| Guard | Rules & status codes |
| --- | --- |
| Dual auth | Accepts `X-API-Key` + `X-API-Secret`, `Authorization: ApiKey <ak>:<sk>`, or OAuth2 `Authorization: Bearer <token>`; invalid returns 401 (`-32001`) |
| Scope check | Credential must carry `ai:mcp:invoke` (or `*`); missing returns 403 (`-32003`) |
| Tenant & plan | Binds `TenantContext` per request (cleared in `finally`), blocks spoofed `X-Tenant-Id`, and checks tenant health + AI/MCP plan via `TenantValidator.validateForPath` |
| Bucket4j rate limit | Per-principal token bucket (`mugsun.ai.mcp.rate-limit-per-minute`, default 60/min); excess returns 429 (`-32029`) + `Retry-After: 60` |
| SSRF & audit chain | Remote tool calls pass `AiOutboundProperties` SSRF validation (see [AI outbound allowlist](/en/boot/configuration#ai-outbound-allowlist)); every `tools/call` writes an async entry via `OperLogSink` into the hash-chained audit log |

Example requests (using an API key or OAuth2 token granted `ai:mcp:invoke`):

```bash
# 1. List enabled MCP tools for the caller's tenant
curl -s -X POST http://localhost:8080/api/mcp \
  -H 'Content-Type: application/json' \
  -H "X-API-Key: $AK" -H "X-API-Secret: $SK" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

# 2. Invoke a tool by name
curl -s -X POST http://localhost:8080/api/mcp \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"demo-tool","arguments":{"q":"ping"}}}'
```

::: details Legacy /sse and /mcp endpoints
Spring AI's default MCP auto-configuration is banned by Maven Enforcer so unauthenticated `/sse` and `/mcp` paths stay 404. External MCP clients should connect exclusively to `POST /api/mcp`. When the AI module is disabled, `/api/mcp` returns 404 (`-32004`).
:::

## AI keys (OpenAI-compatible endpoints)

AI keys start with `sk-` and are created under **AI Center -> Super Keys** for calling `GET /v1/models` and `POST /v1/chat/completions` (synchronous completion only; `stream: true` is rejected).

```bash
read -rs AI_KEY
curl -s http://localhost:8080/v1/chat/completions \
  -H "Authorization: Bearer $AI_KEY" -H 'Content-Type: application/json' \
  -d '{"messages":[{"role":"user","content":"Hello"}]}'
```

Every call deducts from the tenant quota and writes a row under **AI Center -> Billing**. These endpoints are unavailable when the AI module is disabled (see [Two layers of module switches](/en/guide/architecture#two-layers-of-module-switches)).

Each AI key supports its own IP allowlist and per-minute rate limit (in-memory per instance; 0 or blank means unlimited):

| Allowlist pattern | Matching behavior |
| --- | --- |
| Blank or `*` | Allows any IPv4 or IPv6 address |
| `203.0.113.10`, `10.0.0.0/8`, `2001:db8::/32` | Single literal IP or IPv4/IPv6 CIDR (no DNS lookups) |
| `0.0.0.0/0` or `::/0` | Allows all IPv4 only, or all IPv6 only |
| `10.1.2.*`, `10.1.*`, `10.*` | Legacy wildcard notation converted to `/24`, `/16`, `/8` |

## Client IP and trusted proxies

`ClientIpResolver` uses the TCP peer address (`remoteAddr`) by default and ignores `X-Forwarded-For` and `X-Real-IP` so callers cannot spoof allowlists.

Behind a reverse proxy or load balancer, declare the proxy CIDRs via `MUGSUN_OPENAPI_TRUSTED_PROXIES` (`mugsun.openapi.trusted-proxies`):

```bash
# List only your reverse proxy addresses or CIDRs, comma-separated
MUGSUN_OPENAPI_TRUSTED_PROXIES=172.30.88.10/32,::1/128
```

When `remoteAddr` matches a trusted CIDR, the resolver scans `X-Forwarded-For` from right to left and returns the first valid IP outside the trusted list; any malformed hop falls back to `remoteAddr`.

::: warning Never trust broad CIDRs
Never place `0.0.0.0/0` in `MUGSUN_OPENAPI_TRUSTED_PROXIES`, or callers can spoof `X-Forwarded-For` freely.
:::

Open API call logs, MCP audit logs, API key verification logs, and AI key allowlist/billing records all resolve client IPs through `ClientIpResolver`.

## Next steps

<div class="ms-cards">

- [Security checklist](/en/boot/security-checklist) Verify trusted proxies, signing guards, and outbound allowlists before launch.
- [Configuration](/en/boot/configuration) Reference all environment variables and property keys from this page.
- [Permissions & attachments](/en/boot/permissions) Review internal admin-console permissions and upload rules.

</div>
