# ms-ui (uni-app x)

A five-platform UI library built from the ground up for uni-app x Vapor mode in standard TypeScript, with every component tag prefixed by `ms-`.

The 10 packages in `v1.1.6` ship under MIT with 9 full-page scene templates and 388 offline icons. All source is open, with no paywall.

Since `v1.1.5`, `ms-ui` has supported null props, arrays with null entries and runtime diagnostics in the [debug panel](/en/uniappx/components/devtool).

The guides cover 151 public components (140 main components + 8 companion subcomponents + 3 compatibility components). The H5 home screen counts only the main components.

## Try it live

Tap the phone stage below to switch between the home, button, form, chart, and settings demos, toggle Light/Dark mode, or scan the QR code on a real device.

<InlinePhoneDemo />

## Live interactive previews

<table>
  <tr>
    <td align="center" width="50%">
      <img src="/readme/demo-theme-studio.gif" alt="Live light/dark switching, 4 brand presets, and workbench scene" width="260" /><br/>
      <sub>Live Light/Dark Toggle · 4 Brand Presets · Workbench Scene</sub>
    </td>
    <td align="center" width="50%">
      <img src="/readme/demo-chart-ai.gif" alt="Zero-dep 2D Canvas charts, AI reasoning accordion, and streaming chat" width="260" /><br/>
      <sub>Zero-dep 2D Canvas Charts · AI Reasoning · Streaming Chat</sub>
    </td>
  </tr>
</table>

## Why teams choose ms-ui

| Pillar | What it solves in production |
| --- | --- |
| Native Vapor + standard TS | One clean codebase runs on Web, WeChat Mini Program, Android, iOS, and HarmonyOS 6.0+ with no legacy H5 CSS hacks |
| Lean core + modular packs | Core requests zero camera or webview permissions; built-in `consentGranted` privacy gate keeps store reviews friction-free |
| Surface tiers + adaptive FPS | Three light/dark surface levels, 4 brand presets, large-font scale, iOS 26 native liquid glass, and automatic low-end fallback |
| Offline icons + IDE ready | 388 offline Remix icons with zero CDN dependencies, plus full TypeScript definitions, `web-types.json`, and `llms.txt` |

## Where to start

<div class="ms-cards">

