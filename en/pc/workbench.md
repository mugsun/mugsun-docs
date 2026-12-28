# Workbench

The workbench is the landing screen after sign-in, using a full-width `2:1` asymmetric layout: a unified identity and tenant context bar on top, metrics, trends, and work queue on the left canvas, and utility cards on the right rail.

![The workbench after sign-in](/screenshots/pc-workbench.png)

## What is on the workbench

Data comes from `GET /api/system/workbench/overview`, organized across the context strip and two columns:

| Area | Content |
| --- | --- |
| Context strip (top) | Time-aware greeting, handle, highest-priority role badge, current tenant badge, last login summary, and enabled module pills |
| KPI tiles (left row 1) | User, department, and role totals plus open todos (with active rate and dept average); click any tile to navigate |
| 7-day activity trend (left row 2) | Line chart from `activity7d` tracking operations and logins with `todayOperCount` / `todayLoginCount` summary |
| User status donut (left row 3, left) | Active vs. disabled user breakdown in the current tenant (brand blue for active, neutral gray for disabled) |
| Tenant / dept ranking (left row 3, right) | Horizontal ranked progress bars for `tenantUser` and `deptUser`; super admins or all-tenant view can toggle between them |
| My Todos / Recent Ops (left row 4) | Tabbed card switching between workflow todos and `myRecentOps`; defaults to Recent Ops when there are no todos |
| Shortcuts (right row 1) | Personal quick links to frequently used pages with inline editing |
| Announcements (right row 2) | Latest 6 announcements with pinned tag and unread badge next to the title |
| Changelog (right row 3) | Current frontend build version and latest 6 release records |

- The tenant badge reads `currentTenantId`, `currentTenantName`, and `tenantViewAll` so it stays unified with the header user menu.
- Last login metadata reads `myLastLogin` (time, IP, location, browser, OS); loopback addresses display as localhost.
- Tenant distribution is shown only to platform super admins or in all-tenant view; unnamed platform tenant `000000` displays as Platform.
- KPI tiles, user status distribution, and department distribution reflect only the current tenant.

## Changelog card

The header displays the current version from `package.json` `version` at build time (`1.0.0` in the GA release).

Below it are the latest 6 release entries ordered newest first with date, type, version, and title.

| UI indicator | Meaning |
| --- | --- |
| "Not installed" badge | The record version is newer than the current frontend build |
| "vX available" | One or more records are newer; `vX` is the highest version |
| "View changelog ↗" | Opens `CHANGELOG.md` of `mugsun-pc` in a new tab |
| Error message + "Retry" | API fetch failed; the current build version still displays normally |

- Only three-part SemVer versions (such as `1.0.0`, optional `v` prefix) are compared; shorthand forms like `1.x` are skipped.
- The error ID shown on failure is the `X-Trace-Id` response header for backend log lookup; offline failures have no backend log entry.
- Entries are maintained under "System Settings → Changelog" (`sys:changelog:manage`).
- The card reads `GET /system/changelog/recent`, accessible to any signed-in user regardless of menu permissions or tenant plans.

## Shortcuts

Click "Edit" at the top right of Shortcuts, check the pages you use most, and click "Save".

- Up to 16 candidate pages are offered, filtered automatically to those the current account can open.
- Before customization, 6 defaults are shown; selections persist per user on the backend across browsers and devices.

## First sign-in settings hint

On first sign-in, a popover below the top-right settings icon highlights theme switching and top-bar navigation.

- Clicking "Got it", clicking anywhere on the page, opening settings, or waiting 8 seconds dismisses it permanently.
- It stays hidden on viewports 640px wide or narrower and while an account is required to change its initial password.

## AI assistant {#ai-assistant}

Two edge tabs stay pinned on the right border of every page: "AI" and "Help". Click "AI" from any screen to slide out the assistant drawer.

The AI assistant belongs to the optional AI module and requires at least one activated chat model in the [AI center](/en/pc/ai-center).

### Asking and retrying

- Press Enter to send and Shift+Enter for a newline; during streaming, Send turns into Stop.
- Choose a model and optional knowledge base below the input; on narrower drawers both collapse into Settings.
- New conversations display 4 starter prompts. If no model is configured, accounts with model permissions see a Configure link.
- Code blocks include language badges and one-click copy. Failed replies offer an inline Retry button that replaces the turn without duplicating your question.

### Chat history

Click the drawer header title to search and browse conversations grouped by Today, Past 7 days, and Earlier.

Each conversation supports rename, export, clear, and delete. Header actions on the right provide new chat, fullscreen, and close.

### Size and keyboard navigation

| Item | Behavior |
| --- | --- |
| Default & resizable width | 560px by default; drag the left edge between 420 and 800px (persisted) |
| Full screen | Toggle from the header; always full screen on viewports 640px wide or narrower |
| Focus management | Opening focuses the input; Esc closes and returns focus to the "AI" tab |
| Tab order | Moves across header controls, messages, input, and send; user message copy buttons appear on focus |

### When the drawer fails to load {#drawer-load-failed}

Drawer chunks lazy-load on first click; loads exceeding 15 seconds time out as failures.

- On failure the drawer displays an error notice and Retry button while Close and Esc stay functional.
- Two consecutive chunk failures (or one stylesheet failure) trigger a single automatic reload to fetch fresh release assets.
- Auto-reload runs at most once and never triggers if the drawer is closed, protecting unsaved forms.

::: details Troubleshooting card errors or the AI drawer
- **Changelog or stat card fails to load**: copy the displayed `X-Trace-Id` and grep backend logs for the stack trace.
- **AI drawer says no model is configured**: open "AI Center → Models", test a chat model until "Activated", and mark it default.
- **Right-edge "AI" tab is missing**: confirm both `VITE_ENABLE_AI` at build time and `MUGSUN_AI_ENABLED` on the backend are enabled.
:::

## Narrow screens and route cancellation

On viewports 640px wide or narrower, key surfaces adapt automatically:

| Surface | Adaptation |
| --- | --- |
| Right-edge "Help" and "AI" tabs | Collapse into thin translucent strips |
| Assistant page | Single column with conversation list collapsed behind top-left "Conversations" |
| Tracking "User Drilldown" | Full-width time range selector at minute precision |
| Map bottom-right status bar | Shows coordinates and place name only, hiding hint text |

Navigating to another route cancels in-flight requests from the previous page automatically without toast alerts or console noise.

## Next steps

<div class="ms-cards">

- [AI center](/en/pc/ai-center) Configure chat models, knowledge bases, and MCP tools.
- [Workflow](/en/boot/features/workflow) See how tasks in "My Todos" are started and approved.
- [Messages and announcements](/en/boot/features/message) Publish announcements and push live updates.

</div>
