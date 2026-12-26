# ms-ui (uni-app x)

ms-ui is the mugsun component library for uni-app x. It targets apps, mini programs and H5. Components are written in vapor mode and TypeScript, and every tag starts with `ms-`.

The core library has 111 components, and there are 8 optional plugins. Each component has its own page that lists props, events, slots and methods.

![Four pages of the demo project](/readme/uniappx-demo.png)

From left to right, the screenshot shows the home, button, chart and settings pages of the demo project. The home page uses the dark theme.

## Where to start

<div class="ms-cards">

- [Button](/en/uniappx/components/button) Start with the most common component. Its demo runs in the phone frame on the right of the page.
- [Form](/en/uniappx/components/form) The form container, used together with `ms-form-item`.
- [Config Provider](/en/uniappx/components/config-provider) Give a whole area its own theme, for example switch it to dark.
- [Chart](/en/uniappx/components/chart) An optional plugin that draws eight chart types on canvas, such as line, bar and pie.

</div>

## Try the demos

Component pages with a demo are interactive. On wide screens the demo runs in the phone frame on the right of the page. On narrow screens, tap the H5 demo bar at the bottom.

The code under "Basic usage" on a component page comes from the template of its demo page, the same page that runs in the phone frame.

You can also open the <a href="/demo/index.html" target="_blank">full demo project</a> in a new tab. Its home page lists every demo page by group.

## Use it in a project

The components live in the `uni_modules/ms-ui` directory of your project. easycom registers them automatically, so you write the tags directly without any import:

```vue
<template>
  <ms-button theme="primary" @click="save">Save</ms-button>
  <ms-button variant="outline" size="sm">Cancel</ms-button>
</template>

<script setup lang="ts">
function save(): void {
  console.log('save')
}
</script>
```

Import the theme and icon font in `App.uvue`. Include the WeChat mini program font style with conditional compilation:

```scss
@import '@/uni_modules/ms-ui/styles/theme.scss';
/* #ifdef MP-WEIXIN */
@import '@/uni_modules/ms-ui/styles/ms-icons-mp-face.scss';
/* #endif */
```

On App and Web, load the icon font file in `onLaunch` of `App.uvue`, or icons will not render:

```ts
// #ifdef APP || WEB
let iconFont = "url('/uni_modules/ms-ui/static/web/fonts/ms-icons.woff2')"
// #ifdef APP
iconFont = "url('/uni_modules/ms-ui/static/app/fonts/ms-icons.ttf')"
// #endif
uni.loadFontFace({ global: true, family: 'ms-icons', source: iconFont })
// #endif
```

Core components live in `uni_modules/ms-ui/components/ms-<name>`.

Each optional plugin is a module of its own in `uni_modules/ms-<name>`. Add only the ones you use to your project.

::: info Open-source repository
ms-ui is released under the MIT License at [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui) (`v1.0.0`). Clone the repository and copy `uni_modules/` into your uni-app x project.
:::

### Calling component methods {#methods}

Some component pages have a Methods section. Get the component instance with a `ref`, then call the method:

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

The instance type comes from the tag name: write `ms-countdown` in PascalCase and append `ComponentPublicInstance`.

### Built-in text

Text that ships with the components defaults to Chinese, for example the labels of the confirm and cancel buttons. For other languages, pass your own text through props such as `confirmText`.

### Theme {#theme}

Components only read CSS variables, with default colors matching iOS system colors. Backgrounds have three layers, with `--ms-color-bg-page` on the page root.

Cards and bars use `--ms-color-bg`, while filled controls such as search inputs and default buttons use `--ms-color-bg-muted`.

App has two limits: a variable cannot reference another variable, and light and dark values of the same variable must use the same color format.

#### Follow system only

If you only follow the system appearance without a manual toggle, replace `theme.scss` with `theme-auto.scss`. Pages need no theme class:

```scss
@import '@/uni_modules/ms-ui/styles/theme-auto.scss';
```

On App, also call `uni.setAppTheme({ theme: 'auto' })` in `onLaunch`. Do not mix this with `common/theme.ts`.

