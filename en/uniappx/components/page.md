---
title: Page
demo: pages/demo/nav/page
---

# Page

Page shell uniting navbar, auto theme root, status states, and persistent overlay slot.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认页面容器 -->
  <ms-page>
    <view>
      <text>默认容器骨架</text>
      <text>开箱即用，自动适配亮暗主题与底部安全区</text>
    </view>
  </ms-page>
  <!-- 集成导航栏与返回拦截 -->
  <ms-page
    show-navbar
    title="表单草稿"
    :left-arrow="true"
    :auto-back="false"
    :before-back="onDemoBeforeBack"
    :navbar-safe-area-top="false"
    :safe-area-inset-bottom="false"
    @go-back="onDemoNavbarBack"
  >
    <view>
      <text>返回拦截确认</text>
      <text>{{ backInterceptDesc }}</text>
    </view>
  </ms-page>
</template>

<script setup lang="ts">
const actionHint = ref('点击上方按钮体验独立弹层槽、返回拦截与命令式反馈')
const blockBack = ref(true)
const lastClick = ref('none')

const backInterceptDesc = computed((): string => {
  return blockBack.value ? '拦截已开启：点左上角返回会被阻止' : '拦截已关闭：点左上角返回将正常放行'
})

function onDemoBeforeBack(): boolean {
  if (blockBack.value) {
    lastClick.value = 'back:blocked'
    actionHint.value = '已拦截返回（草稿尚未保存）'
    return false
  }
  lastClick.value = 'back:allowed'
  actionHint.value = '已放行返回'
  return true
}

