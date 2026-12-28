# Behavioral captcha

Login, registration, password reset, and SMS verification code endpoints are protected by a built-in five-type behavioral captcha with zero third-party SaaS dependencies.

This page covers backend challenge types, endpoints, rate limits, and private assets. For the UI widget, see [Behavioral captcha in the admin console](/en/pc/captcha).

![Behavioral captcha modal displaying the slider puzzle challenge](/screenshots/pc/captcha-dialog.png)

## Five challenge types

| Type | Code | User interaction |
| --- | --- | --- |
| Slider | `SLIDER` | Drag puzzle piece into the real cutout among decoy cutouts |
| Rotate | `ROTATE` | Drag slider to rotate circular image upright |
| Word click | `WORD_CLICK` | Click 3–4 characters in sequence to form a phrase |
| Icon click | `ICON_CLICK` | Click 3 target icons in the requested order |
| Jigsaw | `JIGSAW` | Reassemble a shuffled 2×2 puzzle |

All five types are enabled by default. The server picks one randomly from the tenant's enabled pool—clients cannot choose a type—and answers are verified once on the server.

## Integration flow

<div class="ms-flow">

1. Call `GET /auth/captcha/config?scene=&clientId=&tenantId=` to check whether to show the captcha.
2. Call `POST /auth/captcha/challenge` to receive images, challenge `type`, and `captchaId`.
3. Submit pointer trajectory or key presses to `POST /auth/captcha/verify` to exchange for a one-time `captchaToken`.
4. Include `captchaToken` in `/auth/login`, `/auth/register`, `/auth/sms-code`, or `/auth/forget-code`.

</div>

`scene` accepts `login`, `register`, `sms`, or `forget`. Tokens bind to the original scene, client, and tenant, and expire immediately on first consumption.

`inputMode` supports `pointer` and `keyboard`. Keyboard challenges draw only from `SLIDER` and `ROTATE`; if neither is enabled, the server returns `40015` and writes a rate-limited audit entry.

## Settings

Full keys and defaults live under `mugsun.captcha` in `application.yml`:

```yaml
mugsun:
  captcha:
    enabled: true
    store: redis          # redis | memory (memory is dev-only and fails startup in prod)
    default-types: SLIDER,WORD_CLICK,ROTATE,ICON_CLICK,JIGSAW
    slider:
      tolerance-px: 6
      expire-seconds: 120
      token-expire-seconds: 120
      decoy-count: 2      # 0–3 same-silhouette decoy cutouts
      keyboard-step-px: 4
      bind-ip: false
      bind-ua: false      # true in prod
    rotate:
      tolerance-deg: 10
      keyboard-step: 5
    click:
      seed-warp-strength: 0.14   # per-challenge mesh warp strength for ICON_CLICK (0 disables)
      words-file: ""             # private word list path; blank uses built-in list
    background:
      dir: classpath:captcha/bg/
      rotate: random             # random | round-robin
      reload-seconds: 600
    icon-dir: classpath:captcha/icons/
    rate-limit:
      challenge-per-minute: 30
      global-challenge-per-second: 200
      verify-fail-max: 5         # 10-min lockout window (keyboard-fail-max: 3)
      sms-phone-per-day: 10
      sms-ip-per-hour: 20
      sms-phone-per-minute: 5
      sms-ip-per-minute: 30
```

### Tenant switch {#tenant-switch}

