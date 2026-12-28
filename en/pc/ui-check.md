# UI self-check and quality gates

The admin console ships two automated verification layers: a backend-free Playwright UI self-check across four locale/theme projects (required CI gate `UI self-check`), plus live-backend smoke, menu patrol, contract and mutation gates.

Follow the three-step local check below before committing changes to forms, dialogs, standalone apps or core HTTP utilities.

## What UI self-check verifies

| Spec file | Coverage |
| --- | --- |
| `form-layout.spec.ts` | Walks discovered routes, submits add/edit dialogs empty and checks validation messages and labels have no overlap or clipping |
| `auth-ux.spec.ts` | Asserts 60fps zero-jitter Account/SMS switching (`drift <= 0.5px`, `CLS === 0`), zero static photos, palette sync, non-black dark surface, keyboard roving, 3-viewport zero overflow, and Register/Forget-Password pages |
| `standalone-apps.spec.ts` | Opens every standalone `createApp` app and asserts zero console errors |
| `ai-drawer-focus.spec.ts` | Verifies AI assistant drawer focus entry, Tab focus ring and Esc focus return |
| `feedback-attachment.spec.ts` | Checks the feedback attachment column and image preview dialog |
| `flow-user-select.spec.ts` | Checks user pickers in Todo Workbench and Approval Center |

- Specs live in `e2e-ui/` and mock APIs in the browser (no backend required) at a fixed 1440×900 viewport.
- Every spec executes across four projects: `zh-light`, `en-light`, `zh-dark` and `en-dark`.

### Form layout details {#form-layout}

- Routes are discovered automatically, including form pages with required fields (search bars without required fields are skipped).
- Validation messages must not overlap sibling form items, get clipped by ancestor `overflow`, or overflow the viewport; labels must not truncate.

### AI drawer focus details {#ai-drawer}

- Opening focuses the input box; tabbing to the model selector renders a 2px `:focus-visible` ring; pressing Esc returns focus to the AI tab.
- Even while loading or after load failure, the 48px header and close button stay interactive.

## Run UI self-check locally

```bash
pnpm install
pnpm exec playwright install chromium
pnpm test:ui-check
```

Install Chromium only on the first run. The runner starts and stops a dev server on port `3092` automatically.

| Goal | Command |
| --- | --- |
| Change port | `UI_CHECK_PORT=3093 pnpm test:ui-check` |
| Run one project | `pnpm test:ui-check --project en-dark` |
| Run one spec | `pnpm test:ui-check standalone-apps` |
| Filter routes | `UI_CHECK_ONLY='^/gis' pnpm test:ui-check form-layout` |

- Setting `UI_CHECK_ONLY` disables minimum dialog and validation count floors.
- On Linux, install CJK fonts (`sudo apt-get install -y fonts-noto-cjk`) so Chinese label widths measure accurately.

### Three-step local pre-commit check

```bash
# 1. Fast check on the touched route only
UI_CHECK_ONLY='^/system/role' pnpm test:ui-check form-layout --project zh-light

# 2. Full four-project locale and theme matrix
pnpm test:ui-check

# 3. Live smoke and zero-eval guard when touching auth, routes or HTTP utilities
pnpm test:smoke && pnpm check:dist-eval
```

::: details Troubleshooting false positives and baseline drift
- Missing `fonts-noto-cjk` on Linux causes Chinese labels to measure wider than expected and trigger false truncation errors.
- Adding or removing dialogs or required fields must update `BASELINE` in `form-layout.spec.ts` in the same commit.
- A dialog count mismatch between ZH and EN usually means a non-standard button label needs to be added to `ADD_RE` or `NOT_DIALOG`.
:::

### Reading results and coverage floors {#coverage}

The terminal prints opened dialogs (`◻`) and failures (`✗`); screenshots and JSON reports write to `e2e-ui-report/` (retained 7 days on CI failure):

```text
✗ /ai/model 新增弹窗 · 「Please enter Model name」：与表单项「Remark」重叠 6px
◻ 弹窗 /gis/layer 新增「入库图层」
```

| Anti-skip guard | Failure condition |
| --- | --- |
| Click / render failure | Blocked add/edit button, dialog fails to open after two clicks, route fails to load or warm-up fails |
| Count floor breach | Count drops below `BASELINE - 2` in `form-layout.spec.ts` (current baseline 78 dialogs / 140 messages; floor 76 / 138) |

Update `BASELINE` in the same commit when adding or removing dialogs or required fields; diff the ZH and EN dialog lists if counts diverge.

## Conventions for new pages {#conventions}

| Case | Convention |
| --- | --- |
| Add-like button without a dialog | Register exact route, ZH/EN regex and reason in `NOT_DIALOG` inside `e2e-ui/support/session.ts` (currently 4: `/ai/assistant`, `/system/message-send`, `/track/funnel`, `/system/gen-modeling`) |
| Non-standard add label | Default regex matches Chinese add verbs plus Add/New/Create; add custom labels (such as `/gis/layer`) to `ADD_RE` |
| Standalone `createApp` app | Declare mount point `el.id = '...'` in the same file and install `.use(i18n)` explicitly to avoid missing-plugin errors |

## What it does not cover {#limits}

- `pnpm test:ui-check` runs mocked APIs at 1440px width and does not replace live backend verification.
- For real sign-in, SM2/SM4-GCM transport, WebSocket handshakes, full-route patrol and mutation testing, run the live gates below.

## Live-backend smoke and repo gates {#real-ui-gates}

With a local backend and dev server running, execute the zero-mock suites and static gates (103-page evidence detailed in [Security & engineering quality](/en/guide/security)):

| Command | Scope |
| --- | --- |
| `pnpm test:smoke` | Golden live smoke: real sign-in, WS ticket handshake, zero console/page errors, zero aborted requests and sign-out |
| `pnpm test:smoke:interactive` | Interactive live smoke exercising real forms, filters and dialogs |
| `pnpm test:patrol` | Full-menu headless crawler verifying zero console and page errors across menus |
| `pnpm test:mutation` | StrykerJS mutation testing enforcing a 90% break threshold on `http/error.ts` and `http/lang.ts` |
| `pnpm check:cdc` | Cross-stack contract check aligning frontend calls with backend endpoints |
| `pnpm check:wild-buttons` | AST scan catching unmanaged or unguarded action buttons |
| `pnpm check:dist-eval` / `pnpm check:dist-budget` | Enforces zero `eval` and bundle size budgets in `dist/` |

## Next steps

<div class="ms-cards">

- [Form validation](/en/pc/form-validation) Required and format validation conventions.
- [Empty states](/en/pc/empty-state) Shared empty and error state component for tables and cards.
- [Content Security Policy (CSP)](/en/pc/csp) Run the strict CSP E2E suite against the Docker image.
- [Local development](/en/pc/development) Full command table and both Playwright E2E suites.

</div>
