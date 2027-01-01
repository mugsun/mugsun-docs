# Local development

Get `mugsun-pc` running with Vite HMR against a live backend in three minutes, then verify every change with the built-in unit, UI, and live smoke gates.

## Prerequisites

| Dependency | Requirement |
| --- | --- |
| Node.js | `22.13` or later |
| pnpm | `11.11` or later; `package.json` pins `pnpm@11.28.2` |
| Backend | [mugsun-boot](/en/boot/) `2.0.0` running on port `8080`, see [Getting started](/en/guide/getting-started) |

`@mugsun/track-web 1.0.0` installs directly from npm—no sibling `mugsun-track` clone required.

## Start it

<div class="ms-steps">

### Confirm the backend is reachable

```bash
curl http://localhost:8080/ping
```

Verify the backend answers before starting Vite so the login page loads cleanly on first open.

### Install dependencies and start HMR

::: code-group

```bash [GitHub]
git clone https://github.com/mugsun/mugsun-pc.git && cd mugsun-pc
pnpm install
pnpm dev
```

```bash [Gitee (CN mirror)]
git clone https://gitee.com/mugsun/mugsun-pc.git && cd mugsun-pc
pnpm config set registry https://registry.npmmirror.com
pnpm install
pnpm dev
```

:::

Vite opens the login page automatically at <http://localhost:3006>.

### Sign in and verify

Sign in as `admin` using the backend `MUGSUN_INIT_PASSWORD`. Seeing the workbench cards render with zero console errors confirms your local setup.

</div>

In development, every `/api` request strips the `/api` prefix and proxies to the backend.

| Need | Edit |
| --- | --- |
| Change backend URL | `VITE_API_PROXY_URL` in `.env.development` (default `http://localhost:8080`) |
| Change frontend port | `VITE_PORT` in `.env` (default `3006`) |

Whenever you change the frontend port, update `MUGSUN_FRONT_URL` on the backend to match so CORS and OAuth callbacks stay aligned.

