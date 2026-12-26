---
title: Scene Templates
---

# Scene Templates

The `mugsun-uniappx-ui` repository includes 9 full mobile page templates built by composing `ms-ui` components, with live Light/Dark and brand preset switching.

This documentation covers the 8 everyday business templates. Open any page below to test it inside the right-hand phone preview or copy its starter skeleton.

## Business scene catalog

<div class="ms-cards">

- [App Shell](./app-shell) Bottom tabbar workspace with notice ticker, KPI counter, and scoped theming.
- [Login Form](./form-login) Password and SMS code login modes with agreement check and submit lock.
- [Complex Create Form](./form-create) Card-grouped form combining 38 input, picker, upload, and signature controls.
- [Message Feed](./feed-list) Searchable feed with segmented filters, pull-to-refresh, swipe actions, and undo.
- [Content Waterfall](./content-waterfall) Channel tabs, two-column discovery cards, like toggle, and load-more footer.
- [Search Page](./nav-search-header) Sticky search bar, history pills, hot keywords, and clear-history confirmation.
- [Filter Drawer](./drawer-panel) Side or bottom filter popup with multi-select tags, toggles, and reset controls.
- [Settings Page](./settings) Grouped colored-icon cells, toggles, appearance action sheet, and sign-out dialog.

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
| Performance Lab (repo built-in) | Low-end tier & stress benchmarks | `ms-blur`, `ms-list-page`, `ms-waterfall`, `ms-markdown`, `ms-floating-panel` | `pages/scene/perf-lab.uvue` |

## 9th repository template: Performance Lab

The `mugsun-uniappx-ui` repository also ships `pages/scene/perf-lab.uvue` as an engineering benchmark template rather than a business screen.

It provides five live stress views: High/Balanced/Low visual degradation, a 4,000-row native list, a 1,000-card waterfall, a 50,000-character document, and 120Hz zero-diff dragging.

Open the <a href="/demo/index.html" target="_blank">full H5 demo app</a> or run the repository in HBuilderX to benchmark frame rates on real devices.

## Reuse in your project

<div class="ms-steps">

### 1. Copy the skeleton or full source

Start quickly with the copy-paste "Page Skeleton" on each scene page, or copy the complete `.uvue` file directly from `pages/scene/` in the repository.

### 2. Register the route in `pages.json`

Add the file path under `pages` or `subPackages` in `pages.json`. Set `"navigationStyle": "custom"` for scenes that render their own header bar.

### 3. Keep theme and native bar in sync

Bind `msThemeClass()` on the page root and invoke `syncMsNavBar()` inside `onPageShow` so native navigation bars stay aligned after theme changes.

</div>