function onDemoNavbarBack(): void {
  lastClick.value = 'back:emitted'
  actionHint.value = '已触发导航栏返回'
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- Mount modals, sheets, and `<ms-feedback-host />` inside the `#overlay` slot so overlays are never clipped by `<scroll-view>` or destroyed when `status` changes.
- When using `beforeBack`, forward your page's `onBackPress` handler to `handleBackPress(e)` to guard system hardware back presses as well.
- `autoTheme` defaults to `true`, binding dark mode, brand presets, and font-scale classes directly on `<ms-page>`; pass `:auto-theme="false"` to opt out.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| title | `string` | `''` | Page title; automatically renders the built-in navbar when non-empty unless `showNavbar` is `false` |
| showNavbar | `boolean \| null` | `null` | Controls built-in navbar rendering (`null` enables when `title` is non-empty) |
| leftArrow | `boolean` | `true` | Shows the back arrow on the left of the navbar |
| showBack | `boolean \| null` | `null` | Alias for `leftArrow`; takes precedence when explicitly set |
| autoBack | `boolean` | `true` | Automatically navigates back or falls back to `homeUrl` when stack depth is `1` |
| beforeBack | `(() => boolean \| Promise<boolean>) \| null` | `null` | Sync or async guard before navigating back; return `false` to block dismissal |
| homeUrl | `string` | `''` | Fallback home route when stack depth is `1` (defaults to global `homeUrl` config) |
| navbarTheme | `'light' \| 'brand'` | `'light'` | Visual theme of the built-in navbar |
| navbarBorder | `boolean` | `true` | Shows a bottom hairline divider under the navbar |
| navbarSafeAreaTop | `boolean` | `true` | Reserves top status-bar safe area in the navbar |
| navbarTransparent | `boolean` | `false` | Renders a transparent floating navbar over page content |
| navbarFixed | `boolean \| null` | `null` | Pins the navbar in fixed position (`null` follows `navbarTransparent`) |
| surface | `'page' \| 'card'` | `'page'` | Background surface tone (`page` neutral canvas or `card` elevated surface) |
| autoTheme | `boolean` | `true` | Automatically attaches `msThemeClass()` (dark mode, brand preset, font scale) on the root element |
| scrollable | `boolean` | `true` | Wraps body content in a vertical `<scroll-view>` |
| scrollTop | `number` | `0` | Controlled vertical scroll offset in px (effective when `scrollable` is `true`) |
| scrollIntoView | `string` | `''` | Target child element `id` to scroll into view (effective when `scrollable` is `true`) |
| scrollWithAnimation | `boolean` | `false` | Animates programmatic `scrollTop` / `scrollIntoView` transitions |
| showScrollbar | `boolean` | `false` | Displays the vertical scrollbar |
| bounces | `boolean \| null` | `null` | Enables overscroll bounce (`null` enables only when `refresherEnabled` is `true`) |
| refresherEnabled | `boolean` | `false` | Enables pull-to-refresh on the built-in `<scroll-view>` |
| refresherTriggered | `boolean` | `false` | Controlled refreshing state for pull-to-refresh |
| refresherColor | `string` | `''` | Android native pull-refresh spinner color (follows active brand primary when empty) |
| status | `'ready' \| 'loading' \| 'empty' \| 'error'` | `'ready'` | Four-state page controller for content, skeleton, empty, and error retry views |
| emptyTitle | `string` | `'(localized)'` | Empty-state heading (auto-localized unless overridden) |
| emptyDescription | `string` | `''` | Empty-state description text |
| errorTitle | `string` | `'(localized)'` | Error-state heading (auto-localized unless overridden) |
| errorDescription | `string` | `'(localized)'` | Error-state description text (auto-localized unless overridden) |
| retryText | `string` | `'(localized)'` | Error-state retry button label (auto-localized unless overridden) |
| safeAreaInsetBottom | `boolean` | `true` | Reserves bottom safe-area inset on `#footer` or at the end of body content |
| keyboardAvoid | `boolean` | `false` | Pads `#footer` upward when the soft keyboard opens |
| feedbackHost | `boolean` | `false` | Legacy compatibility flag; mount `<ms-feedback-host />` inside `#overlay` when an in-page host is needed |
| networkWatch | `boolean` | `false` | Subscribes to network changes and shows a top offline banner when disconnected |
| offline | `boolean` | `false` | Manually forces the offline banner visible (overrides live detection for testing or custom logic) |
| offlineText | `string` | `'(localized)'` | Offline banner message (auto-localized unless overridden) |
| haptic | `boolean` | `true` | Triggers light haptic feedback when tapping the error retry button |
| responsive | `boolean` | `false` | Constrains and centers body width on wide screens (tablets and foldables) |
| customClass | `string` | `''` | Extra CSS class applied to the root element |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| go-back | — | Emitted when the navbar back button is tapped or `handleBackPress` resolves async navigation |
| go-home | — | Emitted when the navbar home button is tapped or `autoBack` routes home |
| retry | — | Emitted when the default retry button is tapped in `status="error"` |
| scroll | `(event: UniScrollEvent)` | Emitted while the built-in `<scroll-view>` scrolls |
| scrolltolower | `(event: UniScrollToLowerEvent)` | Emitted when the built-in `<scroll-view>` reaches the bottom |
| refresherrefresh | `(event: any)` | Emitted when pull-to-refresh is triggered |
| network-change | `(payload: { isConnected: boolean; networkType: string })` | Emitted on connectivity changes when `networkWatch` is enabled |

## Slots

| Slot | Description |
| --- | --- |
| default | Main page body content (rendered only when `status="ready"`) |
| backdrop | Custom background layer rendered behind all page content |
| navbar | Custom navigation bar replacing the built-in `<ms-navbar>` |
| navbar-right | Trailing action slot inside the built-in navbar |
| header | Sticky header region below the navbar and above the scrollable body |
| loading | Custom loading placeholder for `status="loading"` (defaults to skeleton cards) |
| empty | Custom empty view for `status="empty"` |
| error | Custom error view for `status="error"` |
| footer | Pinned bottom bar with automatic safe-area and keyboard avoidance |
| overlay | Persistent page-level overlay slot outside `<scroll-view>` and status branches |

## Methods

| Method | Description |
| --- | --- |
| `scrollToTop(): void` | Scrolls the built-in `<scroll-view>` back to the top |
| `refreshNetwork(): void` | Queries current network connectivity and refreshes the offline banner state |
| `activateFeedbackHost(): void` | Promotes any `<ms-feedback-host />` inside `#overlay` to the top of the feedback stack |
| `handleBackPress(options?: { from?: string } \| null): boolean` | Bridges `beforeBack` into page `onBackPress`; returns `true` to intercept and `false` to allow |
