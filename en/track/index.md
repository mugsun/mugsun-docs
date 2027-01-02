# Analytics overview

[`@mugsun/track-web`](https://www.npmjs.com/package/@mugsun/track-web) is an MIT-licensed, self-hosted browser analytics SDK (`1.0.0` GA).

All telemetry flows straight to your own `mugsun-boot` backend with zero third-party SaaS lock-in, offline persistence, privacy-by-default masking, and strict gzip size budgets.

![The Session Replay page in the admin console](/readme/track-replay-en.png)

## Where to start

<div class="ms-cards">

- [Install & setup](/en/track/install) Four entry points, every method, and all configuration options.
- [Your first event](/en/track/first-event) Four steps to verify collection, plus self-check and Integration health.
- [Plugins](/en/track/plugins) Six default plugins, four optional plugins, replay, and API monitoring.
- [Privacy](/en/track/privacy) Default redaction rules, masking options, and compliance checklist.

</div>

| Highlight | Behavior and limits |
| --- | --- |
| Zero third-party SaaS | Stores everything in your own isolated `mugsun_track` database (PostgreSQL or MySQL 8) |
| Strict bundle budgets | `./core` `≤ 7.68 KB gzip` zero-DOM engine; `./replay` `<= 6 KB` gzip with lazy `rrweb` import |
| Privacy by default | Respects DNT, redacts credential URLs & response keys, and masks all replay inputs (`maskAllInputs: true`) |
| Offline retries | IndexedDB with exponential backoff and server-side deduplication by `event_id`. Delivery can fail. |

## Add the SDK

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

```ts
import { createTracker } from '@mugsun/track-web'

const tracker = createTracker({
  endpoint: 'https://your-host', // backend root URL, without a path
  appKey: 'your-app-key',        // create under Tracking → Integration
})

tracker.track('button_click', { name: 'buy' })
```

Once initialized, page views, clicks, exposures, performance metrics, and errors are collected automatically. Call `tracker.track()` for custom events.

The package ships four entry points, with CI gzip size gates on the core and replay entries:

| Entry | Contents | CI gzip budget / measured |
| --- | --- | --- |
| `@mugsun/track-web` | Full bundle: `createTracker`, non-replay plugins, and `selfCheck` | 20.16 KB |
| `@mugsun/track-web/vue` | Vue 3 plugin, `v-track` directive, route template pairing, and error handler | ~15 KB |
| `@mugsun/track-web/replay` | Standalone replay entry; lazy-loads `rrweb` dynamically | `<= 6 KB` gate (~5.5 KB) |
| `@mugsun/track-web/core` | Zero-DOM core engine with injectable storage and transport | `≤ 7.68 KB gzip` gate (7.40 KB measured) |

## How the data flows

<TrackPipelineDiagram />

<div class="ms-flow ms-flow--3">

1. The SDK collects events, persists them in an IndexedDB offline queue, and sends them in batches.
2. `/track/collect` deduplicates by `event_id` and writes asynchronously to `mugsun_track`.
3. The Tracking pages in the admin console query rollups and raw events to render dashboards and replays.

</div>

The server requires a separate `mugsun_track` database on **PostgreSQL or MySQL 8**. For other primary databases, configure a supported tracking data source separately before enabling tracking.

PostgreSQL is the primary path with monthly partitioning via `db/track/migration/T1__baseline.sql`.

MySQL 8 is supported via an equivalent non-partitioned single baseline in `db/track/migration-mysql/T1__baseline.sql`.

## What is collected

Six default plugins work out of the box, and four optional plugins are registered on demand; see [Plugins](/en/track/plugins).

| Plugin | Default | What it collects |
| --- | --- | --- |
| `pageviewPlugin` | On | Initial page load and route transitions |
| `pageleavePlugin` | On | Visible time spent on a page |
| `autocapturePlugin` | On | Clicks and form submissions, never input values |
| `exposurePlugin` | On | Valid exposures (>= 50% visible for >= 1 s) |
| `webVitalsPlugin` | On | LCP, INP, CLS, FCP, TTFB, and long task stats |
| `errorPlugin` | On | Script errors, failed resource loads, and unhandled Promise rejections |
| `apiMonitorPlugin` | Off | API method, URL, status, duration, and optional response bodies |
| `replayPlugin` | Off | `rrweb`-based session replay, with all inputs masked by default |
| `visualTrack` | Off | Click tracking driven by visual rules from the admin console |
| `geoPlugin` | Off | Precise coordinates (~11 m) after browser geolocation consent |

You can change sampling rates and feature switches under [Integration](/en/track/apps). The SDK fetches remote settings on startup without redeploying the frontend.

## Read the results in the admin console

The Tracking menu provides these analysis and operations pages:

| Purpose | Pages |
| --- | --- |
| Traffic and events | [Overview, Event Analysis](/en/track/overview) |
| Conversion and retention | [Funnel Analysis, Retention Analysis](/en/track/funnel-retention) |
| Navigation paths | [Path Analysis](/en/track/journey) |
| Performance and errors | [Performance Analysis, Error Monitoring](/en/track/perf-errors) and [Error Issues](/en/track/error-issues) |
| User sessions | [Session Replay, User Drilldown](/en/track/replay) |
| Natural language queries | [Ask analytics](/en/track/ask) |
| Coordinate heatmaps | [Spatial behavior](/en/track/spatial) |
| App management and diagnostics | [Integration](/en/track/apps) |

![The Performance Analysis page](/readme/track-perf-en.png)

## How the dashboards count {#dashboard-trend}

- Each day starts at 00:00 in the local time zone. The default is `Asia/Shanghai`; override it with `MUGSUN_TRACK_TIMEZONE`.
- Daily trend charts include every day in the selected range, showing 0 on days with no data.
- Daily UV counts distinct devices per day by anonymous ID.
- Traffic source uses the referring host name; direct visits and same-site navigation are recorded as `direct`.

You can override the time zone per tenant with `mugsun.track.timezone.tenants`.

## When the network drops or the page closes

- Events are saved to IndexedDB first and retried with exponential backoff after offline periods or reloads.
- Normal batches use `fetch` with an XHR fallback; when the page hides or closes, `sendBeacon` is preferred.
- `sendBeacon` cannot confirm receipt. Retained events can be retried at the next startup. The server deduplicates by `event_id`.
- The default queue holds at most **500 events for up to 24 hours**. Overflow evicts the oldest events. Expired events are discarded.
- The replay buffer defaults to **5 minutes or 10 MB**, whichever comes first. On page close, the SDK discards replay data beyond the **44 KB** tail budget.
- IndexedDB (IDB) v3 keeps queued events in sequence by indexing `app_key` and `seq`. Close tabs running the old SDK if the upgrade is blocked. Clearing site storage deletes pending events.

## Server endpoints

| Endpoint | Purpose |
| --- | --- |
| <span style="white-space:nowrap">`POST /track/collect`</span> | Batch event ingestion (plain JSON or gzip) |
| <span style="white-space:nowrap">`GET /track/config`</span> | Remote SDK settings and visual tagging rules |
| <span style="white-space:nowrap">`POST /track/replay`</span> | Session replay chunk ingestion (separate channel) |
| <span style="white-space:nowrap">`POST /track/api-body`</span> | API response body ingestion (separate channel) |
| <span style="white-space:nowrap">`POST /track/visual/draft`</span> | Visual tagging draft submission |

`/track/*` endpoints are public and require no login. `appKey` is visible in the browser, only identifies the app, and must never be treated as a secret.

::: details The admin console's own analytics
The admin console integrates this SDK itself, so Overview includes traffic from the console.

By default it reports request errors already shown to users, such as validation or network failures, while excluding cancelled requests.

Set `VITE_TRACK_SKIP_HANDLED_ERRORS=true` at build time to skip these handled errors.
:::

## Current limits

- Designed for browser runtimes only.
- Reports only to a self-hosted `mugsun-boot` backend; there is no hosted cloud service.
- Session replay does not record canvas content.

## Next steps

<div class="ms-cards">

- [Error issues](/en/track/error-issues) Group frontend errors by fingerprint to assign, resolve, and track regressions.
- [Ask analytics](/en/track/ask) Query tracking metrics in natural language, read-only and without generating SQL.
- [Spatial behavior](/en/track/spatial) Explore coordinate heat cells or individual geolocated events on a map.
- [Upgrade guide](/en/track/upgrade) Single-baseline setup, UTC UV backfill, and user timeline index operations.

</div>
