# Content Security Policy (CSP)

The non-root admin console Nginx image ships dual-header CSP out of the box: audit routes in `report-only` mode first, then switch to zero-`eval` `enforce` blocking for production.

This page covers the rollout steps, startup allow-list rules, dual-header directives and the automated CSP end-to-end check.

## Turn on blocking

<div class="ms-steps">

### Run in report-only mode first

The default `MUGSUN_CSP_MODE=report-only` logs violations without blocking. See [Docker deployment](/en/pc/deploy-docker) to start the container.

Browse your active pages and verify the browser console reports no unexpected CSP violations.

### Switch to `enforce`

```bash
docker run -d -p 8088:8080 \
  -e MUGSUN_API_UPSTREAM=http://<backend-host>:8080 \
  -e MUGSUN_CSP_MODE=enforce \
  mugsun/pc:local
```

### Verify response headers

```bash
curl -sI http://localhost:8088/ | grep -i '^content-security-policy'
```

Expect two headers: `Content-Security-Policy` and `Content-Security-Policy-Report-Only`.

</div>

::: warning Always use enforce on public deployments
`report-only` observes without blocking and provides no active defense; public deployments must run in `enforce` mode.
:::

## The four variables

| Variable | Default | Notes |
| --- | --- | --- |
| `MUGSUN_CSP_MODE` | `report-only` | `report-only` logs only; `enforce` blocks violations |
| `MUGSUN_CSP_REPORT_URI` | empty | Violation collector endpoint; omitted headers when empty |
| `MUGSUN_CSP_TILE_HOSTS` | empty | Extra map tile origins allowed, space-separated |
| `MUGSUN_CSP_TRACK_HOSTS` | empty | Extra analytics origins allowed, space-separated |

Map tiles route through same-origin `/api/system/gis/tile` by default, so `MUGSUN_CSP_TILE_HOSTS` is usually left empty.

### Startup allowlist validation

`15-mugsun-gateway.sh` validates all four variables on startup and aborts with a clear message on invalid entries:

| Variable | Accepted | Rejected |
| --- | --- | --- |
| `MUGSUN_CSP_MODE` | `report-only`, `enforce` | Anything else |
| Host variables | `https://tile.example.com`<br>`https://*.example.com`<br>`wss://ws.example.com:8443` | `*`<br>`https://*`<br>`http://tile.example.com` |
| `MUGSUN_CSP_REPORT_URI` | `/api/csp-report`<br>`https://csp.example.com/report` | `http://csp.example.com`<br>`//csp.example.com` |

- Host entries must begin with `https://` or `wss://` plus an explicit hostname; `*.` is valid only as a leading subdomain wildcard.
- Reports carry page URLs, so `MUGSUN_CSP_REPORT_URI` accepts only `https://` URLs or same-origin `/` paths, never plain `http://`.

## Policy directives and dual headers

Base policy emitted in `enforce` mode with no extra hosts or report endpoint:

```text
default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self';
worker-src 'self' blob:; child-src 'self' blob:; frame-src 'self'; media-src 'self' blob:;
manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'
```

| Directive | Purpose |
| --- | --- |
| `script-src 'self'` | Blocks `eval`, inline scripts and `https:` wildcards |
| `style-src 'unsafe-inline'` | Supports Element Plus runtime inline styles |
| `worker-src blob:` | Required by Cesium 3D web workers |
| `media-src blob:` | Required by MSE video playback |
| `img-src` / `connect-src` | Keeps map vendor origins out by proxying tiles same-origin |

| Mode | Header | Policy |
| --- | --- | --- |
| `report-only` | `Content-Security-Policy-Report-Only` | Base policy above |
| `enforce` | `Content-Security-Policy` | Base policy above |
| `enforce` | `Content-Security-Policy-Report-Only` | Base policy minus `'unsafe-inline'` in `style-src` to preview tighter hardening |

### Collecting violation reports

When `MUGSUN_CSP_REPORT_URI` is set, browsers POST violation JSON without authentication (rate-limit your collector).

The backend ships `/api/csp-report` only in [read-only demo mode](/en/boot/demo-mode); supply your own collector elsewhere.

## Limits in blocking mode

| Feature | Behavior | Mitigation |
| --- | --- | --- |
| Form designer | Inline rule functions and formulas do not run (logs 1 eval violation) | Use component events or backend rules |
| Menu icons | Icons missing from the offline bundle render blank | Regenerate the offline icon set below |
| External iframe menus | Blocked by `frame-src 'self'` | Open external links in a new tab |
| Session replay | External images and fonts from recorded pages fail to load | Visual fidelity only; leave policy strict |

## Frontend rules {#frontend}

- Never use `eval` or `new Function`; production builds enforce zero `eval` via `pnpm check:dist-eval`.
- Keep inline scripts out of `index.html`; theme bootstrap runs from `/theme-init.js`.
- Icons load exclusively from the offline bundle with zero calls to `api.iconify.design`.

::: details Offline icons and common CSP pitfalls
- Icons referenced in frontend source are scanned automatically; icons stored only in backend menu tables must be listed in `scripts/offline-icons.extra.txt` and rebuilt with the command at the top of `scripts/gen-offline-icons.mjs`.
- Inline formulas in FormCreate violate `script-src 'self'` (no `eval`); move dynamic logic to component events or backend rules.
- Neither `pnpm dev` nor `pnpm serve` emits CSP headers; always validate blocking mode against the Nginx container or `scripts/ci/run-csp-e2e.sh`.
:::

## Check blocking mode {#check}

Run the automated CSP end-to-end suite locally (also executed by CI on every push):

```bash
scripts/ci/run-csp-e2e.sh
```

- Requires Docker, OpenSSL and sibling `mugsun-core`, `mugsun-boot` and `mugsun-pc` directories.
- Generates ephemeral keys, boots the stack in `enforce` mode and tears down afterward; prefix `KEEP=1` to keep containers for inspection (`test-results/csp/`).

| Verification | Assertion |
| --- | --- |
| Response headers | Blocking policy active with zero `unsafe-eval`, `*` or `https:` |
| All menus & locales | Zero blocked violations across routes; ZH/EN switching intact |
| Offline icons & maps | Zero external icon requests; 2D and 3D maps load cleanly |
| WebSocket & injection | Same-origin WS succeeds, forged origin rejected; inline handler blocked and reported |
| Analytics, replay & collector | Uploads and playback unblocked; reports stripped of query params and rate-limited (429) |

::: tip Run against the Nginx image only
Neither `pnpm dev` nor `pnpm serve` emits CSP headers, so always validate blocking mode against the container image.
:::

## Next steps

<div class="ms-cards">

- [Docker deployment](/en/pc/deploy-docker) Build the non-root image and configure front gateways.
- [Tile proxy security](/en/pc/gis-tile-security) See how same-origin tile proxying and SSRF blocks work.
- [Security & engineering quality](/en/guide/security) Review full-stack hardening and supply-chain gates.

</div>
