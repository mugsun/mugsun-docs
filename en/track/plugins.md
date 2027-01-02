# Plugins

Six default plugins automatically capture page views, clicks, exposures, Web Vitals, and errors right after initialization.

Add the four optional plugins on demand when you need session replays, API monitoring, codeless visual tagging, or precise location heatmaps.

## At a glance

| Plugin | Default | Event | What it collects |
| --- | --- | --- | --- |
| `pageviewPlugin()` | Yes | `$pageview` | First page load and every route change |
| `pageleavePlugin()` | Yes | `$pageleave` | Visible time spent on a page when leaving |
| `autocapturePlugin()` | Yes | `$click` `form_submit` | Clicks and form submissions, never input values |
| `exposurePlugin()` | Yes | `$exposure` | Element >= 50% visible for 1 second |
| `webVitalsPlugin()` | Yes | `$web_vitals` | Five core Web Vitals plus long task stats |
| `errorPlugin()` | Yes | `$error` | Script errors, failed resource loads, and unhandled Promise rejections |
| `apiMonitorPlugin()` | No | `api_request` | API method, URL, status, duration, and optional response body |
| `replayPlugin()` | No | Replay chunks | DOM changes played back in the admin console |
| `visualTrack()` | No | Rule event name | Clicks matching visual rules from the admin console |
| `geoPlugin()` | No | None (super-props) | Precise coordinates attached to every subsequent event |

## Registering plugins

Providing `plugins` replaces the default plugin list entirely. Spread `defaultPlugins()` first when adding optional plugins:

```ts
import {
  createTracker,
  defaultPlugins,
  apiMonitorPlugin,
  visualTrack,
  geoPlugin,
} from '@mugsun/track-web'
import { replayPlugin } from '@mugsun/track-web/replay'

const tracker = createTracker({
  endpoint: 'https://api.example.com',
  appKey: 'your-app-key',
  plugins: [
    ...defaultPlugins(),
    apiMonitorPlugin(),
    visualTrack(),
    geoPlugin(),
    replayPlugin(),
  ],
})
```

Registering only installs the plugin. Replay, API monitoring, and precise location also depend on their application switches under "Integration"; with the switch off, the plugin stays idle.

In Vue apps that pass `router` and also provide a custom `plugins` array, configure `pageviewPlugin({ manual: true })` so the router drives page views.

### Recommended production preset

Production apps commonly combine error-triggered replays, API monitoring, and strict privacy masking. Copy this preset as a starting point:

```ts
import {
  createTracker,
  defaultPlugins,
  apiMonitorPlugin,
} from '@mugsun/track-web'
import { replayPlugin } from '@mugsun/track-web/replay'

export const tracker = createTracker({
  endpoint: 'https://api.example.com',
  appKey: 'your-app-key',
  release: import.meta.env.VITE_APP_VERSION,
  // Mask personal fields (phone, email, ID/bank cards) in API response bodies
  apiBodyMaskEnabled: true,
  // Exclude matching regions from both auto-capture and session replay
  maskSelectors: ['.user-card', '#id-number'],
  plugins: [
    ...defaultPlugins(),
    apiMonitorPlugin(),
    // maskAllInputs defaults to true in 1.0.0; add text masking where needed
    replayPlugin({
      maskAllInputs: true,
      maskTextSelector: '.sensitive-panel',
    }),
  ],
})
```

```html
<!-- Mark individual sensitive cards directly without maintaining global selectors -->
<section data-track-mask>Verified identity and payout account details</section>
```

At a replay sample rate of `0`, only an error can trigger a replay upload. Earlier activity may already have left the buffer.

The replay buffer defaults to **5 minutes or 10 MB**, whichever comes first. On page close, the SDK discards replay data beyond the **44 KB** tail budget.

## Default plugins

### Page views and time on page

The first load sends `$pageview`. On each route transition, `$pageleave` is sent for the previous page followed by `$pageview` for the new page.

A transition requires the pathname or hash to change; query-only changes do not count. Going to the background or closing the page also emits `$pageleave`, with `duration_ms` counting visible time only.

### Clicks and forms

