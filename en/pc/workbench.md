# Workbench

The workbench is the landing screen after sign-in, bringing together stat cards, pending workflow tasks, announcements, release notes and a dockable AI assistant.

![The workbench after sign-in](/screenshots/pc-workbench.png)

## What is on the workbench

| Area | Content |
| --- | --- |
| Stat cards | User, department and role totals plus your open tasks; click any card to jump to its page |
| User Status Distribution | Breakdown of active and disabled users in the current tenant |
| Users per Tenant | Bar chart of user counts across tenants |
| My Todos | Up to 6 workflow tasks awaiting your action |
| Announcements | Latest 6 announcements with unread badge next to the title |
| Changelog | Current frontend version and latest 6 release records |
| Shortcuts | Personal quick links to frequently used pages |

- Stat cards and User Status Distribution reflect only the current tenant.
- "Users per Tenant" is visible only to the platform super admin or when viewing all tenants; platform tenant `000000` displays as "Platform" when unnamed.

## Changelog card

The header displays the current version read from `package.json` `version` at build time (`1.0.0` in the GA release).

Below it are the latest 6 release entries ordered newest first with date, type, version and title.

| UI indicator | Meaning |
| --- | --- |
| "Not installed" badge | The record version is newer than the current frontend build |
| "vX available" | One or more records are newer; `vX` is the highest version |
| "View changelog ↗" | Opens `CHANGELOG.md` of `mugsun-pc` in a new tab |
| Error message + "Retry" | API fetch failed; the current build version still displays normally |

- Only three-part SemVer versions (such as `1.0.0`, with optional `v` prefix) are compared; shorthand forms like `1.x` are skipped.
- The error ID shown on failure is the `X-Trace-Id` header for backend log lookup; offline failures have no backend log entry.
- Entries are maintained under "System Settings → Changelog" (`sys:changelog:manage`). The card queries `GET /system/changelog/recent`, open to any signed-in user.

## Shortcuts

Click "Edit" at the top right of Shortcuts, check the pages you want, and click "Save".

- Up to 16 candidate pages are offered, filtered to those the current account can access.
- Before customization, 6 defaults are displayed. Selections persist per user on the backend across devices.

## First sign-in settings hint

On first sign-in, a popover under the top-right settings icon highlights theme switching and top-bar navigation.

- Clicking "Got it", clicking anywhere on the page, opening settings, or waiting 8 seconds dismisses it permanently.
- It stays hidden on viewports 640px wide or narrower and when the user must change an initial password first.

## AI assistant {#ai-assistant}

Two edge tabs sit on the right border of every page: "AI" and "Help". Click "AI" to open the assistant drawer.

The AI assistant is part of the optional AI module and requires at least one active chat model configured in the [AI center](/en/pc/ai-center).

### Asking and retrying

- Press Enter to send and Shift+Enter for a newline; during streaming, Send turns into Stop.
- Select a model and optional knowledge base below the input; on narrow drawers both collapse into Settings.
- New conversations show 4 starter prompts. If no model is configured, users with model permissions see a Configure shortcut.
- Code blocks include language labels and copy buttons. Failed replies show an inline Retry button that replaces the failed turn without duplicating your prompt.

### Chat history

Click the drawer header title to browse history grouped by Today, Past 7 days and Earlier, with keyword search.

Each conversation supports rename, export, clear and delete. Header buttons on the right provide new chat, fullscreen and close.

### Size and keyboard navigation

| Item | Behavior |
| --- | --- |
| Default & resizable width | 560px by default; drag the left edge between 420 and 800px (persisted) |
| Full screen | Toggle from the header; always full screen on viewports 640px wide or narrower |
| Focus management | Opening focuses the input; Esc closes and restores focus to the "AI" tab |
| Tab order | Moves across header buttons, messages, input and send; user message copy buttons reveal on focus |

### When the drawer fails to load {#drawer-load-failed}

Drawer chunks lazy-load on first open; loads exceeding 15 seconds time out as failures.

- On failure the drawer displays an error notice and Retry button while Close and Esc remain functional.
- Two consecutive chunk failures (or one stylesheet failure) trigger a single automatic reload to fetch fresh release assets.
- Auto-reload runs at most once and never triggers if the drawer has been closed, protecting unsaved forms.

## Narrow screens and route cancellation

On viewports 640px wide or narrower, key surfaces adapt automatically:

| Surface | Adaptation |
| --- | --- |
| Right-edge "Help" and "AI" tabs | Collapse into thin translucent strips |
| Assistant page | Single column with conversation list collapsed behind top-left "Conversations" |
| Tracking "User Drilldown" | Full-width time range selector at minute precision |
| Map bottom-right status bar | Shows coordinates and place name only, hiding hint text |

Navigating to another route automatically cancels in-flight requests from the previous page without toast alerts or console errors.

## Next steps

<div class="ms-cards">

- [AI center](/en/pc/ai-center) Configure models, knowledge bases and MCP tools.
- [Workflow](/en/boot/features/workflow) Learn how tasks in "My Todos" are started and approved.
- [Messages and announcements](/en/boot/features/message) Publish announcements and push updates online.

</div>
