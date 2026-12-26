# ms-ui (uni-app x)

ms-ui is a five-platform UI library built natively for uni-app x Vapor mode in standard TypeScript, with every tag prefixed by `ms-`.

Repository release `v1.0.1` ships 151 components, 9 scene templates, and 388 offline icons under the MIT License with zero paywalls.

This docs site provides 120 interactive component pages and 8 scene templates backed by a live H5 preview of the latest demo app.

## Live interactive preview

Tap the phone stage below to explore the home, button, form, chart, and settings demos, switch Light/Dark appearance, or scan the QR code on a device.

<InlinePhoneDemo />

## Where to start

<div class="ms-cards">

- [Button](/en/uniappx/components/button) Everyday action buttons with soft variants, tap throttling, and countdown timers.
- [Form](/en/uniappx/components/form) Centralized `model` binding, concurrent async validation, and scroll-to-first-error.
- [Config Provider](/en/uniappx/components/config-provider) Scoped light/dark themes, brand colors, large font scale, locale, and perf tiers.
- [Chart](/en/uniappx/components/chart) Optional plugin using native Canvas on App/MP and full Apache ECharts 6 on Web.
- [Scene Templates](/en/uniappx/scenes/) Eight copy-paste full-page templates with live interactive phone previews.

</div>

## Three-step quickstart

<div class="ms-steps">

### 1. Install components and enable Vapor mode

