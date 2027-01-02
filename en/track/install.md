# Install & setup

`@mugsun/track-web` `1.0.0` is a self-hosted browser analytics SDK with zero third-party SaaS dependencies.

Install it, pass `endpoint` and `appKey`, and page views, clicks, Web Vitals, and frontend errors start reporting right away.

The server requires a separate `mugsun_track` database on **PostgreSQL or MySQL 8**. For other primary databases, configure a supported tracking data source separately before enabling tracking.

## Install

::: code-group

```bash [pnpm]
pnpm add @mugsun/track-web
```

```bash [npm]
npm install @mugsun/track-web
```

```bash [yarn]
yarn add @mugsun/track-web
```

:::

Pick the entry that fits your runtime: root for standard web apps, `./vue` for Vue 3, `./replay` for lazy session replay, or `./core` for custom environments. CI enforces gzip budgets on `./core` and `./replay`:

| Entry | Contents | CI gzip budget / measured |
| --- | --- | --- |
| `@mugsun/track-web` | `createTracker`, all non-replay plugins, and `selfCheck` | 20.16 KB |
| `@mugsun/track-web/vue` | Vue 3 plugin, `v-track` directive, route template pairing, and error handler | ~15 KB |
| `@mugsun/track-web/replay` | Session replay plugin; dynamically lazy-loads `rrweb` when enabled | `<= 6 KB` gate (~5.5 KB) |
| `@mugsun/track-web/core` | Zero-DOM core engine; storage and transport injected by the caller | `≤ 7.68 KB gzip` gate (7.40 KB measured) |

## Initialize

First create an application under "Tracking → Integration" in the admin console to get an `appKey`. The creation dialog includes a ready-to-copy snippet.

### Any framework

```ts
import { createTracker } from '@mugsun/track-web'

export const tracker = createTracker({
  endpoint: 'https://api.example.com',
  appKey: 'your-app-key',
  release: import.meta.env.VITE_APP_VERSION,
})

tracker.track('order_submit', { amount: 199, channel: 'web' })
```

| Option | Notes |
| --- | --- |
| `endpoint` | Backend root URL. The SDK appends `/track/collect` automatically, so omit the path; keep prefixes such as `/api` if mounted there |
| `appKey` | Application identifier. Visible in the browser and not a secret |
| `release` | Optional app version attached to every event for Error Issues and sourcemap matching |

`createTracker` throws if either `endpoint` or `appKey` is missing.

Custom event names must start with a letter, contain only letters, digits, and underscores, and be at most 64 characters long. Names starting with `$` are reserved for built-in SDK events.

### Vue 3

```ts
import { createApp } from 'vue'
import MugsunTrack from '@mugsun/track-web/vue'
import App from './App.vue'
import router from './router'

const app = createApp(App)
app.use(router)
app.use(MugsunTrack, {
  endpoint: 'https://api.example.com',
  appKey: 'your-app-key',
  router,
  release: import.meta.env.VITE_APP_VERSION,
})
app.mount('#app')
```

When `router` is passed, `pageview` switches to router-driven mode. `route_path` records the matched route template (such as `/order/:id`) so dynamic pages group together.

Inside components, access the tracker via `inject(TRACK_INJECT_KEY)` or `this.$track`. In templates, use the `v-track` directive:

```vue
<template>
  <button v-track:click="'buy_click'">Buy</button>
  <div v-track:exposure="{ event: 'banner_view', props: { id: 3 } }">
    Campaign banner
  </div>
</template>
```

The Vue plugin also wraps `app.config.errorHandler` to report component errors as `$error` while preserving any previous handler.

## Identifying users

The SDK generates an anonymous ID per browser and records pre-login activity under it. After sign-in, call `identify` to link the anonymous visitor to a business user.

```ts
const tracker = createTracker({
  endpoint: 'https://api.example.com',
  appKey: 'your-app-key',
  // Send the same login token as API calls; the backend verifies identity from it
  headers: () => {
    const token = getAccessToken()
    return token ? { Authorization: token } : {}
  },
})

// After login succeeds
tracker.identify(user.id)

// On logout
tracker.reset()
```

The backend determines event ownership from the `mugsun-boot` login token; a client-supplied `userId` alone is never trusted.

If the token is missing or its user does not match `identify`, the binding is rejected and events remain under the anonymous visitor.

