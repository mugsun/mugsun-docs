# Your first event

Send your first event from any frontend project in five minutes and confirm live ingestion and privacy masking. If nothing arrives, diagnose it with the second half of this page.

## Install the SDK

From the frontend project root, run the following command. See [Installation and initialization](/en/track/install) for other package managers and entry points.

```bash
pnpm add @mugsun/track-web
```

The server requires a separate `mugsun_track` database on **PostgreSQL or MySQL 8**. For other primary databases, configure a supported tracking data source separately before enabling tracking.

## Before you start

- The backend is running with tracking enabled (on by default unless `MUGSUN_TRACK_ENABLED=false`).
- You can sign in to the admin console; see [Getting started](/en/guide/getting-started).

## Four steps to an event

<div class="ms-steps">

### Create an application

Open "Tracking → Integration", click "Add application", save, and copy the `appKey` from the "Application created" dialog.

### Initialize the SDK

```ts
import { createTracker } from '@mugsun/track-web'

const tracker = createTracker({
  endpoint: 'http://localhost:8080',
  appKey: '<your AppKey>',
  debug: true, // prints SDK logs to the console; turn off after setup
})
```

Set `endpoint` to the backend root URL reachable from the browser. Include any prefix such as `/api` if the backend is mounted under one.

### Send an event

Reloading the page emits `$pageview` automatically. You can also send a custom event and flush immediately:

```ts
tracker.track('first_event', { source: 'docs' })
await tracker.flush()
```

### Verify in DevTools and the console

In the browser Network panel, confirm `POST /track/collect` returns HTTP 200 with a JSON body like this:

```json
{ "code": 200, "success": true, "data": { "received": 2 }, "msg": "OK" }
```

Open "Tracking → Event Analysis" and select the application. `first_event` appears right away in the table and the "Real-time event stream" below.

</div>

::: details Quick check for replay masking and privacy defaults
When `replayPlugin()` is enabled in `1.0.0`, all input values are masked to `***` by default (`maskAllInputs: true`), while password inputs and `[data-track-mask]` blocks are never recorded.

Run `console.table((await tracker.selfCheck()).items)` in DevTools to verify `ping`, `consent`, `privacy`, and `replay` checks in one shot.
:::

![The Event Analysis page with the real-time event stream below the list](/screenshots/track-event.png)

## No events?