Clicking a link, button, or element with `data-track-click` emits `$click`; submitting a form emits `form_submit`.

| Event | Properties | Notes |
| --- | --- | --- |
| `$click` | `tag` `element_id` `element_class` `element_text` `href` | Text capped at 64 chars; sensitive URL parameters are redacted |
| `form_submit` | `form_id` `form_name` `form_action` `form_method` | Only the pathname of the form action is recorded |

Values typed into inputs and textareas are never collected. Password fields, `data-track-mask` elements, and `maskSelectors` areas suppress even click capture.

### Exposure

An element counts as exposed once at least 50% of it stays in the viewport for 1 full second. The same element and payload report at most once per session, preventing double counts while scrolling lists.

Use `v-track:exposure` in Vue or call `trackExposure()` elsewhere. If no event name is specified, `$exposure` is used.

### Performance metrics

Collected metrics are emitted once when the page first hides or closes, sending one `$web_vitals` event per metric with `metric` and `value`.

| `metric` | Metric | Unit and scale |
| --- | --- | --- |
| `lcp` | Largest Contentful Paint | Milliseconds, rounded |
| `inp` | Interaction to Next Paint | Milliseconds, approximated by the slowest interaction |
| `cls` | Cumulative Layout Shift | Thousandths integer (`0.25` -> `250`), matching server histograms |
| `fcp` | First Contentful Paint | Milliseconds, rounded |
| `ttfb` | Time to First Byte | Milliseconds, rounded |

In `1.0.0`, CLS is multiplied by 1000 and rounded (`0.25` is reported as `250`), matching the backend histogram buckets and [Performance analysis](/en/track/perf-errors).

Long task stats ride on the first metric event as `longtask_count` and `longtask_total_ms`.

### Errors

Every `$error` includes `error_type` to indicate its source:

| `error_type` | Source |
| --- | --- |
| `js` | Uncaught runtime script error |
| `resource` | Failed image, script, stylesheet, or other resource load |
| `promise` | Unhandled Promise rejection |
| `vue` | Vue component error captured by the Vue plugin |

Stacks are truncated to 4096 characters, and query strings and hashes are stripped from script URLs in stack frames to avoid leaking tokens or signatures.

`error_fingerprint` hashes the error message and the first stack frame URL (without line/column numbers) and drives grouping in [Error issues](/en/track/error-issues).

Because query strings are stripped before hashing, dynamic URL parameters do not split one error into multiple issues.

## Session replay

Replay records DOM mutations with `rrweb` and plays them back under "Tracking → Session Replay". `rrweb` is dynamically imported only after replay is enabled, keeping it out of the initial bundle.

Recording starts only when all three conditions hold:

- `replayPlugin()` is imported from `@mugsun/track-web/replay` and registered.
- "Session replay" is enabled for the app under "Integration".
- The visitor is sampled in and has not called `optOut()`.

::: warning Page text is not masked by default
In `1.0.0`, all input values are masked by default (`maskAllInputs: true`), while visible page text is still recorded verbatim.

