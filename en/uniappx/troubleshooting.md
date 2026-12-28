---
title: Setup & Troubleshooting
description: Minimal working setup checklist, WeChat Mini Program and dialog configuration, doctor diagnostics, and FAQ for mugsun-uniappx-ui (ms-ui).
---

# Setup & Troubleshooting

Use this checklist on your first `ms-ui` integration to wire theme classes, imperative dialogs, WeChat subcomponents, and TypeScript types correctly from minute one.

## Recommended starter

For a brand-new app, start directly from the pre-configured [mugsun-app](/en/app/) template repository.

It ships with `manifest.json`, `theme.json`, `pages.json`, dark mode sync, and compliance defaults already wired.

### Prerequisites and directory layout

HBuilderX `5.38+` is required (`5.39+` recommended); older versions do not recognize `vapor-default-script-lang: "ts"`.

| Project layout | Config files location | Stylesheet import in `App.uvue` |
| --- | --- | --- |
| HBuilderX root project | Repository root | `./uni_modules/ms-ui/styles/index.scss` |
| CLI project (`src/`) | `src/` directory | `@/uni_modules/ms-ui/styles/index.scss` |

## Minimal working configuration

When integrating into an existing app, merge these 5 snippets to get dark mode, brand presets, imperative dialogs, and 5-platform builds working together.

### 1. `manifest.json`

```json
{
  "uni-app-x": {
    "vapor": true,
    "styleIsolationVersion": "2",
    "vapor-default-script-lang": "ts"
  },
  "web": {
    "darkmode": true
  },
  "mp-weixin": {
    "darkmode": true,
    "themeLocation": "theme.json",
    "usingComponents": true,
    "lazyCodeLoading": "requiredComponents"
  }
}
```

### 2. `theme.json`

Place at project root (`src/theme.json` for CLI projects) to prevent white flashes on cold launch in WeChat Mini Program and Web.

```json
{
  "light": {
    "navBgColor": "#f5f5f7",
    "navTxtStyle": "black",
    "bgColor": "#f5f5f7",
    "bgTxtStyle": "dark",
    "backgroundColor": "#f5f5f7",
    "backgroundTextStyle": "dark"
  },
  "dark": {
    "navBgColor": "#000000",
    "navTxtStyle": "white",
    "bgColor": "#000000",
    "bgTxtStyle": "light",
    "backgroundColor": "#000000",
    "backgroundTextStyle": "light"
  }
}
```

### 3. `pages.json`

Register the top-level dialog page `ms-feedback-dialog` plus the 6 internal static subcomponents required by WeChat Mini Program.

```json
{
  "pages": [
    {
      "path": "pages/index/index",
      "style": {
        "navigationBarTitleText": "Home",
        "disableScroll": true
      }
    },
    {
      "path": "uni_modules/ms-ui/pages/ms-feedback-dialog/ms-feedback-dialog",
      "style": {
        "navigationStyle": "custom",
        "disableScroll": true
      }
    }
  ],
  "globalStyle": {
    "navigationBarTextStyle": "@navTxtStyle",
    "navigationBarBackgroundColor": "@navBgColor",
    "backgroundColor": "@bgColor",
    "backgroundTextStyle": "@bgTxtStyle",
    "mp-weixin": {
      "usingComponents": {
        "calendar-panel": "/uni_modules/ms-ui/components/ms-calendar/calendar-panel",
        "cascader-panel": "/uni_modules/ms-ui/components/ms-cascader/cascader-panel",
        "picker-city-panel": "/uni_modules/ms-ui/components/ms-picker-city/picker-city-panel",
        "ms-picker-date-panel": "/uni_modules/ms-ui/components/ms-picker-date/date-picker-panel",
        "ms-tabs-nav": "/uni_modules/ms-ui/components/ms-tabs/tabs-nav",
        "illustration-art": "/uni_modules/ms-ui/components/ms-empty/illustration-art"
      }
    }
  }
}
```

### 4. `tsconfig.json`