- [Setup & Troubleshooting](/en/uniappx/troubleshooting) Complete `theme.json`, dialog page, WeChat `usingComponents`, and doctor CLI checklist.
- [Button](/en/uniappx/components/button) Everyday actions with zero-jitter loading, tap throttling, and SMS countdowns.
- [Form](/en/uniappx/components/form) Centralized `model` binding, concurrent async validation, and scroll-to-first-error.
- [Config Provider](/en/uniappx/components/config-provider) Scoped light/dark themes, brand colors, large-font scale, locale, and perf tiers.
- [Chart](/en/uniappx/components/chart) Optional pack powered by zero-dep 2D Canvas on all five platforms with optional Apache ECharts 6 on Web.
- [Scene Templates](/en/uniappx/scenes/) Nine copy-paste production page skeletons with live interactive phone previews.
- [AI Agent Skill](https://github.com/mugsun/mugsun-skills/blob/main/skills/mugsun-ui/SKILL.md) Install `mugsun-ui` and pair with [en/uniappx/llms.txt](/en/uniappx/llms.txt) for accurate Vapor code generation.

</div>

## Quickstart in 3 steps

<div class="ms-steps">

### 1. Install components and enable Vapor mode

For a new project, start directly from the pre-configured [mugsun-app](/en/app/) starter template to skip manual boilerplate.

For existing apps, import `ms-ui` in HBuilderX from the [DCloud Plugin Market](https://ext.dcloud.net.cn/plugin?name=ms-ui); installing any optional extension pack pulls in `ms-ui` automatically.

Alternatively, clone [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui) and copy `uni_modules/ms-ui` plus any optional packs into your project.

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

### 2. Import the stylesheet and initialize the runtime

Import the single stylesheet entry in `App.uvue` to load light/dark variables, four brand presets, large-font scaling, and WeChat icon fonts:

```scss
/* App.uvue <style lang="scss"> */
@import './uni_modules/ms-ui/styles/index.scss';
```

Optionally call `setupMsUI()` inside `onLaunch` in `App.uvue` to restore saved appearance, set the locale, and preload all 388 offline icons:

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

### 3. Drop tags directly into any page

Components under `uni_modules` register automatically via easycom—wrap your page in `<ms-page>` to enable dark mode, brand presets, and large-font scaling by default:

::: details View the complete page example

```vue
<template>
  <ms-page title="Home">
    <ms-button theme="primary" @click="save">Save</ms-button>
    <ms-button variant="outline" size="sm">Cancel</ms-button>
    <template #overlay>
      <ms-feedback-host />
    </template>
  </ms-page>
</template>

<script setup lang="ts">
import { showMsToast, syncMsNavBar } from '@/uni_modules/ms-ui'

onPageShow(() => {
  syncMsNavBar()
})

function save(): void {
  showMsToast({ message: 'Saved', type: 'success' })
}
</script>
```

:::

If you skip `<ms-page>`, bind `:class="msThemeClass('page')"` on the root `<view>`.

Run `node uni_modules/ms-ui/scripts/ms-ui-doctor.mjs . --print-snippets` for copy-pasteable `theme.json`, `ms-feedback-dialog`, and WeChat MP `usingComponents`, or open [Setup & Troubleshooting](/en/uniappx/troubleshooting).

</div>

::: tip Privacy consent gate
To defer reading OS appearance or hardware tiers until the user accepts your privacy dialog, pass `consentGranted: false` to `setupMsUI()` and invoke `grantMsConsent()` once accepted.
:::

::: details Fine-grained style imports and icon loading (advanced)
If you want a smaller stylesheet without presets or large-font scaling, import `styles/theme.scss` directly (plus `styles/ms-icons-mp-face.scss` inside `#ifdef MP-WEIXIN`).

Even if you skip `setupMsUI()`, `<ms-icon>` lazily triggers `ensureMsIconFontLoaded()` on first render so icons never render blank.
:::

## Calling component methods {#methods}

::: details Method examples and localization

Components with a Methods section expose imperative APIs through a template `ref`. Derive the instance type by PascalCasing the tag and appending `ComponentPublicInstance`:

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

### Built-in bilingual localization

All components include built-in Simplified Chinese (`zh-CN`) and English (`en-US`) labels. Switch globally with `setMsLocale('en-US')` or `setupMsUI({ locale: 'en-US' })`.

Register additional locales via `registerMsMessages()`, or override individual labels per instance through props like `confirmText` and `emptyText`.

:::

## Theme and dark mode {#theme}

Every component reads CSS variables across three surface tiers: page canvas (`--ms-color-bg-page`), elevated cards (`--ms-color-bg`), and muted control fills (`--ms-color-bg-muted`).

Release `v1.1.0` adds `--ms-color-control-border`, `--ms-color-placeholder`, and high-contrast semantic text tokens (`--ms-color-danger-text`, `--ms-color-success-text`, `--ms-color-warning-text`), monotonic 4-step light/dark grays, and default `0.5px` optical hairlines across dividers.

Theme tokens include `--ms-color-primary-text`, and `ms-page` syncs the theme automatically.

App Vapor enforces two platform rules: a CSS variable cannot reference another `var()`, and light/dark values of the same variable must use the same color format.

::: details Global dark mode and native bar sync

Initialize once with `setupMsUI()` in `App.uvue`, bind `msThemeClass()` on each page root, and call `syncMsNavBar()` inside `onPageShow` to keep native bars synchronized:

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

To rebrand the entire app globally, override two CSS variables in `App.uvue`:

```scss
page { --ms-color-primary: #5050d0; }
.ms-theme-dark { --ms-color-primary: #6d7cff; }
```

| Export | Purpose |
| --- | --- |
| `setupMsUI(options)` | One-call setup for theme, brand preset, font scale, locale, consent gate, and perf tier |
| `setupMsTheme(options)` | Configure theme storage keys, default mode, and native nav bar light/dark backgrounds |
| `setMsTheme(mode)` | Switch to `'auto'`, `'light'`, or `'dark'` and persist to local storage |
| `toggleMsTheme()` | Toggle between light and dark and lock out of system auto mode |
| `setMsBrandPreset(preset)` | Switch brand preset: `'default'`, `'obsidian'`, `'wechat'`, or `'indigo'` |
| `setMsFontScale(scale)` | Switch typography scale: `'normal'` or `'lg'` (accessible large text) |
| `msThemeClass(base)` | Assemble page root classes (dark, brand preset, large scale, perf tier, reduced motion) |
| `syncMsNavBar()` | Sync native navigation bar background and status bar text color |
| `msThemeMode` / `msThemeDark` | Read-only refs for selected theme mode and effective dark state |

:::

::: details System-only appearance and scoped brand theming
- To follow OS appearance exclusively without manual switching, import `styles/theme-auto.scss` and call `uni.setAppTheme({ theme: 'auto' })` in `onLaunch`. Do not mix with `common/theme.ts`.
- Enable `"darkmode": true` under `mp-weixin` and `web` in `manifest.json`, and pair `pages.json` with `theme.json` to avoid white flashes on cold launch.
- For scoped overrides or runtime palette generation, see [Config Provider brand colors](/en/uniappx/components/config-provider#brand).
- For build-time palette derivation, call `ms-brand-light` and `ms-brand-dark` mixins from `theme-vars.scss`.
:::

## Platform and version matrix

Requires HBuilderX `5.38` or later; `5.39+` is recommended to unlock iOS 26 native liquid glass and the latest Vapor compiler optimizations.

::: details Check platform support and minimum versions

| Target platform | Minimum version | Rendering and platform features |
| --- | --- | --- |
| Web (H5) | Modern desktop & mobile browsers | Runs the same source; `ms-chart` supports full Apache ECharts 6 `:option` |
| WeChat Mini Program | uni-app x capable base library | Runs the same source; offline icons inlined via conditional compile; lean core |
| Android | Android 6.0+ | Native Vapor rendering with hardware scoring and automatic low-end fallback |
| iOS | iOS 15.0+ | Native Vapor rendering; iOS 26+ enables `<glass-effect-view>` in `ms-blur` |
| HarmonyOS | HarmonyOS 6.0+ | Native Vapor rendering with ArkUI button width locking and progressive lists |

:::

## Repository packages and extension overview

By package, the 151 public components in `v1.1.6` span `ms-ui` (137), `ms-kits` (6) and 8 extensions (1 each).

The core package requests zero sensitive permissions. Heavy or store-compliance features live in optional packs that declare `ms-ui` as an automatic dependency.

::: details Compare the 10 packages and their versions

| Package | Version | Components | Scope |
| --- | --- | --- | --- |
| `ms-ui` (Core) | `1.1.6` | 137 | Basic, Form, Navigation, Display, Feedback, AI chat kit, and page shells (all 137 documented below) |
| `ms-kits` (Compliance) | `1.1.6` | 6 | Privacy consent modal, Android permission banner, CN ID/plate input, pay sheet, login auth bar, share sheet |
| `ms-blur` | `1.1.6` | 1 | [Blur](/en/uniappx/components/blur) · Native iOS 26+ liquid glass, `backdrop-filter` on Web/MP, graceful fallback elsewhere |
| `ms-camera` | `1.1.6` | 1 | [Camera](/en/uniappx/components/camera) · Native `<camera>` viewfinder for photos, video recording, and live scanning |
| `ms-chart` | `1.1.6` | 1 | [Chart](/en/uniappx/components/chart) · 8 shorthand chart types; zero-dep 2D Canvas on all 5 platforms with optional ECharts 6 on Web |
| `ms-editor` | `1.1.6` | 1 | [Editor](/en/uniappx/components/editor) · Markdown editor with formatting toolbar, word count, and live preview |
| `ms-graph` | `1.1.6` | 1 | [Graph](/en/uniappx/components/graph) · Native 2D Canvas graph canvas with tree, force-directed, and layered DAG layouts |
| `ms-markdown` | `1.1.6` | 1 | [Markdown](/en/uniappx/components/markdown) · Native rendering without `<web-view>`, streaming cursor, and fast long-doc mode |
| `ms-svg` | `1.1.6` | 1 | [Svg](/en/uniappx/components/svg) · Local SVG files and inline markup with dynamic tinting and HarmonyOS decode cache |
| `ms-webview` | `1.1.6` | 1 | [Webview](/en/uniappx/components/webview) · Managed `<web-view>` with navigation bar, loading bar, and default-deny host allowlist |

:::

## Complete component index (151 pages)

All 151 interactive component pages are indexed below. You can also launch the <a href="/demo/index.html" target="_blank">full H5 demo app</a> in a new tab.

::: details Basic (19)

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
| [Copy](/en/uniappx/components/copy) | `ms-copy` |
| [Safe Area](/en/uniappx/components/safe-area) | `ms-safe-area` |
| [Space](/en/uniappx/components/space) | `ms-space` |

::: details Form (30)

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
| [Between Time](/en/uniappx/components/between-time) | `ms-between-time` |
| [OTP Input](/en/uniappx/components/otp-input) | `ms-otp-input` |
| [Verify Code](/en/uniappx/components/verify-code) | `ms-verify-code` |

::: details Navigation & Layout (21)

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
| [Action Bar](/en/uniappx/components/action-bar) | `ms-action-bar` |
| [Footer Bar](/en/uniappx/components/footer-bar) | `ms-footer-bar` |
| [Page](/en/uniappx/components/page) | `ms-page` |

::: details Display (34)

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
| [Cropper](/en/uniappx/components/cropper) | `ms-cropper` |
| [Descriptions](/en/uniappx/components/descriptions) | `ms-descriptions` |
| [Html](/en/uniappx/components/html) | `ms-html` |
| [List Page](/en/uniappx/components/list-page) | `ms-list-page` |
| [Read More](/en/uniappx/components/read-more) | `ms-read-more` |
| [Timeline](/en/uniappx/components/timeline) | `ms-timeline` |

::: details Feedback (18)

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
| [Feedback Host](/en/uniappx/components/feedback-host) | `ms-feedback-host` |
| [Floating Panel](/en/uniappx/components/floating-panel) | `ms-floating-panel` |

::: details Media & Advanced (15)

| Component | Tag |
| --- | --- |
| [Barrage](/en/uniappx/components/barrage) | `ms-barrage` |
| [Chat](/en/uniappx/components/chat) | `ms-chat` |
| [Devtool](/en/uniappx/components/devtool) | `ms-devtool` |
| [Drag](/en/uniappx/components/drag) | `ms-drag` |
| [Drag Item](/en/uniappx/components/drag-item) | `ms-drag-item` |
| [Finger](/en/uniappx/components/finger) | `ms-finger` |
| [View To Full](/en/uniappx/components/view-tofull) | `ms-view-tofull` |
| [AI Toolbar](/en/uniappx/components/ai-toolbar) | `ms-ai-toolbar` |
| [Attachment Bar](/en/uniappx/components/attachment-bar) | `ms-attachment-bar` |
| [Audio](/en/uniappx/components/audio) | `ms-audio` |
| [Chat Composer](/en/uniappx/components/chat-composer) | `ms-chat-composer` |
| [Citation](/en/uniappx/components/citation) | `ms-citation` |
| [Prompts](/en/uniappx/components/prompts) | `ms-prompts` |
| [Thinking](/en/uniappx/components/thinking) | `ms-thinking` |
| [Voice Input](/en/uniappx/components/voice-input) | `ms-voice-input` |

::: details Compliance Kits (6)

| Component | Tag |
| --- | --- |
| [Auth Bar](/en/uniappx/components/auth-bar) | `ms-auth-bar` · ms-kits |
| [China Input](/en/uniappx/components/china-input) | `ms-china-input` · ms-kits |
| [Pay Sheet](/en/uniappx/components/pay-sheet) | `ms-pay-sheet` · ms-kits |
| [Permission Banner](/en/uniappx/components/permission-banner) | `ms-permission-banner` · ms-kits |
| [Privacy Modal](/en/uniappx/components/privacy-modal) | `ms-privacy-modal` · ms-kits |
| [Share Sheet](/en/uniappx/components/share-sheet) | `ms-share-sheet` · ms-kits |

::: details Optional extension packs (8)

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

:::

:::

:::

:::

:::

:::

:::

:::