::: details Proxy or decryption errors during setup
- **HTTP 502 or connection refused**: confirm `curl http://localhost:8080/ping` succeeds and matches `VITE_API_PROXY_URL`.
- **"Failed to decrypt encrypted payload"**: the backend restarted with a fresh ephemeral transport key; reload the tab to fetch the new key, see [FAQ](/en/guide/faq#transport-key).
- **Developing against local `mugsun-track`**: add `@mugsun/track-web=link:../mugsun-track` to `.npmrc` and rerun `pnpm install`.
:::

## Common commands and quality gates

| Command | What it does |
| --- | --- |
| `pnpm dev` / `pnpm serve` | Start the Vite dev server / preview the `dist/` bundle |
| `pnpm build` / `pnpm typecheck` | Type-check and build / type-check only |
| `pnpm gen:api` | Generate `src/types/api/openapi.d.ts` from `/v3/api-docs` |
| `pnpm test` | Run Vitest and property tests (3083 unit tests in the last reported run, 218 test files now) |
| `pnpm test:mutation` | Run StrykerJS mutation tests (90% threshold on HTTP error & i18n) |
| `pnpm test:ui-check` | Run backend-free [UI self-check](/en/pc/ui-check) (ZH/EN × light/dark) |
| `pnpm test:smoke` | Live golden smoke test (zero mock: login, WS handshake, core pages) |
| `pnpm test:patrol` | Full-menu headless crawler asserting zero console and network errors |
| `pnpm test:e2e` | Playwright end-to-end suites, see [below](#e2e) |
| `pnpm run verify:visual --interactive` | [Inspect a route and its interactive states](#visual) pixel by pixel |
| `pnpm check:cdc` / `pnpm check:wild-buttons` | Cross-stack contract check / AST button-action guard |
| `pnpm check:dist-eval` / `pnpm check:dist-budget` | Enforce zero `eval` and bundle size budgets in `dist/` |
| `pnpm lint` / `pnpm fix` | ESLint check / auto-fix |

## Preview a business module {#scaffold}

Run this command from the PC root. The preview lists the API, views, unit test and both locale files.

```bash
pnpm run gen:module -- --name purchase-order --domain biz \
  --title 采购单 --en "Purchase orders" --layout crud --dry-run
```

Choose `crud`, `tree-table`, `master-detail` or `cockpit` for the layout. Review the paths and remove `--dry-run` to write the files.

Six ESLint rules inspect Vue and script ASTs for issues including route roots, dialog dismissal and permissions on destructive actions.

Two Stylelint rules flag literal hex colors and unscoped `:deep()` selectors. Use the [full-stack guide](/en/guide/ai-workflow#checks) to run `--fix` on changed files.

The dialog backdrop policy supports automatic fixes. Review permission codes and theme colors against your requirements.

## Audit an interactive page pixel by pixel {#visual}

Keep the backend and PC dev server running. Open a second terminal in the `mugsun-pc` root and replace the example with the actual menu route, omitting hashes and query parameters.

```bash
pnpm exec playwright install chromium
pnpm run verify:visual --route /biz/purchase-order --dry-run
pnpm run verify:visual --interactive --route /biz/purchase-order --login \
  --out test-results/visual/biz-purchase-order
```

For protected routes, use `--login` and sign in with a test account. Give each route its own `--out` directory so screenshots and reports from one run cannot overwrite another route’s results.

Preview the eight combinations, then check Chinese and English in both themes at 1440×900 and 390×844.

1. Run a search, open the approval dialog and submit an empty required field. Check that the error is visible, focus moves correctly and the dialog stays on screen.
2. Review each PNG alongside `report.json` in the route’s output directory. Look for wrong routes, blank views, clipped labels and horizontal overflow.
3. Fix issues, rebuild and replay the same interactions at the failing size. Compare the new screenshots and verify that saved changes survive a refresh.

During [autonomous delivery](/en/guide/ai-workflow#autopilot), `mugsun-autopilot` calls `mugsun_ux_audit_playbook` with `target: "pc"` and the changed paths in `routes`. Follow the plan and record the observed results.

## Add a page

<div class="ms-steps">

### Implement the backend endpoint

Add the controller on the backend and annotate it with `@SaCheckPermission`; see [Your first CRUD](/en/boot/tutorial/first-crud).

### Sync OpenAPI types

```bash
pnpm gen:api
```

Reads `/v3/api-docs` from your running backend and updates `src/types/api/openapi.d.ts`.

### Register menu and button permissions

Register the route and button permission codes under "System Settings → Menus". Sidebar menus and routes are delivered automatically by `/auth/info`.

### Build the view and run gates

Place core views in `src/views/`, or optional modules in `modules/<name>/` behind a `VITE_ENABLE_<NAME>` flag. Run `pnpm test:ui-check` and `pnpm test:smoke` before committing.

</div>

To disable any of the three built-in optional modules, see [Turn off optional modules](/en/pc/#turn-off-optional-modules).

## White-label branding and auth stage {#white-label}

Rebranding requires zero raster image edits: update `systemInfo.name` (and optional `systemInfo.logo`) in `src/config/index.ts`.

When `name` is not `Mugsun` and `logo` is unset, `src/utils/brand/brandMeta.ts` automatically renders a 1–2 character theme-colored monogram badge in `AuthBrandLogo` and `ArtLogo`.

Configure authentication page layout and artwork in `src/config/modules/authStage.ts` (`AppConfig.authStage`):

| Field | Options and behavior | Default |
| --- | --- | --- |
| `layout` | `'split'` (generous split-screen) or `'center'` (minimal centered card) | `'split'` |
| `pattern` | Backdrop texture: `'grid'`, `'fluted'`, `'minimal'`, or `'custom'` | `'grid'` |
| `heroStyle` | Split hero: `'artwork'`, `'minimal'`, or `'custom'` | `'artwork'` |
| `heroImage` | `{ light?: string; dark?: string }` override when `heroStyle` is `'custom'` | Unset |
| `customImage` | `{ light?: string; dark?: string }` override when `pattern` is `'custom'` | Unset |
| `headline` | Split headline (i18n key or literal text) | `'login.leftView.title'` |
| `subtitle` | Split subtitle (i18n key or literal text) | `'login.leftView.subTitle'` |
| `copyright` | Footer copyright text; set `false` or empty string to hide | `'© 2026 Mugsun'` |

- Login, 403/404/500 exception pages, `ArtScreenLock`, OAuth/social/privacy companion pages, and the Settings drawer all share zero-image HTML/CSS frosted glass with inline lightweight SVG.
- Core components: `AuthHeroArtwork`, `ArtExceptionArtwork`, `ArtAmbientBackdrop`, and `SettingPreviewThumb`.
- `vite.config.ts` enables `lightningcss` downleveling (`chrome100`, `safari15.4`) alongside `compat-fallback.scss` static fallbacks for `color-mix()`.

## Access mode and CORS

Both build-time flags live in `.env`:

| Variable | Default | Notes |
| --- | --- | --- |
| `VITE_ACCESS_MODE` | `backend` | Source of menus and permissions: `backend` or `frontend` |
| `VITE_WITH_CREDENTIALS` | `false` | When `true`, cross-origin requests carry cookies |

- `backend`: menus and button permissions come from the backend API; required in production.
- `frontend`: menus and permissions come from frontend route config; suited only for prototypes.

Enable `VITE_WITH_CREDENTIALS=true` only for cross-origin deployments requiring cookies, and allow credentials on the backend too.

## End-to-end tests {#e2e}

The Playwright suites run against a live backend without solving captchas, so they are split into two runs:

| Suite | Command | Backend requirement |
| --- | --- | --- |
| Main suite | `pnpm test:e2e` | Captcha off; PowerJob Server reachable on port `7700` |
| Captcha-on suite | `pnpm test:e2e:captcha-on` | Captcha kept on (default) |

Start the frontend on port `3007` with `pnpm dev:e2e` and point `MUGSUN_FRONT_URL` to that port before running either suite.

### Main suite

- Disable captcha with `mugsun.captcha.enabled=false` or through the platform tenant captcha switch.
- The runner probes `/auth/captcha/config` first and fails immediately if captcha is still on or unreachable.
- Scheduled-job specs require `--powerjob.worker.enabled=true` and fail immediately if port `7700` cannot be reached.

To let the runner start local PowerJob containers automatically, set `E2E_START_POWERJOB=1`:

```bash
E2E_START_POWERJOB=1 E2E_POWERJOB_CONTAINERS=my-pj-db,my-pj pnpm test:e2e
```

Container names are comma-separated and default to `powerjob-mysql,powerjob-server`.

### Captcha-on suite

- Specs live in `e2e/captcha-on/` and need no PowerJob instance.
- They verify that login, registration, and password-reset SMS calls without `captchaToken` return HTTP 200 with business code `40013`.
- When the backend returns `enabled=false`, the cases skip cleanly with a reason.

## Where the session is stored {#where-the-session-is-stored}

| Data | Storage | Cleared when |
| --- | --- | --- |
| Access token, refresh token, login flag | `sessionStorage`, key `sys-v{version}-user-session` | The tab is closed |
| Language, user profile, search history | `localStorage` | Cleared manually or on tenant switch |
| Lock-screen passcode | Memory only (salted SHA-256 hash) | The page is reloaded |

Reloading the same tab preserves the session, while opening a new tab or restarting the browser asks for sign-in again to limit XSS token exposure.

Login and `@ApiEncrypt` / `@ApiDecrypt` calls use SM2 and SM4-GCM transport encryption automatically; see [Keys and encryption](/en/boot/crypto-keys).

::: warning The lock screen is not a security boundary
The lock screen only hides the UI locally in the browser; reloading the page unlocks it without contacting the backend.
:::

## Profile avatar

The user center uploads avatars via `POST /auth/avatar/upload`.

- Accepts `png`, `jpg`, `jpeg`, `gif`, and `webp` up to 2 MB.
- Updates both the profile page and top bar immediately on success.
- Avatars are served at `/auth/avatar/raw/{id}` without sign-in so they work directly in `<img src>`.

See [Permissions: avatars](/en/boot/permissions#avatars) for server-side validation rules.

## Next steps

<div class="ms-cards">

- [Admin console overview](/en/pc/) Module layout, page inventory, and verified baseline.
- [UI self-check](/en/pc/ui-check) Layout, focus, and live-backend smoke gates.
- [Docker deployment](/en/pc/deploy-docker) Build the non-root Nginx image and configure gateways.
- [Install & setup](/en/track/install) Integrate `@mugsun/track-web` into your own app.

</div>
