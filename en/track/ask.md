# Ask analytics

Instead of jumping across half a dozen dashboards, type one natural-language question in Ask data to pull traffic, errors, funnels, or retention instantly.

It is strictly read-only, generates zero SQL, and works independently of the AI center—built-in English and Chinese rules work even without the AI module installed.

The page lives under Tracking → Ask data.

## How it answers

<div class="ms-flow ms-flow--3">

1. It works out from the question which kind of data you want. This step is called intent detection.
2. It calls the analysis API for that intent, the same one the analysis pages use.
3. It turns the result into a summary, metrics, a chart or a table.

</div>

Every number comes from the analysis API. The model takes part in the first step only, and only decides the intent; it cannot fill in any number.

| Situation | How the intent is detected |
| --- | --- |
| The AI module is not installed | Keyword rules |
| The AI module is installed and a default chat model is set | The model is asked first. When it cannot decide, keyword rules take over and the result carries a warning |
| The AI module is installed but disabled, or has no default chat model | Keyword rules, and every result carries a warning that the model call failed |

Only the question text and the selected number of days are sent to the model. Tracking data is never sent.

## What you can ask

| What you want | Intent | Result | Permission also needed |
| --- | --- | --- | --- |
| Funnel | `funnel` | Raw data | `sys:track-funnel:list` |
| Retention | `retention` | Raw data | `sys:track-retention:list` |
| Performance metrics | `vitals` | Table | `sys:track-perf:list` |
| Errors | `errors` | Table, first 20 groups | `sys:track-error:list` |
| People online now | `online` | Metrics | `sys:track-overview:list` |
| Regions | `geo` | Raw data | `sys:track-overview:list` |
| Top pages | `pages` | Table | `sys:track-overview:list` |
| Events | `events` | Table, first 20 kinds | `sys:track-event:list` |
| Trend | `trend` | Trend chart | `sys:track-overview:list` |
| Overview | `overview` | Metrics | `sys:track-overview:list` |

The built-in rule parser recognizes whole-word English keywords (case-insensitive) as well as Chinese keywords. The English keyword table is listed below with the intent on the left:

```text
funnel      funnel(s), conversion steps
retention   retention, retained, returning user(s), come back, came back
vitals      performance, load time, loading, slow, web vitals, vitals, lcp, inp, cls, fcp, ttfb
errors      error(s), exception(s), crash, crashes, fingerprint(s)
online      online, right now, active now, currently active
geo         region(s), geo, geography, province(s), country/countries, city/cities, heatmap, map, location(s)
pages       top page(s), popular page(s), hot page(s), most visited, page ranking, page(s) by view(s)
events      event analysis, event list, event stats, custom event(s), events, or "event <name>"
trend       trend(s), curve, over time, by day, per day, daily, time series
overview    overview, summary, pageviews, visitors, visits, sessions, bounce, traffic, how many users/people
```

When a question matches multiple intents, the higher row takes precedence. When an LLM default chat model is configured, intent detection is not limited to this vocabulary.

Ready-to-use questions for everyday standups and incident checks:

| Scenario | Question | Matched intent |
| --- | --- | --- |
| Morning traffic check | `overview of the last 7 days` | `overview` |
| Live launch monitoring | `users online right now` | `online` |
| Post-release error spike | `recent errors in the last 7 days` | `errors` |
| Top content check | `top pages` | `pages` |
| Checkout funnel | `funnel: product_view,add_cart,order_submit` | `funnel` |
| Single business event | `event order_submit` | `events` |
| Core Web Vitals check | `web vitals performance` | `vitals` |

In English funnel queries, include a colon after `funnel` and separate at least two event names with commas (for example `funnel: view,submit,done`). Unsupported questions return a helpful suggestion rather than an error.

### Time range

Pick the time range with Today, Last 7 days, or Last 30 days at the top of the page. The UI always sends the selected `days` value, so day phrases inside the question are ignored in the console.

When calling the API directly without `days`, the parser extracts the window from the question (defaulting to `7` days):

```text
<N> days / <N>-day     N, from 1 to 90
today                  1
this/last/past week    7
this/last/past month   30
```

## Using it in the admin console