| Symptom | Cause and fix |
| --- | --- |
| No `/track/collect` request in DevTools | Do Not Track is enabled, `enabled: false` or `optOut()` was set, or the visitor fell outside a `< 100` sample rate |
| Request URL is `…/track/collect/track/collect` | `endpoint` includes a path; stop at the backend root address |
| No status code; network or CORS error in console | Unreachable URL or proxy misconfiguration. The backend allows all origins, so verify Nginx or gateway forwards `/track/` |
| Returns HTTP 400 | `appKey` does not exist or the application is disabled; check "Integration" |
| Returns HTTP 429 | Per-IP per-minute rate limit exceeded; check if `track` runs inside a loop or render cycle |
| Returns HTTP 200, but dashboard is empty | Check the selected app and time range, or inspect server drops in [Integration health](#integration-health) |

## Self-check

Run `selfCheck()` in the browser console to diagnose client-side configuration and connectivity:

```ts
const report = await tracker.selfCheck()
console.table(report.items)
```

Each item in `items` has `id`, `status`, `message`, and `fix`. The top-level `status` reflects the worst item.

| Item | What it checks |
| --- | --- |
| `config.endpoint` | URL validity, accidental `/track` suffix, and HTTPS-to-HTTP mixed content |
| `config.appKey` | `appKey` format (no stray spaces or invalid characters) |
| `config.conflict` | Conflicting options, such as enabling API monitoring or replay without registering its plugin |
| `config.enabled` | Warns if local `enabled: false` or backend disabled state turned collection off |
| `ping` | Sends a real `GET /track/config` request to distinguish network/CORS errors, missing apps, and disabled apps |
| `sampling` | Configured sample rate and whether the current browser is sampled in |
| `consent` | Status of Do Not Track, Global Privacy Control, and `optOut()` |
| `privacy` | Warns when response body capture is on without personal-field masking, or `respectDnt` is off |
| `queue` | Local queue backlog; warns at >= 80% capacity |
| `replay` | Replay enabled without the plugin, or missing `maskTextSelector` / explicitly disabled input masking |
| `filters` | Active `beforeSend`, `ignoreErrors`, and `skipHandledErrors` settings |

Self-check sends no user data and adds nothing to the event queue. When using `@mugsun/track-web/core` directly, inject `runSelfCheck` yourself.

## Integration health

Self-check inspects the browser side. To see whether the backend received events or why it rejected them, open "Integration → Integration health".

| Column | Meaning |
| --- | --- |
| Last event received | Timestamp of the last accepted event; turns yellow after 24 hours of silence, or shows "Never" |
| Fail (7d) / Warn (7d) | Rejection and adjustment counts over the last 7 days, split by severity |
| Rejections | Per reason code: today's and 7-day counts, latest timestamp and sample note, plus a suggested fix |

All 19 backend reason codes are listed below; the admin console shows a description and fix for each:

| Code | Severity | Meaning |
| --- | --- | --- |
| `APP_DISABLED` | fail | Collection is disabled for the application; all reports are rejected |
| `BAD_PAYLOAD` | fail | Empty body, not a JSON object, or corrupted gzip stream |
| `PAYLOAD_TOO_LARGE` | fail | Single collect payload exceeds the size cap; returns HTTP 413 |
| `SCHEMA_ERROR` | fail | Missing required fields, oversized field values, or invalid event list |
| `BAD_EVENT_NAME` | fail | Custom event name breaks the naming pattern or uses the reserved `$` prefix |
| `TS_ABSURD` | fail | Timestamp is before 2020 or more than 7 days ahead of server time |
| `RATE_LIMITED` | fail | Same IP exceeded the per-minute limit for this app; returns HTTP 429 |
| `EVENT_DISABLED` | warn | Event is disabled under "Event definitions" and silently dropped |
| `CLOCK_SKEWED` | warn | Client clock differs by more than 24 hours; event is kept using server receive time |
| `BATCH_TRUNCATED` | warn | Batch contains more events than allowed; excess events are truncated |
| `QUEUE_FULL` | warn | Backend write queue is full; backpressure dropped part of the batch |
| `IDENTIFY_REJECTED` | warn | `identify` lacked a login token, or token user differed from the supplied `userId` |
| `TENANT_MISMATCH` | warn | Login token tenant differs from app tenant; event is assigned to the token's tenant |
| `REPLAY_DISABLED` | warn | SDK uploads replay chunks while session replay is disabled for the app |
| `REPLAY_TOO_LARGE` | warn | Replay chunk or session total exceeded the size cap; further chunks are rejected |
| `API_BODY_DISABLED` | warn | SDK uploads response bodies while response body capture is disabled for the app |
| `API_BODY_TOO_LARGE` | warn | Single response body exceeded the capture size limit |
| `STORAGE_FULL` | warn | Daily storage quota exhausted or free disk space below minimum; replay and bodies rejected |
| `SERVER_BUSY` | warn | Backend temporarily busy (HTTP 503); SDK retries automatically with backoff |

::: warning Rejection counts can be inflated externally
Because `appKey` is public in the browser, anyone can send malformed requests that bump rejection counters.

This only creates false alarms: it exposes no data and does not affect valid stored events. Trust `selfCheck()` when unsure.
:::

The tab uses two endpoints requiring `sys:track-app:list`, scoped to your own tenant:

| Endpoint | Returns |
| --- | --- |
| `GET /system/track/app/health/summary` | One row per app with last received time, 7-day fail/warn totals, and top three reason codes |
| `GET /system/track/app/health?appKey=` | Detailed view for one app including the `reasons` list with descriptions and fixes |

Rejection counters live in Redis by UTC date with an 8-day TTL. Unknown `appKey` values are ignored and never create Redis keys.

## Next

<div class="ms-cards">

- [Plugins](/en/track/plugins) Default plugins, session replay, and API monitoring.
- [Privacy](/en/track/privacy) Default redaction rules and masking options.
- [Error issues](/en/track/error-issues) Group errors by fingerprint and track them to resolution.

</div>