Captcha is on by default for every tenant. Platform superadmins can configure tenants in the console ([Per-tenant settings](/en/pc/captcha#tenant)) or call `POST /system/tenant/captcha`:

```json
{ "id": 1, "enabled": true, "types": ["SLIDER", "ROTATE"] }
```

- `enabled=false` affects only that tenant, propagates across nodes within 60 seconds, and writes an audit record.
- Passing `null` or `[]` for `types` resets to `default-types`; omitting both `SLIDER` and `ROTATE` returns `data.warning` that keyboard users will get `40015`.
- SMS code sending checks only the global switch plus phone/IP rate limits; `sys_client.captcha_enabled` is not used.

::: warning Disabling captcha weakens brute-force defense
Turning off the global or tenant switch leaves only login lockout and rate limits. Use this only briefly during debugging or frontend rollouts.
:::

## Tolerance, replay protection, and auxiliary limits

### Rotation tolerance and replay check {#rotate-tolerance}

Rotation allows ±10° tolerance (angles are multiples of `keyboard-step` in 30°–330°), validates drag-distance continuity against submitted angle, and blocks trajectory replay for 10 minutes.

### Limitations of auxiliary types {#rotate-limits}

`ROTATE` and `ICON_CLICK` are auxiliary types—even with opaque hole fills, feathering, and `seed-warp` distortion, they must not be used as the sole defense.

Always keep `SLIDER`, `WORD_CLICK`, or `JIGSAW` enabled alongside them in production; enabling only auxiliary types triggers a warning on save.

## Replace default assets before launch

Default backgrounds (24), rotation images (28), icons (60), and the 477-word list are public in the open-source repo. Replace them with private assets and rotate periodically:

`rot-01..16` are 240×240 and `rot-17..28` are full-bleed 480×270 16:9 images cropped to a circle on the server; bundled backgrounds and icons are re-encoded for smaller package size.

| Asset | Property | Production guidance |
| --- | --- | --- |
| Backgrounds & rotation | `background.dir`, `rotate.dir` | Supply 20+ owned/licensed 640×360 images (≤200KB each) |
| Word list | `click.words-file` | One 3–4 char phrase per line (within bundled font subset), `#` comments |
| Icon library | `icon-dir` | Include `manifest.json` (`slug`, `name_zh`, `name_en`, `confusable`) and `<slug>.png` |

In `prod`, startup logs warn if built-in repository assets are still active or `words-file` is unset.

## Error codes

Captcha errors return HTTP `200` with `R.code` (verify body max 32KB; oversized payloads also return `40011`):

| code | Meaning and client handling |
| --- | --- |
| `40010` | Challenge expired (default 120s); fetch a fresh challenge |
| `40011` | Verification failed (no specific hint); fetch a fresh challenge |
| `40012` | Rate-limited or locked; retry after `data.retryAfter` seconds |
| `40013` | Missing, reused, expired, or mismatched `captchaToken`; prompt captcha |
| `40014` | Captcha not required for current scene |
| `40015` | Keyboard challenge requested while neither `SLIDER` nor `ROTATE` is enabled |
| `40016` | Enabled challenge types unavailable (e.g., broken icon manifest); do not auto-retry |

::: details Forgot-password anti-enumeration, SMS order, curl check, and Redis keys
Quickly verify captcha challenge generation from the terminal (signing in without `captchaToken` returns `40013`):

```bash
curl -s 'http://localhost:8080/auth/captcha/config?scene=login'
curl -s -X POST http://localhost:8080/auth/captcha/challenge \
  -H 'Content-Type: application/json' -d '{"scene":"login"}' | jq '{type: .data.type, captchaId: .data.captchaId}'
```

- `/auth/forget-code` sends email asynchronously and always returns the same generic success message regardless of account existence or SMTP state to prevent user enumeration.
- `/auth/sms-code` checks in order: IP burst (30/min) → read-only daily quota → consume `captchaToken` → phone burst (5/min) → atomic daily quota → send, so invalid tokens never exhaust a victim's phone quota.
- Keep `bind-ua: true` in production; enable `bind-ip` selectively because mobile carriers rotate egress IPs frequently.
- Redis keys live under `mugsun:captcha:v2:` (`challenge:`, `token:`, `rl:*`, `fail:*`, `lock:<ip>` with IPv6 `:` replaced by `_`). Unlock an IP via `redis-cli DEL 'mugsun:captcha:v2:lock:<ip>'`.
:::

## Next steps

<div class="ms-cards">

- [Behavioral captcha in the admin console](/en/pc/captcha) Frontend rendering, keyboard support, and error handling.
- [Configuration](/en/boot/configuration) Full auth and rate-limit settings reference.
- [Security checklist](/en/boot/security-checklist) Verify captcha and production defaults before launch.

</div>
