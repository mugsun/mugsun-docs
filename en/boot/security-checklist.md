# Security checklist (pre-launch)

Pair this page with the [Production Deployment & Go-Live](/en/guide/production) guide: run through every read-only check before opening traffic to the public internet.

Checkboxes save state in your current browser only and never modify live data.

## Before you begin

Replace `https://your-host` with your real domain. Requests routed through the admin console gateway use the `/api` prefix. Define a quick status-code alias:

```bash
alias CODE="curl -s -o /dev/null -w '%{http_code}\n'"
```

## Live MLPS 2.0 Level 3 compliance self-check

`1.0.0` exposes a live GB/T 22239-2019 (MLPS 2.0 Level 3) self-check endpoint (`SecurityComplianceController`) restricted to platform superadmins:

- [ ] Query the compliance report and verify all 6 controls are `PASS` with `overallStatus: "COMPLIANT"`

```bash
curl -s https://your-host/api/system/security/compliance-report \
  -H "Authorization: $SUPER_ADMIN_TOKEN" | jq '{overallStatus, score, controls: [.controls[] | {clause, status}]}'
```

It verifies live runtime status of concurrency-bounded Argon2id, RFC 6238 TOTP MFA, SM4-GCM + blind index, outbound SSRF blocking, `ProdHardeningGuard`, and `sys_oper_log` hash-chain signatures.

## Accounts, auth, and keys

- [ ] Non-default `MUGSUN_INIT_PASSWORD` is injected and the built-in `admin` password has been changed after first sign-in
  - Check presence without printing the value: `printenv MUGSUN_INIT_PASSWORD >/dev/null && echo set || echo MISSING`.
- [ ] Running with production profile: `SPRING_PROFILES_ACTIVE` includes `prod` and excludes `dev`, `test`, and `local`
  - Confirm `The following 1 profile is active: "prod"` in startup logs; see [Startup guards](/en/boot/configuration#startup-guards-and-exemption-switches).
- [ ] All five key classes have persistent or explicitly injected sources with no ephemeral warnings ([Keys and encryption](/en/boot/crypto-keys))
  - Confirm `MUGSUN_SM4_KEY` and SM2 transport keys are configured; set a separate `MUGSUN_SM4_INDEX_KEY` in production.
  - Ephemeral containers and multi-instance clusters must pin `MUGSUN_API_KEY` and the audit signing keypair:

```bash
grep -E "临时生成|自动生成的密钥|本地开发密钥文件|检测到容器环境" <logfile> \
  && echo CHECK || echo OK
```

- [ ] Platform superadmins and privileged operators have RFC 6238 TOTP MFA bound with recovery codes stored safely
- [ ] `mugsun.crypto.gm-enabled` stays `true` and zero `i-understand-...` exemption switches are active
  - Search deployment config and env vars for `i-understand` / `I_UNDERSTAND` (expect zero hits); see [Security and keys](/en/boot/configuration#security-and-keys).
- [ ] Mock social login and `mugsun.lab.seed-fronttest` are both disabled
  - Verify `data.mockEnabled` is `false` on `GET /api/auth/social/sources`, and no `fronttest` user exists.
- [ ] Self-registration stays `OFF` unless explicitly needed (default in `prod`)
  - Verify `data.registerMode` is `OFF` on `GET /api/auth/captcha/config?scene=login`; see [Self-registration](/en/boot/configuration#self-registration).

## Network, gateway, and open platform

- [ ] API documentation is disabled in production (enforced by `ProdHardeningGuard`)
  - Neither `CODE https://your-host/api/v3/api-docs` nor `CODE https://your-host/api/swagger-ui/index.html` returns `200`.
- [ ] Unauthenticated Actuator access allows only `health` and `info`
  - `CODE https://your-host/api/actuator/health` returns `200`; `/actuator/prometheus` and `/actuator/env` return `401` without login.
- [ ] Trusted proxies list only real proxy CIDRs (no `0.0.0.0/0` or overly broad private ranges)
  - Check `printenv MUGSUN_OPENAPI_TRUSTED_PROXIES` and verify Login Logs record real client egress IPs; see [Client IP and trusted proxies](/en/boot/open-api#client-ip-and-trusted-proxies).
- [ ] Open API request signing stays on (`mugsun.open-api.sign-required=true`)
  - Obtain a valid `$TOKEN` via [Make your first open API call](/en/boot/open-api#make-your-first-open-api-call) and verify an invalid signature returns `401`:

```bash
curl -s -w '\n%{http_code}\n' https://your-host/api/open/ping \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Timestamp: $(($(date +%s) * 1000))" \
  -H "X-Nonce: $(openssl rand -hex 16)" \
  -H "X-Sign: invalid"
```

- [ ] MCP Server (`POST /api/mcp`) rejects unauthenticated calls with `401` and grants `ai:mcp:invoke` only where required
  - Check: `CODE -X POST https://your-host/api/mcp -H 'Content-Type: application/json' -d '{"jsonrpc":"2.0","id":1,"method":"ping"}'` returns `401` (or `404` when AI is disabled).
- [ ] Every AI API key's IP allowlist lists only real caller CIDRs, and `MUGSUN_FRONT_URL` uses the real `https://` origin
- [ ] Behavioral captcha is enabled without relying solely on auxiliary types ([Behavioral captcha](/en/boot/captcha))
  - Verify `store=redis`, `show-code=false`, default repo assets replaced, and avoid enabling only `ROTATE` or `ICON_CLICK`.

## Data, attachments, and outbound requests

- [ ] Sensitive attachment permissions are restricted to needed roles ([Attachment permission codes](/en/boot/permissions#attachment-permission-codes))
  - Audit `sys:file:manage`, `sys:file:public`, and `sys:file:remove` in Role Management.
- [ ] Local storage directory is outside the Nginx web root and `/file/**` direct access is disabled in production
- [ ] Outbound allowlists contain only required internal hosts ([AI outbound allowlist](/en/boot/configuration#ai-outbound-allowlist))
  - Verify neither `mugsun.ai.outbound.allow-hosts` nor `mugsun.oss.outbound.allow-hosts` includes `*` or cloud metadata IPs.
- [ ] If AI is unused, `MUGSUN_AI_ENABLED=false` is set or the JAR is packaged with `-Pbasic,'!full'`
  - Verify `CODE https://your-host/api/system/ai/model/list` returns `404` when unauthenticated.

## Supply chain and analytics privacy

- [ ] Dependency and static scans pass (Trivy, Semgrep, SpotBugs + FindSecBugs, gitleaks) and `tika-core` is `>= 3.2.2`
  - Verify bundled version: `unzip -l mugsun-boot.jar | grep tika-core`.
- [ ] Session replay, response-body capture, and input masking follow [Privacy](/en/track/privacy#turning-on-masking-and-filtering)

## Reporting vulnerabilities

Report security issues privately following `SECURITY.md` in each repository or [mugsun/.github](https://github.com/mugsun/.github)—never open a public issue.

## Next steps

<div class="ms-cards">

- [Production Deployment & Go-Live](/en/guide/production) Recommended topology, JVM & pool tuning, health probes, and rollback flow.
- [Security & quality](/en/guide/security) Four-layer defense-in-depth, 100% security mutation testing, and OIDC supply-chain gates.
- [Configuration](/en/boot/configuration) Full reference for settings and exemption switches mentioned here.
- [Keys and encryption](/en/boot/crypto-keys) Five key classes and offline rotation walkthrough.

</div>