Import `ms-ui` in HBuilderX via the [DCloud Plugin Market](https://ext.dcloud.net.cn/plugin?name=ms-ui); optional extension packs resolve `ms-ui` automatically.

Or clone [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui) and copy `uni_modules/ms-ui` plus any optional packs into your project.

Confirm Vapor mode and standard TypeScript in your root `manifest.json`:

```json
{
  "uni-app-x": {
    "vapor": true,
    "styleIsolationVersion": "2",
    "vapor-default-script-lang": "ts"
  }
}
```

### 2. Import the style bundle and initialize the runtime

Import the unified stylesheet in `App.uvue` to load light/dark tokens, four brand presets, large-font scale, and WeChat icon fonts:

```scss
/* App.uvue <style lang="scss"> */
@import './uni_modules/ms-ui/styles/index.scss';
```

Call `setupMsUI()` in `onLaunch` (optional) to restore theme persistence, locale, and load the 388 offline icons automatically:

```ts
// App.uvue <script setup lang="ts">
import { setupMsUI } from '@/uni_modules/ms-ui'

onLaunch(() => {
  setupMsUI({
    themeMode: 'auto', // 'auto' | 'light' | 'dark'
    preset: 'default', // 'default' | 'obsidian' | 'wechat' | 'indigo'
    scale: 'normal',   // 'normal' | 'lg'
    locale: 'en-US',   // 'zh-CN' | 'en-US'
  })
})
```

### 3. Use tags directly in pages

Components under `uni_modules` are auto-registered by easycom, so you write `ms-*` tags directly with no manual imports:

```vue
<template>
  <ms-config-provider primary="#5050d0">
    <ms-button theme="primary" @click="save">Save</ms-button>
    <ms-button variant="outline" size="sm">Cancel</ms-button>
  </ms-config-provider>
</template>

<script setup lang="ts">
function save(): void {
  uni.showToast({ title: 'Saved', icon: 'none' })
}
</script>
```

</div>

::: tip Privacy consent gate
To prevent reading OS theme or hardware tier before user consent, pass `consentGranted: false` to `setupMsUI()` and call `grantMsConsent()` after approval.
:::

::: details Fine-grained style imports and icon font loading (advanced)
If you do not need presets or large-font scaling, import `styles/theme.scss` directly (plus `styles/ms-icons-mp-face.scss` inside `#ifdef MP-WEIXIN`).

Even without calling `setupMsUI()`, `<ms-icon>` lazily invokes `ensureMsIconFontLoaded()` on first render so icons never appear blank.
:::

## Calling component methods {#methods}

Pages with a Methods section expose actions through a template `ref`. Derive the instance type by PascalCasing the tag and appending `ComponentPublicInstance`:

```vue
<template>
  <ms-countdown ref="timer" :time="60000" :auto-start="false" />
  <ms-button @click="onStart">Start</ms-button>
</template>

<script setup lang="ts">
const timer = ref<MsCountdownComponentPublicInstance | null>(null)

function onStart(): void {
  timer.value?.start()
}
</script>
```

### Built-in localization

Components ship with built-in Chinese (`zh-CN`) and English (`en-US`) labels. Switch globally via `setupMsUI({ locale: 'en-US' })` or `setMsLocale('en-US')`.

Extend additional locales with `registerMsMessages()`, or override labels on individual components via props such as `confirmText` and `emptyText`.

## Theme and dark mode {#theme}

Components read CSS variables across three surface tiers: page canvas `--ms-color-bg-page`, card surface `--ms-color-bg`, and muted control fill `--ms-color-bg-muted`.

App Vapor enforces two rules: CSS variables cannot reference another `var()`, and light/dark values of the same variable must share one color format.

### Global switching and native navigation bar sync

Bind `msThemeClass()` on the page root and invoke `syncMsNavBar()` inside `onPageShow` so native bar colors stay aligned across pages:

```vue
<template>
  <view :class="rootClass">
    <ms-button theme="primary" @click="toggleMsTheme">Toggle theme</ms-button>
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar, toggleMsTheme } from '@/uni_modules/ms-ui'

const rootClass = computed((): string => msThemeClass('page'))

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

| Export | Purpose |
| --- | --- |
| `setupMsUI(options)` | One-call setup for theme, brand preset, font scale, locale, consent gate, and perf tier |
| `setupMsTheme(options)` | Configure theme storage keys, default mode, and native nav bar light/dark colors |
| `setMsTheme(mode)` | Switch to `'auto'`, `'light'`, or `'dark'` and persist the choice |
| `toggleMsTheme()` | Flip between light and dark and lock out of system auto mode |
| `setMsBrandPreset(preset)` | Switch brand preset: `'default'`, `'obsidian'`, `'wechat'`, or `'indigo'` |
| `setMsFontScale(scale)` | Switch typography scale: `'normal'` or `'lg'` (accessible large text) |
| `msThemeClass(base)` | Assemble page root classes (dark, brand preset, large scale, perf tier, reduced motion) |
| `syncMsNavBar()` | Sync native navigation bar background and status bar foreground color |
| `msThemeMode` / `msThemeDark` | Read-only refs for selected theme mode and effective dark state |

::: details System-only appearance and brand color customization
- To follow only OS appearance without manual toggles, import `styles/theme-auto.scss` and call `uni.setAppTheme({ theme: 'auto' })` in `onLaunch`. Do not mix with `common/theme.ts`.
- Enable `"darkmode": true` under `mp-weixin` and `web` in `manifest.json`, and pair `pages.json` with `theme.json` to prevent white flashes on cold start.
- For scoped or runtime brand theming, see [Config Provider brand colors](/en/uniappx/components/config-provider#brand).
- For static build-time branding, override `--ms-color-primary` on `page` and `.ms-theme-dark`, or call `ms-brand-light` / `ms-brand-dark` in `theme-vars.scss`.
:::

## Platform and version matrix

Requires HBuilderX `5.38` or later; `5.39+` is recommended for iOS 26 native liquid glass and the latest Vapor optimizations.

| Target platform | Minimum version | Rendering and feature notes |
| --- | --- | --- |
| Web (H5) | Modern desktop & mobile browsers | Shared source; `ms-chart` supports full Apache ECharts 6 `:option` |
| WeChat Mini Program | uni-app x capable base library | Shared source; offline icons inlined via conditional compile; lean core |
| Android | Android 6.0+ | Native Vapor rendering with adaptive performance tiers and low-end fallback |
| iOS | iOS 15.0+ | Native Vapor rendering; iOS 26+ enables `<glass-effect-view>` in `ms-blur` |
| HarmonyOS | HarmonyOS 6.0+ | Native Vapor rendering with ArkUI button width stability and progressive lists |

## Repository packages and extension overview

Inside the repository, core `ms-ui` 2.1.0 includes 137 components, `ms-kits` 2.0.0 adds 6 compliance components, and 8 optional feature packs add 1 each, totaling 151 components.

The core package requests zero sensitive system permissions. Heavy or compliance components live in optional packs that declare `ms-ui` as an automatic dependency.

| Package | Version | Components | Scope |
| --- | --- | --- | --- |
| `ms-ui` (Core) | `2.1.0` | 137 | Basic, Form, Navigation, Display, Feedback, AI chat kit, and page shells (112 documented here; 25 newer components listed below) |
| `ms-kits` (Compliance) | `2.0.0` | 6 | Privacy consent modal, Android permission banner, CN ID/plate input, pay sheet, login auth bar, share sheet |
| `ms-blur` | `2.0.0` | 1 | [Blur](/en/uniappx/components/blur) · Native iOS 26+ liquid glass, `backdrop-filter` on Web/MP, graceful fallback elsewhere |
| `ms-camera` | `2.0.0` | 1 | [Camera](/en/uniappx/components/camera) · Native `<camera>` viewfinder for photos, video recording, and live scanning |
| `ms-chart` | `2.0.0` | 1 | [Chart](/en/uniappx/components/chart) · 8 shorthand chart types; native 2D Canvas on App/MP and full ECharts 6 on Web |
| `ms-editor` | `2.0.0` | 1 | [Editor](/en/uniappx/components/editor) · Markdown editor with formatting toolbar, word count, and live preview |
| `ms-graph` | `2.0.0` | 1 | [Graph](/en/uniappx/components/graph) · Native 2D Canvas graph canvas with tree, force-directed, and layered DAG layouts |
| `ms-markdown` | `2.0.0` | 1 | [Markdown](/en/uniappx/components/markdown) · Native rendering without `<web-view>`, streaming cursor, and fast long-doc mode |
| `ms-svg` | `2.0.0` | 1 | [Svg](/en/uniappx/components/svg) · Local SVG files and inline markup with dynamic tinting and HarmonyOS decode cache |
| `ms-webview` | `2.0.0` | 1 | [Webview](/en/uniappx/components/webview) · Managed `<web-view>` with navigation bar, loading bar, and default-deny host allowlist |

::: details 25 newer ms-ui 2.1.0 core components and 6 ms-kits components in the repo
These components are live in `mugsun-uniappx-ui` and the [H5 demo app](/demo/index.html); dedicated component docs pages are being expanded progressively:

| Group | Component tags |
| --- | --- |
| Page & Layout Shells (8) | `ms-page`, `ms-list-page`, `ms-action-bar`, `ms-footer-bar`, `ms-floating-panel`, `ms-feedback-host`, `ms-safe-area`, `ms-space` |
| AI Chat & Media (9) | `ms-chat-composer`, `ms-thinking`, `ms-prompts`, `ms-citation`, `ms-ai-toolbar`, `ms-attachment-bar`, `ms-voice-input`, `ms-audio`, `ms-cropper` |
| Data & Input Utilities (8) | `ms-descriptions`, `ms-timeline`, `ms-html`, `ms-copy`, `ms-read-more`, `ms-otp-input`, `ms-verify-code`, `ms-between-time` |
| `ms-kits` Compliance Kit (6) | `ms-privacy-modal`, `ms-permission-banner`, `ms-china-input`, `ms-pay-sheet`, `ms-auth-bar`, `ms-share-sheet` |
:::

## Reference app starter `mugsun-app` (In Development)

To start from a full cross-platform app layout, see the companion [mugsun-app](https://github.com/mugsun/mugsun-app) starter built with uni-app x Vapor mode and standard TypeScript.

It bundles `ms-ui`, `ms-kits`, and `ms-markdown` across 4 main-package tab pages and 13 subpackage pages (measured `< 1.30 MB` WeChat main package).

Built-in modules cover an offline-first optimistic queue, pluggable `mock` / generic REST / `mugsun-boot` adapters, store-compliance pages, and a 9-tool local MCP server.

::: warning Active development notice
`mugsun-app` is currently `[Unreleased]` with no GA tag yet. Its folder structure and internal APIs may evolve, and HarmonyOS real-device verification is still pending.
:::

## Documented component index (120 pages)

The tables below link all 120 component pages with live right-hand phone previews. You can also open the <a href="/demo/index.html" target="_blank">full H5 demo app</a> in a new tab.

### Basic (16)

| Component | Tag |
| --- | --- |
| [Badge](/en/uniappx/components/badge) | `ms-badge` |
| [Button](/en/uniappx/components/button) | `ms-button` |
| [Cell](/en/uniappx/components/cell) | `ms-cell` |
| [Cell Group](/en/uniappx/components/cell-group) | `ms-cell-group` |
| [Config Provider](/en/uniappx/components/config-provider) | `ms-config-provider` |
| [Divider](/en/uniappx/components/divider) | `ms-divider` |
| [Empty](/en/uniappx/components/empty) | `ms-empty` |
| [Icon](/en/uniappx/components/icon) | `ms-icon` |
| [Image](/en/uniappx/components/image) | `ms-image` |
| [Link](/en/uniappx/components/link) | `ms-link` |
| [Loading](/en/uniappx/components/loading) | `ms-loading` |
| [Overlay](/en/uniappx/components/overlay) | `ms-overlay` |
| [Sheet](/en/uniappx/components/sheet) | `ms-sheet` |
| [Tag](/en/uniappx/components/tag) | `ms-tag` |
| [Text](/en/uniappx/components/text) | `ms-text` |
| [Transition](/en/uniappx/components/transition) | `ms-transition` |

### Form (27)

| Component | Tag |
| --- | --- |
| [Calendar](/en/uniappx/components/calendar) | `ms-calendar` |
| [Cascader](/en/uniappx/components/cascader) | `ms-cascader` |
| [Checkbox](/en/uniappx/components/checkbox) | `ms-checkbox` |
| [Checkbox Group](/en/uniappx/components/checkbox-group) | `ms-checkbox-group` |
| [Code Input](/en/uniappx/components/code-input) | `ms-code-input` |
| [Color Picker](/en/uniappx/components/color-picker) | `ms-color-picker` |
| [Form](/en/uniappx/components/form) | `ms-form` |
| [Form Item](/en/uniappx/components/form-item) | `ms-form-item` |
| [Input](/en/uniappx/components/input) | `ms-input` |
| [Input Tag](/en/uniappx/components/input-tag) | `ms-input-tag` |
| [Keyboard](/en/uniappx/components/keyboard) | `ms-keyboard` |
| [Mention](/en/uniappx/components/mention) | `ms-mention` |
| [Picker](/en/uniappx/components/picker) | `ms-picker` |
| [Picker City](/en/uniappx/components/picker-city) | `ms-picker-city` |
| [Picker Date](/en/uniappx/components/picker-date) | `ms-picker-date` |
| [Picker Selected](/en/uniappx/components/picker-selected) | `ms-picker-selected` |
| [Radio](/en/uniappx/components/radio) | `ms-radio` |
| [Radio Group](/en/uniappx/components/radio-group) | `ms-radio-group` |
| [Rate](/en/uniappx/components/rate) | `ms-rate` |
| [Search](/en/uniappx/components/search) | `ms-search` |
| [Sign Board](/en/uniappx/components/sign-board) | `ms-sign-board` |
| [Slide Verify](/en/uniappx/components/slide-verify) | `ms-slide-verify` |
| [Slider](/en/uniappx/components/slider) | `ms-slider` |
| [Stepper](/en/uniappx/components/stepper) | `ms-stepper` |
| [Switch](/en/uniappx/components/switch) | `ms-switch` |
| [Textarea](/en/uniappx/components/textarea) | `ms-textarea` |
| [Weekbar](/en/uniappx/components/weekbar) | `ms-weekbar` |

### Navigation & Layout (18)

| Component | Tag |
| --- | --- |
| [Backtop](/en/uniappx/components/backtop) | `ms-backtop` |
| [Col](/en/uniappx/components/col) | `ms-col` |
| [Dropdown](/en/uniappx/components/dropdown) | `ms-dropdown` |
| [Footer](/en/uniappx/components/footer) | `ms-footer` |
| [Grid](/en/uniappx/components/grid) | `ms-grid` |
| [Grid Item](/en/uniappx/components/grid-item) | `ms-grid-item` |
| [Indexbar](/en/uniappx/components/indexbar) | `ms-indexbar` |
| [More](/en/uniappx/components/more) | `ms-more` |
| [Navbar](/en/uniappx/components/navbar) | `ms-navbar` |
| [Pagination](/en/uniappx/components/pagination) | `ms-pagination` |
| [Row](/en/uniappx/components/row) | `ms-row` |
| [Segmented](/en/uniappx/components/segmented) | `ms-segmented` |
| [Sidebar](/en/uniappx/components/sidebar) | `ms-sidebar` |
| [Steps](/en/uniappx/components/steps) | `ms-steps` |
| [Sticky](/en/uniappx/components/sticky) | `ms-sticky` |
| [Tabbar](/en/uniappx/components/tabbar) | `ms-tabbar` |
| [Tabs](/en/uniappx/components/tabs) | `ms-tabs` |
| [Title](/en/uniappx/components/title) | `ms-title` |

### Display (28)

| Component | Tag |
| --- | --- |
| [Avatar](/en/uniappx/components/avatar) | `ms-avatar` |
| [Avatar Group](/en/uniappx/components/avatar-group) | `ms-avatar-group` |
| [Barcode](/en/uniappx/components/barcode) | `ms-barcode` |
| [Card](/en/uniappx/components/card) | `ms-card` |
| [Collapse](/en/uniappx/components/collapse) | `ms-collapse` |
| [Countdown](/en/uniappx/components/countdown) | `ms-countdown` |
| [Image Group](/en/uniappx/components/image-group) | `ms-image-group` |
| [Image Resizer](/en/uniappx/components/image-resizer) | `ms-image-resizer` |
| [Image Viewer](/en/uniappx/components/image-viewer) | `ms-image-viewer` |
| [Money](/en/uniappx/components/money) | `ms-money` |
| [Paragraph](/en/uniappx/components/paragraph) | `ms-paragraph` |
| [Progress](/en/uniappx/components/progress) | `ms-progress` |
| [Qrcode](/en/uniappx/components/qrcode) | `ms-qrcode` |
| [Result](/en/uniappx/components/result) | `ms-result` |
| [Rolling Number](/en/uniappx/components/rolling-number) | `ms-rolling-number` |
| [Scroll X](/en/uniappx/components/scroll-x) | `ms-scroll-x` |
| [Scroll X Item](/en/uniappx/components/scroll-x-item) | `ms-scroll-x-item` |
| [Skeleton](/en/uniappx/components/skeleton) | `ms-skeleton` |
| [Swiper](/en/uniappx/components/swiper) | `ms-swiper` |
| [Swiper Fx](/en/uniappx/components/swiper-fx) | `ms-swiper-fx` |
| [Table](/en/uniappx/components/table) | `ms-table` |
| [Text Cloud](/en/uniappx/components/text-cloud) | `ms-text-cloud` |
| [Tree](/en/uniappx/components/tree) | `ms-tree` |
| [Tree Flat](/en/uniappx/components/tree-flat) | `ms-tree-flat` |
| [Tree Select](/en/uniappx/components/tree-select) | `ms-tree-select` |
| [Virtual List](/en/uniappx/components/virtual-list) | `ms-virtual-list` |
| [Waterfall](/en/uniappx/components/waterfall) | `ms-waterfall` |
| [Watermark](/en/uniappx/components/watermark) | `ms-watermark` |

### Feedback (16)

| Component | Tag |
| --- | --- |
| [Action Sheet](/en/uniappx/components/action-sheet) | `ms-action-sheet` |
| [Alert](/en/uniappx/components/alert) | `ms-alert` |
| [Animation](/en/uniappx/components/animation) | `ms-animation` |
| [Drawer](/en/uniappx/components/drawer) | `ms-drawer` |
| [Fab](/en/uniappx/components/fab) | `ms-fab` |
| [Guide](/en/uniappx/components/guide) | `ms-guide` |
| [Modal](/en/uniappx/components/modal) | `ms-modal` |
| [Modal Page](/en/uniappx/components/modal-page) | `ms-modal-page` |
| [Notice Bar](/en/uniappx/components/notice-bar) | `ms-notice-bar` |
| [Popover](/en/uniappx/components/popover) | `ms-popover` |
| [Popup](/en/uniappx/components/popup) | `ms-popup` |
| [Pull Refresh](/en/uniappx/components/pull-refresh) | `ms-pull-refresh` |
| [Snackbar](/en/uniappx/components/snackbar) | `ms-snackbar` |
| [Swipe Cell](/en/uniappx/components/swipe-cell) | `ms-swipe-cell` |
| [Toast](/en/uniappx/components/toast) | `ms-toast` |
| [Upload](/en/uniappx/components/upload) | `ms-upload` |

### Media & Advanced (7)

| Component | Tag |
| --- | --- |
| [Barrage](/en/uniappx/components/barrage) | `ms-barrage` |
| [Chat](/en/uniappx/components/chat) | `ms-chat` |
| [Devtool](/en/uniappx/components/devtool) | `ms-devtool` |
| [Drag](/en/uniappx/components/drag) | `ms-drag` |
| [Drag Item](/en/uniappx/components/drag-item) | `ms-drag-item` |
| [Finger](/en/uniappx/components/finger) | `ms-finger` |
| [View To Full](/en/uniappx/components/view-tofull) | `ms-view-tofull` |

### Optional extension packs (8)

| Component | Tag |
| --- | --- |
| [Blur](/en/uniappx/components/blur) | `ms-blur` · optional pack |
| [Camera](/en/uniappx/components/camera) | `ms-camera` · optional pack |
| [Chart](/en/uniappx/components/chart) | `ms-chart` · optional pack |
| [Editor](/en/uniappx/components/editor) | `ms-editor` · optional pack |
| [Graph](/en/uniappx/components/graph) | `ms-graph` · optional pack |
| [Markdown](/en/uniappx/components/markdown) | `ms-markdown` · optional pack |
| [Svg](/en/uniappx/components/svg) | `ms-svg` · optional pack |
| [Webview](/en/uniappx/components/webview) | `ms-webview` · optional pack |
