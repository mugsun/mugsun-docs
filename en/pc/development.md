# Local development

Run `mugsun-pc` locally against a live backend. This page covers scripts, quality gates, end-to-end suites, session storage and adding a new page.

## Prerequisites

| Dependency | Requirement |
| --- | --- |
| Node.js | `22.13` or later |
| pnpm | `11.11` or later; `package.json` pins `pnpm@11.28.2` |
| Backend | [mugsun-boot](/en/boot/) `1.0.0` running on port `8080`, see [Getting started](/en/guide/getting-started) |

`@mugsun/track-web 1.0.0` installs directly from npm; you do not need to clone `mugsun-track`.

## Start it

<div class="ms-steps">

### Install dependencies

```bash
git clone https://github.com/mugsun/mugsun-pc.git && cd mugsun-pc
pnpm install
```

### Start the dev server

```bash
pnpm dev
```

Once Vite prints the local URL, your browser opens <http://localhost:3006>.

### Sign in and verify

Sign in as `admin` with the `MUGSUN_INIT_PASSWORD` set on the backend and confirm the workbench loads with zero console errors.

</div>

In development, requests starting with `/api` have the `/api` prefix stripped and are proxied to the backend.

| Need | Edit |
| --- | --- |
| Backend address | `VITE_API_PROXY_URL` in `.env.development`, default `http://localhost:8080` |
| Frontend port | `VITE_PORT` in `.env`, default `3006` |

If you change the frontend port, update `MUGSUN_FRONT_URL` on the backend as well so CORS and OAuth callbacks stay aligned.