For pages displaying personal data, configure `maskTextSelector` or `data-track-mask`; see [Privacy](/en/track/privacy#turning-on-masking-and-filtering).
:::

### Recorded does not mean uploaded

Recording streams into an in-memory ring buffer (default: last 5 minutes, max 10 MB). Upload is controlled by the app's "Replay sample rate":

| Case | Result |
| --- | --- |
| Session hits the replay sample rate | Uploads a chunk every 5 seconds or every 50 recorded events |
| Not sampled, but `$error` occurs | Forces upload immediately, including buffered history before the error |
| Not sampled and no error occurs | Nothing is uploaded; buffer is discarded when the session ends |

Setting the replay sample rate to 0 uploads only sessions where an error occurred.

### When the page closes

When the page moves to the background (tab switch, screen lock, mobile app switch), remaining buffer data is gzipped and sent via `sendBeacon` or `fetch keepalive`.

On true page unload (`pagehide`), there is no time to gzip: the remaining tail is sent as plain chunks up to 32 KB each and 44 KB total, dropping any overflow.

Browsers budget roughly 64 KB total for unload requests and ordinary event flushing shares that quota, so replay caps its tail at 44 KB.

The player can resume at the next full snapshot after a missing chunk. Snapshots default to every 3 minutes. If later snapshots are also missing, the gap may be longer.

The player header displays how many blocks are missing; missing opening chunks warn that the initial snapshot is absent, and gaps with no later snapshot warn that the tail is incomplete.

### Options and masking

| Option | Default | Notes |
| --- | --- | --- |
| `maskAllInputs` | `true` | Masks all input values as `***` by default; pass `false` explicitly only if raw values are needed |
| `maskTextSelector` | none | Masks matched element text as `*`; pass `'*'` for all page text (`false` equals omitted) |
| `checkoutEveryNms` | `180000` | Full snapshot interval in ms (default 3 min); pass `false` to disable |
| `chunkIntervalMs` | `5000` | Timed chunk upload interval in milliseconds |
| `eventsPerChunk` | `50` | Upload a chunk once this many recorded events accumulate |
| `bufferMaxAge` | 5 minutes | Ring buffer retention window in milliseconds |
| `bufferMaxBytes` | 10 MB | Ring buffer maximum size in bytes |
| `maxRetries` | `3` | Exponential backoff retry limit per failed chunk |

Regardless of `maskAllInputs`, the following are always blocked from recording:

- Password fields (`input[type="password"]`).
- Elements with `data-track-mask` and areas matching merged local/remote `maskSelectors`.
- Bank card inputs (`autocomplete` starting with `cc-`).
- One-time code inputs (`autocomplete="one-time-code"`).
- `canvas` drawings (`recordCanvas` is always `false`).

Below is a session recorded with text masking enabled: page text becomes asterisks while layout and user interactions stay clear.

![Session replay recorded with text masking on: text shows as asterisks, the search box placeholder is still readable](/screenshots/track/track-replay-masked.png)

`maskTextSelector` masks text nodes only; attributes such as `placeholder` and `title` are recorded as is, which is why the search placeholder stays visible above.

If an attribute holds sensitive text, add `data-track-mask` to the element so the entire subtree is omitted.

::: details Common plugin and replay pitfalls
- Missing tail chunks on tab close: `pagehide` caps plain-text replay beacons at 44 KB total (32 KB per chunk); overflow is dropped and the player jumps to the next 3-minute full snapshot.
- Blank canvas areas: `recordCanvas` is hardcoded to `false`, so charts or signature pads rendered on `<canvas>` are never recorded.
- Placeholders still readable under text masking: `maskTextSelector` masks text nodes only; add `data-track-mask` when attributes like `placeholder` or `title` contain sensitive text.
- Uploads paused with `STORAGE_FULL`: daily replay/body quotas or the 5 GB disk floor were reached; see [Replay and user drilldown](/en/track/replay).
- Duplicate `$pageview` events in Vue: when passing both `router` and a custom `plugins` array, configure `pageviewPlugin({ manual: true })`.
:::

## API monitoring

`apiMonitorPlugin()` wraps `fetch` and XHR to emit one `api_request` per request, automatically skipping the SDK's own `/track/*` endpoints.

| Property | Meaning |
| --- | --- |
| `url` | Full URL with sensitive query/hash/userinfo parameters redacted to `***`; see [Privacy](/en/track/privacy#url-redaction) |
| `method` | Uppercase HTTP method |
| `status` | HTTP status code, or 0 on network failure with details in `error_message` |
| `duration_ms` | Request duration in milliseconds |
| `success` | `true` when status is between 200 and 399 |
| `response_size` | Response body size in bytes |
| `body_ref` | Captured response body ID (same as `event_id`) |
| `body_skipped` | Reason the response body was not captured |

### Switches

| Switch | Default | Effect |
| --- | --- | --- |
| `apiMonitorEnabled` | off | Master switch; when off, `fetch` and XHR are not wrapped |
| `apiBodyEnabled` | off | Captures JSON response bodies over the separate `/track/api-body` channel |
| `apiBodyMaskEnabled` | off | Masks personal data fields as `***`; credential keys are always masked |
| `apiBodyMaxBytes` | 1 MB | Skips response bodies larger than this byte limit |

The first three switches map to "API monitoring", "Response body capture", and "Response body masking" in the app form. Explicit code settings take precedence.

### Response bodies that are not captured

Even with response body capture enabled, the cases below skip the body while still reporting metadata with `body_skipped`:

| `body_skipped` | Case |
| --- | --- |
| `size` | Response body exceeds `apiBodyMaxBytes` |
| `credential` | Matched the hard-blocked credential endpoint rules (login, token, OTP, etc.) |
| `unparsable` | Declared as JSON but failed to parse, so redaction cannot run safely |

Responses whose `Content-Type` does not contain `json` (HTML, SSE, binary downloads) are skipped silently without cloning the body.

### How credential endpoints are detected

The pathname is URL-decoded and lower-cased first; matching any rule below hard-blocks body capture and cannot be disabled:

| Rule | Keywords | Examples |
| --- | --- | --- |
| Path fragments | `/auth/login` `/auth/refresh` `/oauth/token` `/auth/social` `/register` `/signup` `/sign-up` `/password` `/forgot` `/reset-password` `/change-password` `/captcha` `/mfa` `/2fa` `/totp` `/verify-code` `/verification-code` | `/api/auth/login` |
| Whole path segments | `login` `signin` `sign-in` `logout` `token` `sso` `cas` | `/api/login` `/login.do` |
| Path substrings | `captcha` `verifycode` `verificationcode` | `/getCaptcha` `/user/verifyCode` |
| Non-letter word tokens | `sms` `otp` `sendcode` `getcode` `checkcode` | `/api/sms/send` `/user/getCode` |
| Verb + code combo | `send` `get` `resend` `check` `verify` `validate` + `sms` `otp` `smscode` `mobilecode` `phonecode` `emailcode` `msgcode` | `/sendSms` `/getSmsCode` |
| Token issue/refresh | `get` `refresh` `renew` `issue` `exchange` + optional qualifier + `token`; or `token` + `exchange`/`refresh` | `/getToken` `/refresh-token` `/tokenExchange` |

Ordinary paths like `/monitor/loginLog/list`, `/tokens/stats`, and `/smsTemplate/list` do not match.

The rules err on the safe side: endpoints like `/getTokenList` or `/passwordPolicy/list` are also skipped at the minor cost of omitting one body.

Conversely, if a custom endpoint returns tokens or codes under an unrecognized path, disable `apiBodyEnabled`.

## Visual tagging

Visual tagging adds click tracking without code changes: select an element on the page, name the event, and confirm the rule in the admin console. Register `visualTrack()` first.

<div class="ms-steps">

### Start visual selection

Under "Integration → Visual rules", pick the app, click "Start visual selection", and enter the target URL.

The backend issues a 30-minute token and opens the page in a new window; reloading invalidates the token.

### Pick an element

Selection mode highlights elements on hover. Click a target element, enter an event name, and submit a draft. Press Esc to exit.

### Confirm the rule

Drafts appear in the admin console draft bar. Confirming turns a draft into an active rule delivered via `/track/config`; discarding drops it.

</div>

![Picking an element on the page, with the selected button highlighted](/screenshots/track/track-visual-inspect.png)

Active rules emit the configured event name with `vs_selector` and `element_text`.

When no rules are active, the plugin attaches no listeners. Clicks inside masked areas never trigger visual rules.

## Precise location

When "Precise location" is enabled and `geoPlugin()` is registered, the SDK requests browser geolocation at most once per session.

After consent, `geo_lon`, `geo_lat`, and `geo_acc` are saved as super-properties, rounded to 4 decimal places (~11 m accuracy).

If geolocation is denied or fails, any stale geo super-properties are cleared and the SDK does not prompt again in that session. Calling `reset()` on logout clears them too.

The [Spatial behavior](/en/track/spatial) page visualizes these coordinates.

## Next

<div class="ms-cards">

- [Privacy](/en/track/privacy) Default redaction rules and strict masking preset.
- [Options](/en/track/install#options) Every SDK option and its default.
- [Error issues](/en/track/error-issues) Group frontend errors by fingerprint and track them to resolution.

</div>
