---
title: Scene Templates
---

# Scene Templates

Skip wiring a dozen primitives from scratch: `mugsun-uniappx-ui` ships 9 full-page templates with dark mode, safe-area insets, loading/empty states, and back-button handling already built in.

This guide documents the 8 everyday business scenes. Open any page below to interact with it in the right-hand phone preview and copy its starter skeleton straight into your app.

## Business scene catalog

<div class="ms-cards">

- [App Shell](./app-shell) Scroll-aware navbar, notice ticker, animated KPIs, task modal, and bottom tabbar.
- [Login Form](./form-login) Password and SMS code modes with consent gating, resend timer, and submit lock.
- [Complex Create Form](./form-create) Card-grouped form organizing 38 inputs, pickers, uploads, and signature controls.
- [Message Feed](./feed-list) Live search, unread filters, pull-to-refresh, exclusive swipe actions, and undo.
- [Content Waterfall](./content-waterfall) Scrollable channel tabs, two-column discovery cards, optimistic likes, and pagination.
- [Search Page](./nav-search-header) Sticky search bar, history pills, trending keywords, and clear-history confirmation.
- [Filter Drawer](./drawer-panel) Draft-mode filter sheet with checkable tags, boolean toggles, and one-tap reset.
- [Settings Page](./settings) Colored-icon cells, notification toggles, theme/locale sheets, and sign-out dialog.

</div>

## Template and component matrix

| Template | Best for | Core component mix | Repo source |
| --- | --- | --- | --- |
| [App Shell](./app-shell) | Multi-tab home & workspace | `ms-tabbar`, `ms-notice-bar`, `ms-rolling-number`, `ms-config-provider` | `pages/scene/app-shell.uvue` |
| [Login Form](./form-login) | Password & SMS authentication | `ms-segmented`, `ms-input`, `ms-checkbox`, `ms-button`, `ms-modal` | `pages/scene/form-login.uvue` |
| [Complex Create Form](./form-create) | Work orders & rich submissions | `ms-form`, `ms-cell-group`, `ms-picker-*`, `ms-upload`, `ms-sign-board` | `pages/scene/form-create.uvue` |
| [Message Feed](./feed-list) | Inbox & task notifications | `ms-search`, `ms-pull-refresh`, `ms-swipe-cell`, `ms-snackbar` | `pages/scene/feed-list.uvue` |
| [Content Waterfall](./content-waterfall) | Discovery & catalog feeds | `ms-tabs`, `ms-pull-refresh`, `ms-skeleton`, `ms-loading` | `pages/scene/content-waterfall.uvue` |
| [Search Page](./nav-search-header) | Global keyword & history search | `ms-navbar`, `ms-search`, `ms-tag`, `ms-segmented`, `ms-empty` | `pages/scene/nav-search-header.uvue` |
| [Filter Drawer](./drawer-panel) | Multi-criteria list filtering | `ms-popup`, `ms-segmented`, `ms-tag`, `ms-switch`, `ms-empty` | `pages/scene/drawer-panel.uvue` |
| [Settings Page](./settings) | Preferences & account actions | `ms-cell-group`, `ms-switch`, `ms-action-sheet`, `ms-modal` | `pages/scene/settings.uvue` |
| Performance Lab (repo built-in) | Low-end fallback & FPS benchmarks | `ms-blur`, `ms-list-page`, `ms-waterfall`, `ms-markdown`, `ms-floating-panel` | `pages/scene/perf-lab.uvue` |

## 9th repository template: Performance Lab

Before shipping to low-end devices, run `pages/scene/perf-lab.uvue` from the repository to benchmark real frame rates and tier fallbacks (kept as an engineering harness rather than a business scene).

It provides five live stress views: High/Balanced/Low visual degradation, a 4,000-row native list, a 1,000-card waterfall, a 50,000-character document, and 120Hz zero-diff dragging.

Open the <a href="/demo/index.html" target="_blank">live H5 demo</a> or run the repository in HBuilderX to test it directly on your device.

## Reuse in 3 steps

<div class="ms-steps">

### 1. Copy the skeleton or full source

Start fast with the focused "Page Skeleton" on each scene page, or copy the complete `.uvue` file directly from `pages/scene/` in the repository.

### 2. Register the route in `pages.json`

Add the page path under `pages` or `subPackages` in `pages.json`. Set `"navigationStyle": "custom"` for scenes that render a custom navbar.

### 3. Wire theme sync and live APIs

Bind `msThemeClass()` on the page root, invoke `syncMsNavBar()` inside `onPageShow`, and swap the sample arrays for your real API endpoints.

</div>