::: details Proxy or decryption errors during setup
- **HTTP 502 or connection refused**: run `curl http://localhost:8080/ping` to confirm the backend is up on the expected port.
- **"Failed to decrypt encrypted payload"**: the backend restarted with a fresh transport key; refresh the page to fetch the new key, see [FAQ](/en/guide/faq#transport-key).
- **Debugging local `mugsun-track` source**: add `@mugsun/track-web=link:../mugsun-track` to `.npmrc` and rerun `pnpm install`.
:::

## Common commands and quality gates

| Command | What it does |
| --- | --- |
| `pnpm dev` / `pnpm serve` | Start the dev server / preview the `dist/` bundle |
| `pnpm build` / `pnpm typecheck` | Type-check and build / type-check only |
| `pnpm gen:api` | Generate `src/types/api/openapi.d.ts` from `/v3/api-docs` |
| `pnpm test` | Run Vitest unit and property tests (871 tests) |
| `pnpm test:mutation` | Run StrykerJS mutation tests (90% threshold on HTTP error & i18n) |
| `pnpm test:ui-check` | Run backend-free [UI self-check](/en/pc/ui-check) (ZH/EN × light/dark) |
| `pnpm test:smoke` | Live golden smoke test (zero mock: login, WS handshake, core pages) |
| `pnpm test:patrol` | Full-menu headless patrol asserting zero console and network errors |
| `pnpm test:e2e` | Playwright end-to-end suites, see [below](#e2e) |
| `pnpm check:cdc` / `pnpm check:wild-buttons` | Cross-stack contract check / AST button-action guard |
| `pnpm check:dist-eval` / `pnpm check:dist-budget` | Verify zero `eval` in `dist/` / enforce bundle size budget |
| `pnpm lint` / `pnpm fix` | ESLint check / auto-fix |

## Add a page

<div class="ms-steps">

### Implement the backend endpoint

Add the controller on the backend and annotate it with `@SaCheckPermission`; see [Your first CRUD](/en/boot/tutorial/first-crud).

### Sync API types

```bash
pnpm gen:api
```

### Register menu and button permissions

Register the route and button permission codes under "System Settings → Menus". Sidebar menus and routes are delivered by `/auth/info`.

### Build the view and verify

Place core pages under `src/views/`; place optional modules under `modules/<name>/` with a `VITE_ENABLE_<NAME>` switch. Run `pnpm test:ui-check` before committing.

</div>

To disable any of the three built-in optional modules, see [Turn off optional modules](/en/pc/#turn-off-optional-modules).

## Access mode and CORS

Both variables live in `.env` and are evaluated at build time.

| Variable | Default | Notes |
| --- | --- | --- |
| `VITE_ACCESS_MODE` | `backend` | Source of menus and permissions: `backend` or `frontend` |
| `VITE_WITH_CREDENTIALS` | `false` | When `true`, cross-origin requests include cookies |

- `backend`: menus and button permissions come from the backend API; required for production.
- `frontend`: menus and permissions come from frontend route config; suited only for prototypes.

Enable `VITE_WITH_CREDENTIALS=true` only when deploying on separate origins that require cookies, and allow credentials on the backend as well.

## End-to-end tests {#e2e}

The Playwright suites talk to a live backend without solving captchas, so they are split into two runs.

| Suite | Command | Backend requirement |
| --- | --- | --- |
| Main suite | `pnpm test:e2e` | Captcha off; PowerJob Server reachable on port `7700` |
| Captcha-on suite | `pnpm test:e2e:captcha-on` | Captcha kept on (default) |

For both suites, start the frontend on port `3007` with `pnpm dev:e2e` and point `MUGSUN_FRONT_URL` to that port.

### Main suite

- Turn captcha off with `mugsun.captcha.enabled=false` or via the platform tenant captcha switch.
- The suite probes `/auth/captcha/config` first and fails immediately if captcha is still enabled or unreachable.
- Scheduled-job specs require `--powerjob.worker.enabled=true` and fail immediately if port `7700` is unreachable.

To let the test runner start local PowerJob containers automatically, pass `E2E_START_POWERJOB=1`:

```bash
E2E_START_POWERJOB=1 E2E_POWERJOB_CONTAINERS=my-pj-db,my-pj pnpm test:e2e
```

Container names are comma-separated and default to `powerjob-mysql,powerjob-server`.

### Captcha-on suite

- Specs live in `e2e/captcha-on/` and do not need PowerJob.
- They assert that login, registration and password-reset SMS requests without `captchaToken` return HTTP 200 with business code `40013`.
- When the backend explicitly returns `enabled=false`, the cases skip with an explanatory message.

## Where the session is stored {#where-the-session-is-stored}

| Data | Storage | Cleared when |
| --- | --- | --- |
| Access token, refresh token, login flag | `sessionStorage`, key `sys-v{version}-user-session` | The tab is closed |
| Language, user profile, search history | `localStorage` | Cleared manually or on tenant switch |
| Lock-screen passcode | Memory only (salted SHA-256 hash) | The page is reloaded |

Reloading the same tab preserves the session, while opening a new tab or restarting the browser requires signing in again to reduce XSS token exposure.

Login and `@ApiEncrypt` / `@ApiDecrypt` endpoints use SM2 and SM4-GCM transport encryption automatically; see [Keys and encryption](/en/boot/crypto-keys).

::: warning The lock screen is not a security boundary
The lock screen only hides the UI locally in the browser; reloading the page unlocks it without contacting the backend.
:::

## Profile avatar

The user center uploads avatars to `POST /auth/avatar/upload`.

- Accepts `png`, `jpg`, `jpeg`, `gif` and `webp` up to 2 MB.
- Updates both the profile page and the top bar immediately on success.
- Avatars are served at `/auth/avatar/raw/{id}` without login so they can be used directly in `<img src>`.

See [Permissions: avatars](/en/boot/permissions#avatars) for server-side validation rules.

## Next steps

<div class="ms-cards">

- [Admin console overview](/en/pc/) Module layout, page inventory and verified baseline.
- [UI self-check](/en/pc/ui-check) Layout, focus and live-backend smoke gates.
- [Docker deployment](/en/pc/deploy-docker) Build the non-root Nginx image and configure gateways.
- [Install & setup](/en/track/install) Integrate `@mugsun/track-web` into your own app.

</div>