#### Follow system and manual switching

For three modes (auto, light and dark) with persistence, import `common/theme.ts` and call `setupMsTheme()` in `onLaunch`:

```vue
<template>
  <view :class="rootClass">
    <ms-button theme="primary" @click="toggleMsTheme">Toggle theme</ms-button>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { msThemeClass, syncMsNavBar, toggleMsTheme } from '@/uni_modules/ms-ui/common/theme'

const rootClass = computed((): string => msThemeClass('page'))

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

| Export | Purpose |
| --- | --- |
| `setupMsTheme(options)` | Applies options and restores the saved mode; uses defaults when omitted |
| `setMsTheme(mode)` | Switches to `'auto'`, `'light'` or `'dark'` and persists the choice |
| `toggleMsTheme()` | Toggles between light and dark, locking to that mode |
| `msThemeClass(base)` | Builds the page root class, appending `ms-theme-dark` in dark mode |
| `syncMsNavBar()` | Syncs the native navigation bar and status bar text color |
| `msThemeMode` | Read-only ref of the selected mode |
| `msThemeDark` | Read-only ref of whether dark mode is currently active |
| `msSystemDark` | Read-only ref of whether the system is currently dark |

`setupMsTheme` accepts these optional settings:

| Option | Default | Description |
| --- | --- | --- |
| `storageKey` | `'ms-theme-mode'` | Storage key for persisting the choice; empty string disables persistence |
| `defaultMode` | `'auto'` | Default mode before the user makes a choice |
| `navBgLight` | `'#f2f2f7'` | Native navigation bar background in light mode |
| `navBgDark` | `'#000000'` | Native navigation bar background in dark mode |

- For WeChat mini programs, set `"darkmode": true` under `mp-weixin` in `manifest.json` so WeChat reports its theme.
- Reference `theme.json` variables in `pages.json` for initial native bar colors, and enable `"darkmode": true` under `web` in `manifest.json`.
- For scoped brand colors, see [Config Provider](/en/uniappx/components/config-provider#brand).
- For build-time global brand colors, use `ms-brand-light` and `ms-brand-dark` from `theme-vars.scss`.

## Platforms and versions

| Item | Description |
| --- | --- |
| HBuilderX | 5.33 or later (5.34+ recommended) |
| Runtime mode | uni-app x vapor mode |
| Verified platforms | Web, WeChat mini programs and iOS |
| Not verified yet | Android and HarmonyOS |

The tables below list every component by group.

## Basic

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

## Form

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

## Navigation & Layout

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

## Display

| Component | Tag |
| --- | --- |
| [Avatar](/en/uniappx/components/avatar) | `ms-avatar` |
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

## Feedback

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

## Media

| Component | Tag |
| --- | --- |
| [Barrage](/en/uniappx/components/barrage) | `ms-barrage` |
| [Chat](/en/uniappx/components/chat) | `ms-chat` |
| [Devtool](/en/uniappx/components/devtool) | `ms-devtool` |
| [Drag](/en/uniappx/components/drag) | `ms-drag` |
| [Drag Item](/en/uniappx/components/drag-item) | `ms-drag-item` |
| [Finger](/en/uniappx/components/finger) | `ms-finger` |
| [View To Full](/en/uniappx/components/view-tofull) | `ms-view-tofull` |

## Optional plugins

| Component | Tag |
| --- | --- |
| [Blur](/en/uniappx/components/blur) | `ms-blur` · optional plugin |
| [Camera](/en/uniappx/components/camera) | `ms-camera` · optional plugin |
| [Chart](/en/uniappx/components/chart) | `ms-chart` · optional plugin |
| [Editor](/en/uniappx/components/editor) | `ms-editor` · optional plugin |
| [Graph](/en/uniappx/components/graph) | `ms-graph` · optional plugin |
| [Markdown](/en/uniappx/components/markdown) | `ms-markdown` · optional plugin |
| [Svg](/en/uniappx/components/svg) | `ms-svg` · optional plugin |
| [Webview](/en/uniappx/components/webview) | `ms-webview` · optional plugin |

