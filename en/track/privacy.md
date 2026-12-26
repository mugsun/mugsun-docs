# Privacy

This page documents the exact collection and redaction guarantees of `@mugsun/track-web` `1.0.0`: what is protected with zero config, what is hardcoded out, and how to tighten masking further.

All telemetry goes strictly to your self-hosted `endpoint`, never to any third-party SaaS.

::: danger Inform users first, then collect
Data protection laws such as China's Personal Information Protection Law require disclosing collection scope, purpose, and retention in your privacy policy, and obtaining separate consent for sensitive personal data such as ID numbers, bank cards, or precise location trails.

This obligation rests on the integrator. Default SDK collection does not imply user consent; follow your legal counsel.
:::

<TrackPipelineDiagram />

## Defaults

In `1.0.0`, the SDK respects DNT by default, masks all replay input values (`maskAllInputs: true`), and redacts credential keys in URLs and response bodies.

Page text in replay is still recorded verbatim, personal data fields in response bodies are unmasked unless enabled, and all errors are reported; tighten these in [Turning on masking and filtering](#turning-on-masking-and-filtering).

| Item | Default behavior |
| --- | --- |
| Do Not Track | Respected (`respectDnt: true`); collection stops when enabled |
| Global Privacy Control | Ignored by default; set `respectGpc: true` where required |
| User opt-out | `optOut()` stops collection and replay immediately and clears the local queue; `optIn()` resumes |
| Logout reset | `reset()` clears user identity, rotates anonymous ID and session, and clears geo super-properties |
| Auto-captured inputs | `$click` and `form_submit` never read input or textarea values |
| Session replay | Off by default; when enabled, all inputs are masked (`maskAllInputs: true`), while page text is verbatim |
| Response bodies | Off by default; when enabled, credential keys always become `***`, and personal fields require `apiBodyMaskEnabled` |
| Errors and custom events | All reported by default; filter with `ignoreErrors`, `skipHandledErrors`, and `beforeSend` |

### Before you have consent

Before a user grants consent, you have three options:

- Defer calling `createTracker()` until after consent.
- Initialize and call `optOut()` immediately, then call `optIn()` on consent; the opt-out flag persists across reloads.
- If you only need to avoid screen recording and response bodies, omit `replayPlugin()` and keep `apiBodyEnabled` off.

::: details 30-second pre-launch privacy check in DevTools
Run this snippet in your browser console and verify that `consent`, `privacy`, and `replay` report no warnings:

```ts
const { items } = await tracker.selfCheck()
console.table(items.filter((x) => ['consent', 'privacy', 'replay'].includes(x.id)))
```
:::

### What is never collected

These safeguards are hardcoded and cannot be turned off:

- Password fields (`input[type="password"]`): untouched by auto-capture and replay.
- Elements with `data-track-mask` and areas matching `maskSelectors`.
- Bank card (`autocomplete^="cc-"`) and one-time code (`autocomplete="one-time-code"`) inputs in replay.
- `canvas` drawings in replay.
- Response bodies of credential endpoints (login, token, OTP, etc.); see [Plugins](/en/track/plugins#api-monitoring).

## URL redaction

Every reported URL has sensitive parameter values redacted to `***` while preserving ordinary business parameters:

```text
/api/order?id=42&token=abc      →   /api/order?id=42&token=***
/cb#access_token=abc            →   /cb#access_token=***
/#/login?code=abc               →   /#/login?code=***
```

All six URL sources go through the same redactor:

| Source | Properties |
| --- | --- |
| API monitoring | `url` on `api_request` (including manual `trackApiError`) |
| Shared properties | `referrer` |
| Auto-capture | Link `href` |
| Errors | `resource_url` and `filename` (stack frame URLs also strip query and hash) |
| Replay page URL | `location.href` recorded on each Meta snapshot |
| Replay DOM attributes | `href` `src` `srcset` `imagesrcset` `action` `xlink:href` `formaction` `poster` `data` |

`url_path` records the pathname only and never includes query strings or hashes.

### Which keys are masked

Credential keys are replaced with `***` in both URLs and JSON response bodies:

```text
token  access_token  refresh_token  id_token  authorization  auth  jwt
api_key  apikey  x-api-key  secret  client_secret  private_key  access_key  secret_key
password  passwd  pwd  cookie  set-cookie  session  session_id  jsessionid
x-amz-signature  x-amz-security-token  x-goog-signature
```

The keys below are redacted in URLs only (including cloud storage pre-signed parameters), because they are commonly ordinary business fields in response bodies:

```text
code  sign  signature  ticket  otp
sig  q-signature  x-oss-signature  x-oss-security-token  x-cos-security-token
```

Matching ignores case, `_`, and `-`, so `accessToken` and `Refresh-Token` both match.

Normalized keys must match exactly, so `tokenCount` and `sessionTimeout` are left untouched.

### Places other than the query string

| Place | Handling |
| --- | --- |
| Hash parameters | Redacted like query parameters, covering OAuth implicit flow and hash routes |
| Path parameters | `;jsessionid=…` becomes `;jsessionid=***` |
| URL userinfo | `user:pass` in `https://user:pass@host/` becomes `***` |
| `srcset` candidate lists | Each candidate URL is redacted while keeping descriptors; `data:` entries are skipped |

The scheme, host, and remaining path are preserved verbatim. Relative URLs are handled identically.

### What is not covered

URL redaction does not process:

- CSS `url()` values in stylesheets or inline styles.
- Custom `data-*` attributes.
- `iframe` `srcdoc` and `meta` `content`.
- URLs rendered as plain page text.
- Tokens embedded inside path segments such as `/reset/<token>`.
- URLs containing a backslash in userinfo, or schemeless forms missing `//` like `https:u:p@h`.

Add `data-track-mask` to elements that may expose tokens in these locations so replay omits the entire block.

`data-track-mask` must exist when recording starts or when the node is inserted; adding it later cannot redact earlier snapshots.

## Credential fields in response bodies

With response body capture enabled, JSON credential keys are always replaced with `***` regardless of `apiBodyMaskEnabled`.

| Category | Keys | When masked |
| --- | --- | --- |
| Credentials | First group above (`token`, `password`, `cookie`, `session`, etc.) | Always |
| Personal data | `phone` `mobile` `email` `idcard` `id_card` `bankcard` `bank_card` | When `apiBodyMaskEnabled: true` |
| Business fields | `code` `sign` `signature` `ticket` `otp` | Not by default |

Values of `code` and `ticket` are still redacted when they look like tokens: JWT format, or >= 16 token characters with both letters and digits (exempting `UPPER_SNAKE_CODE` business codes):

```text
{"code":0,"msg":"ok","data":{"sign":true,"ticket":1}}   →   uploaded as is
{"code":"E1001"}                                         →   uploaded as is
{"code":"INVALID_PARAMETER_VALUE"}                       →   uploaded as is
{"code":"SplxlOBeZQQYbYS6WxSbIA"}                        →   {"code":"***"}
```

| Case | Handling |
| --- | --- |
| JSON nested deeper than 8 levels | Subtree is replaced as a whole with `***`, never uploaded raw |
| Non-JSON response | Skipped, including HTML, plain text, SSE, and binary |
| Declared JSON but unparsable | Body discarded; event tagged `body_skipped: 'unparsable'` |

Tokens stored under custom keys not on the list (such as `sessionKey` or `userToken`) are not masked automatically. Disable `apiBodyEnabled` if your APIs use many custom token keys.

## Turning on masking and filtering

URL credential redaction, response-body credential masking, and replay input masking (`maskAllInputs: true`) are active by default. Add page text masking, personal-field masking, and event filters as needed:

```ts
import { createTracker, defaultPlugins, apiMonitorPlugin } from '@mugsun/track-web'
import { replayPlugin } from '@mugsun/track-web/replay'

const tracker = createTracker({
  endpoint: 'https://api.example.com',
  appKey: 'your-app-key',
  // Also mask phone, email, ID card, and bank card fields in response bodies
  apiBodyMaskEnabled: true,
  // Exclude these areas from auto-capture and replay
  maskSelectors: ['.user-card', '#id-number'],
  // Rewrite or drop business events before queuing
  beforeSend: (e) => {
    if (e.props?.phone) e.props.phone = '***'
    return e
  },
  plugins: [
    ...defaultPlugins(),
    apiMonitorPlugin(),
    // Mask all page text; inputs are already masked by default (maskAllInputs: true)
    replayPlugin({ maskTextSelector: '*', maskAllInputs: true }),
  ],
})
```

| Goal | What to use |
| --- | --- |
| Mask page text in replay | `maskTextSelector`: pass `'*'` for all text or `.user-info` for a region; see [Options and masking](/en/track/plugins#options-and-masking) |
| Control input masking in replay | `maskAllInputs` defaults to `true` (all masked); pass `false` only if raw inputs are needed |
| Exclude a whole region from capture and replay | Add `data-track-mask` to the element or put its selector in `maskSelectors` |
| Mask personal data in response bodies | Set `apiBodyMaskEnabled: true` or enable "Response body masking" in the admin console |
| Skip handled or expected errors | `skipHandledErrors: true` |
| Rewrite or drop specific events | `beforeSend` (drops the event on throw by default) |

`beforeSend` does not cover session events, replay, or response bodies; configure those with their own options above. To still count skipped API errors, see [Error filtering and API failures](/en/track/install#error-filtering-and-api-failures).

```html
<!-- Excluded from replay and auto-captured clicks -->
<div data-track-mask>ID number: …</div>
```

## Strict masking preset {#strict-masking}

To mask all page text, all input values, and personal data fields in response bodies, use this minimal setup:

```ts
import { createTracker, defaultPlugins } from '@mugsun/track-web'
import { replayPlugin } from '@mugsun/track-web/replay'

const tracker = createTracker({
  endpoint: 'https://api.example.com',
  appKey: 'your-app-key',
  // Mask phone, email, ID card, and bank card fields in response bodies as ***
  apiBodyMaskEnabled: true,
  plugins: [
    ...defaultPlugins(),
    // Mask all page text; maskAllInputs already defaults to true in 1.0.0
    replayPlugin({ maskTextSelector: '*', maskAllInputs: true }),
  ],
})
```

Also verify "Response body masking" in the admin console: when `apiBodyMaskEnabled` is omitted in code, the SDK uses the backend switch on its next startup.

Add `skipHandledErrors: true` as well if you want to skip handled business errors.

![Session replay with text and input masking enabled, rendering page text as asterisks](/screenshots/track/track-replay-masked.png)

## View permissions and retention

Replay and response bodies are more sensitive than ordinary events and carry dedicated permissions and retention settings:

| Data | View permission | Retention |
| --- | --- | --- |
| Ordinary events | Each analysis page's view permission | "Data retention period", default 90 days |
| Session replay | `sys:track-replay:view` | "Replay retention", default 14 days |
| API response bodies | `sys:track-user:view-body` | "Response body retention", default 7 days |

Retention is configured per application in the app form. Every replay or response body view writes an audit entry in operation logs.

## Compliance tips

- Disclose collection scope and retention in your privacy policy and provide an opt-out toggle calling `optOut()`.
- Mark cards or forms holding personal data with `data-track-mask` or `maskSelectors`.
- Evaluate whether response body capture is truly needed; always enable `apiBodyMaskEnabled` if bodies may carry personal data.
- Scrub phone numbers, order IDs, or backend stack text from error messages in `beforeSend` when needed.
- Always call `reset()` on logout or account switch so anonymous IDs, sessions, and coordinates never carry over.
- Grant replay and response body permissions strictly on least privilege and keep retention short.

<div class="ms-cards">

- [Plugins](/en/track/plugins) Credential endpoint rules and plugin collection details.
- [Security checklist](/en/boot/security-checklist) Production security settings to verify before launch.

</div>