Closing batches sent via `sendBeacon` cannot carry custom headers, so they are also recorded as anonymous under the same anonymous ID.

`reset()` clears the signed-in user, rotates the anonymous ID and persisted session, and clears geographic super-properties (`geo_lon`, `geo_lat`, `geo_acc`).

Always call `reset()` on logout on shared computers so the next user never inherits the previous identity or coordinates.

## Methods

| Method | What it does |
| --- | --- |
| `track(event, props?)` | Reports a custom event and returns its `event_id`, or `null` if unsampled or filtered |
| `identify(userId)` / `reset()` | Binds a user / clears identity, rotates anonymous ID and session, and clears geo super-properties |
| `registerSuperProperties(props)` | Registers super-properties attached to every subsequent event |
| `unregisterSuperProperty(key)` | Removes a registered super-property |
| `timeEvent(name)` / `cancelTimeEvent(name)` | Starts a timer so the next matching event carries `duration_ms` / cancels the timer |
| `trackExposure(el, { event, props })` | Reports one exposure after the element stays >= 50% visible for 1 second |
| `trackApiError(payload)` | Manually reports an API failure; see [Error filtering and API failures](#error-filtering-and-api-failures) |
| `flush()` / `flushBeacon()` | Flushes the event queue immediately / prefers `sendBeacon` |
| `optOut()` / `optIn()` / `isOptedOut()` | Stops collection and clears the queue / resumes collection / checks opt-out state |
| `getDistinctId()` / `getUserId()` / `getSessionId()` | Returns the anonymous ID, user ID, and session ID |
| `selfCheck()` | Runs diagnostics; see [Self-check](/en/track/first-event#self-check) |
| `destroy()` | Stops collection, clears timers, and tears down all plugins |

The default queue holds at most **500 events for up to 24 hours**. Overflow evicts the oldest events. Expired events are discarded.

IndexedDB (IDB) v3 keeps queued events in sequence by indexing `app_key` and `seq`. Close tabs running the old SDK if the upgrade is blocked. Clearing site storage deletes pending events.

## Options

Only `endpoint` and `appKey` are required; every other option has a default.

### Basics

| Option | Default | Notes |
| --- | --- | --- |
| `endpoint` | required | Backend root URL |
| `appKey` | required | Application identifier |
| `release` | none | App version attached to every event |
| `plugins` | default plugins | Replaces the default plugin list entirely when provided; see [Plugins](/en/track/plugins) |
| `headers` | none | Extra request headers as an object or function returning an object |
| `enabled` | `true` | Set `false` to disable the entire SDK |
| `debug` | `false` | Logs SDK debug output to the browser console |

### Sending and the queue

| Option | Default | Notes |
| --- | --- | --- |
| `batchSize` | `10` | Flush once this many events are queued |
| `flushInterval` | `5000` | Periodic flush interval in milliseconds |
| `maxBatchSize` | `100` | Maximum events per collect request |
| `queueCapacity` | `500` | Maximum queued events; oldest events are dropped when full |
| `queueMaxAge` | 24 hours | Queued events older than this are dropped, in milliseconds |
| `retryBaseDelay` | `1000` | Base delay before the first retry after failure, in milliseconds |
| `retryMaxDelay` | `30000` | Cap on exponential retry backoff, in milliseconds |
| `sessionTimeout` | 30 minutes | Idle duration that starts a new session, in milliseconds |
| `storagePrefix` | `'mst'` | Prefix for local storage keys |
| `fetchRemoteConfig` | `true` | Whether to fetch remote app settings on startup |

### Sampling and privacy

| Option | Default | Notes |
| --- | --- | --- |
| `sampleRate` | `100` | Sample rate (0–100), stably hashed by visitor anonymous ID |
| `respectDnt` | `true` | Disables collection when browser Do Not Track is enabled |
| `respectGpc` | `false` | Set `true` to disable collection when Global Privacy Control is enabled |
| `maskSelectors` | `[]` | CSS selectors excluded from auto-capture and session replay |
| `beforeSend` | none | Hook to rewrite properties or return `null`/`false` to drop an event |
| `beforeSendOnError` | `'drop'` | Drops the event on hook exception (fail-closed); set `'keep'` to send the original |
| `ignoreErrors` | none | Errors to suppress: strings, regular expressions, or a predicate |
| `skipHandledErrors` | `false` | Set `true` to skip handled or expected errors |

### Feature switches

| Option | Default | Notes |
| --- | --- | --- |
| `replayEnabled` | `false` | Session replay switch; also register `replayPlugin` |
| `replaySampleRate` | `10` | Replay session sample rate, 0 to 100 |
| `apiMonitorEnabled` | `false` | API monitoring switch; also register `apiMonitorPlugin` |
| `apiBodyEnabled` | `false` | Whether to capture JSON API response bodies |
| `apiBodyMaskEnabled` | `false` | Whether to mask personal data fields in response bodies as `***` |
| `apiBodyMaxBytes` | 1 MB | Maximum response body size in bytes |
| `visualRules` | none | Visual tagging rules, typically delivered by the backend |
| `geoEnabled` | `false` | Precise location switch; also register `geoPlugin` |

### How backend settings combine with code

On startup, the SDK requests `GET {endpoint}/track/config` once and caches the application's switches locally.

Newly fetched settings take effect on the **next startup**, never mid-session. When both code and backend define an option, precedence is:

| Option | Effective value |
| --- | --- |
| `sampleRate` | Backend setting wins |
| `replayEnabled` | Backend setting wins |
| `replaySampleRate` | Backend setting wins |
| `enabled` | Off if either side disables it |
| `maskSelectors` | Code and backend lists merged and deduplicated |
| Four API monitoring options | Explicit code value wins; otherwise backend setting |
| `visualRules` | Explicit code value wins; otherwise backend setting |
| `geoEnabled` | Explicit code value wins; otherwise backend setting |

Setting `fetchRemoteConfig: false` only stops fetching new settings; previously cached local settings still apply on startup.

::: details Common initialization questions
- Vue 3 with both `router` and a custom `plugins` array: pass `pageviewPlugin({ manual: true })` so initial page loads are not double-counted.
- Remote switch changes did not apply mid-session: fetched remote settings cache locally and activate on the next startup to keep sessions consistent.
- `identify` stayed anonymous: confirm `headers` attaches the live login token; the backend rejects client-only user IDs without a matching token.
:::

## Error filtering and API failures

```ts
const tracker = createTracker({
  endpoint: 'https://api.example.com',
  appKey: 'your-app-key',
  beforeSend: (e) => (e.event === 'debug_only' ? null : e),
  ignoreErrors: ['ResizeObserver loop', /^AbortError/],
  skipHandledErrors: true,
})
```

| Option | Behavior |
| --- | --- |
| `beforeSend(event)` | Runs before each business event is queued. Return `null`/`false` to drop it; returning an object merges only its `props` |
| `beforeSendOnError` | Defaults to `'drop'` when the hook throws so unredacted data is never sent; set `'keep'` to send the original event |
| `ignoreErrors` | Strings match substrings of the error message, regexes test the message, and predicates return `true` to ignore |
| `skipHandledErrors` | Reports all errors by default; when `true`, skips `HttpError` and errors marked `handled: true` or `expected: true` |

`beforeSend` does not run on session lifecycle events (`$session_start`/`$session_end`), session replay chunks, or API response bodies.

Use the dedicated masking options for replay and response bodies; see [Privacy](/en/track/privacy#turning-on-masking-and-filtering).

Error filters apply to both `errorPlugin` and Vue's `errorHandler`; filtered errors still invoke any original `errorHandler`.

If you skip handled errors but still want to track business API failures, call `trackApiError()` in your request interceptor:

```ts
tracker.trackApiError({
  url: '/api/order',
  method: 'POST',
  status: 200,
  bizCode: 40001,
  message: 'Out of stock',
  durationMs: 132,
})
```

This sends an `api_request` event with `success: false` and `source: 'manual'`, aggregated alongside [API monitoring](/en/track/plugins#api-monitoring).

The `url` goes through the same URL redaction rules; see [Privacy](/en/track/privacy#url-redaction).

## Next

<div class="ms-cards">

- [Your first event](/en/track/first-event) Four steps to verify collection and check Integration health.
- [Plugins](/en/track/plugins) Details on default plugins, session replay, and API monitoring.
- [Privacy](/en/track/privacy) Default redaction rules and strict masking configuration.

</div>