<div class="ms-steps">

### Pick an application and a time range

Ask data works per application. Pick the application at the top first, then the time range.

### Type a question

A question can be up to 500 characters. Press Enter or click Ask to submit.

### Read the result

The Result card starts with a one-sentence summary and shows the detected intent under it. Below that come metrics, a trend chart, a table or raw data, depending on the type of the result.

### Open a replay

Related replays at the bottom lists the latest session replays of this application, the ones with errors first, five at most. Click "Open replay" to go to the Session Replay page.

</div>

## Permissions

The entry permission is `sys:track-ask:list`. Once the intent is known, the backend also checks the view permission of that kind of data, which is the last column of the table above.

| Situation | Result |
| --- | --- |
| No entry permission | The top of the page says the permission is missing, and no request is sent |
| Entry permission, but no permission for that kind of data | This question returns a no-permission error |
| No `sys:track-replay:list` | The result is shown as usual, and Related replays says there is no replay permission |

The entry permission is included in the main database baseline `V1__baseline.sql`; grant "Tracking → Ask data" per role as needed.

## API

`POST /system/track/ask` requires authentication and `sys:track-ask:list`. Verify it directly with `curl`:

```bash
curl -X POST "https://api.example.com/system/track/ask" \
  -H "Authorization: <your-token>" \
  -H "Accept-Language: en" \
  -H "Content-Type: application/json" \
  -d '{"appKey":"ak_your_app","question":"funnel: product_view,add_cart,order_submit","days":7}'
```

Sample response:

```json
{
  "code": 200,
  "data": {
    "intent": "funnel",
    "params": { "days": 7, "steps": "product_view,add_cart,order_submit" },
    "resultType": "raw",
    "summary": "Funnel with 3 steps (24-hour window)",
    "replays": [],
    "source": "track-analysis"
  }
}
```

| Parameter | Required | Notes |
| --- | --- | --- |
| `appKey` | Yes | The AppKey of the application |
| `question` | Yes | The question, up to 500 characters |
| `days` | No | 1 to 90. When passed, it takes precedence |

Fields of the response:

| Field | Notes |
| --- | --- |
| `intent` | The detected intent, or `unsupported` when it cannot be detected |
| `params` | The detected parameters, such as `days` and `steps` |
| `resultType` | `metrics` `series` `table` `raw` `unsupported` |
| `summary` | A one-sentence summary |
| `metrics` `series` `table` `raw` | The result itself. The one matching `resultType` is filled, and `raw` sometimes comes along |
| `replays` | Up to 5 replays, each with `sessionId` `startTime` `entryPath` `hasError` `durationMs` |
| `replayEmpty` `replayDenied` | No replays; no permission to list replays |
| `warnings` | Warnings, for example that rules were used after the model call failed |
| `source` | Always `track-analysis` |

A question that cannot be detected still returns HTTP 200, with `resultType` set to `unsupported` and a rephrasing suggestion in `summary`.

The backend localizes `summary` and `warnings` based on the `Accept-Language` header, returning English automatically in the English console.

::: details Tips and common pitfalls
- Question says "last 30 days" but the console queries 7 days: the console's top time-range selector always overrides day phrases in the text; omit `days` in direct API calls to parse the window from the question.
- Funnel reports missing steps: provide at least two comma-separated event names, and include a colon in English queries (`funnel: step_a,step_b`).
- Permission denied despite having `sys:track-ask:list`: after resolving the intent, the backend also checks the underlying page permission (such as `sys:track-error:list` for errors).
- Data privacy with LLMs: only the question text and `days` are sent to the model—raw events and metric values never leave your backend.
:::

## Viewing the page without a backend

When developing the admin console, set the environment variable `VITE_TRACK_ASK_MOCK` to `true` and the page uses local fake data instead. It only works in development mode and has no effect after a build.

## Next

<div class="ms-cards">

- [AI center](/en/pc/ai-center) Set a default chat model so that Ask data detects intents with a model.
- [Error issues](/en/track/error-issues) Assign the errors you find to someone and follow them until they are fixed.
- [Spatial behavior](/en/track/spatial) See on a map where events happen.

</div>