Include the bundled global declarations for full IntelliSense across all 151 components and `ref` types such as `MsFormComponentPublicInstance`.

```json
{
  "include": [
    "uni_modules/ms-ui/types/components.d.ts"
  ]
}
```

### 5. `App.uvue` and home page

`<ms-page>` enables `autoTheme` by default, so dark mode, brand presets, and large-font scaling work out of the box without extra wrapper views.

```vue
<!-- App.uvue -->
<script setup lang="ts">
import { setupMsUI } from '@/uni_modules/ms-ui'

onLaunch(() => {
  setupMsUI({
    themeMode: 'auto',
    preset: 'default',
    scale: 'normal',
    locale: 'en-US',
  })
})
</script>

<style lang="scss">
@import './uni_modules/ms-ui/styles/index.scss';
</style>
```

```vue
<!-- pages/index/index.uvue -->
<template>
  <ms-page title="Home">
    <ms-button theme="primary" @click="onTap">Get started</ms-button>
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

function onTap(): void {
  showMsToast({ message: 'Connected', type: 'success' })
}
</script>
```

## One-command diagnostics

Run the zero-dependency doctor script from your app root to verify all 13 integration checks:

```bash
# Run full setup & Vapor redline diagnostics
node uni_modules/ms-ui/scripts/ms-ui-doctor.mjs .

# Print ready-to-copy minimal configuration snippets
node uni_modules/ms-ui/scripts/ms-ui-doctor.mjs . --print-snippets
```

## Common pitfalls and fixes

### 1. `themeMode: 'dark'`, brand preset, or large font has no visible effect

Dark and preset variables apply under `.ms-theme-dark` and preset classes on each page root.

- Confirm `App.uvue` imports `uni_modules/ms-ui/styles/index.scss`.
- Wrap pages in `<ms-page>` (`autoTheme` defaults to `true`), or bind `:class="msThemeClass('page')"` on the root `<view>`.
- Call `syncMsNavBar()` inside `onPageShow` to keep the native navigation bar in sync.

### 2. Icons render blank or as missing glyph boxes

Check the [Icon catalog](/en/uniappx/components/icon) to verify the canonical icon name (aliases like `user` map to `person`).

- Confirm `App.uvue` imports `styles/index.scss` rather than a partial stylesheet.
- If importing `theme.scss` manually, also import `styles/ms-icons-mp-face.scss` inside `#ifdef MP-WEIXIN`.

### 3. `showMsToast` / `showMsModal` falls back to native OS dialogs

On App and Web, imperative feedback uses `ms-feedback-dialog` via `uni.openDialogPage` and silently falls back if unregistered.

- Register `ms-feedback-dialog` in `pages.json` with `"disableScroll": true` as shown above.
- On WeChat Mini Program, mount `<ms-feedback-host />` inside `<ms-page #overlay>` to render the styled overlay.
- Always import `showMsModal` / `showMsToast` aliases when `<ms-modal>` or `<ms-toast>` tags appear in the same SFC.

### 4. WeChat Mini Program tabs, calendar, cascader, or empty art vanish silently

WeChat silently drops unregistered cross-directory subcomponents as empty nodes without console or compiler errors.

- Add the 6 `globalStyle["mp-weixin"].usingComponents` entries shown above to `pages.json`.
- If icons or buttons still disappear intermittently across subpackages, set `mp-weixin.optimization.subPackages` to `false` in `manifest.json`.

### 5. `vapor-default-script-lang` error or `npm run dev` missing

- Upgrade HBuilderX to `5.38+` (`5.39+` recommended) to support standard TypeScript in Vapor mode.
- The `mugsun-uniappx-ui` demo repository is an HBuilderX project without a `npm run dev` Vite script—open its root directory in HBuilderX to run.

### 6. Missing `MsFormComponentPublicInstance` type or WeChat main package > 2 MB

- Missing types: add `"uni_modules/ms-ui/types/components.d.ts"` to `tsconfig.json` `include`.
- Package size: enable `lazyCodeLoading: "requiredComponents"` and split feature pages into `subPackages`.
