---
title: 接入清单与排障
description: mugsun-uniappx-ui（ms-ui）新手最小闭环接入清单、微信小程序与弹窗配置、体检脚本和常见问题排查。
---

# 接入清单与排障

第一次接入 `ms-ui` 时，照着本页清单一次配齐主题、弹窗、小程序子组件与 TS 补全，避免静默失效。

## 新项目推荐起手

如果是从零新建业务工程，推荐直接克隆预配好的 [mugsun-app](/app/) 应用基座模板。

基座已配齐 `manifest.json`、`theme.json`、`pages.json`、暗黑同步与合规门禁，打开即可开发。

### 环境要求与目录差异

请使用 HBuilderX `5.38+`（推荐 `5.39+`）；更早版本不支持 `vapor-default-script-lang: "ts"`。

| 工程形态 | 配置文件位置 | `App.uvue` 引入样式路径 |
| --- | --- | --- |
| HBuilderX 标准工程 | 工程根目录 | `./uni_modules/ms-ui/styles/index.scss` |
| CLI 工程（含 `src/`） | `src/` 目录 | `@/uni_modules/ms-ui/styles/index.scss` |

## 最小闭环配置清单

手动接入现有工程时，按下方 5 段配置一次合并即可跑通暗黑、品牌预设、弹窗与五端编译。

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

放在工程根目录（CLI 工程放 `src/theme.json`），防止微信小程序与 Web 冷启动闪白。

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

同时注册全局顶层弹窗页 `ms-feedback-dialog` 与微信小程序内部静态子组件 `usingComponents`。

```json
{
  "pages": [
    {
      "path": "pages/index/index",
      "style": {
        "navigationBarTitleText": "首页",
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

加入类型声明文件后，全部 151 个组件模板与 `MsFormComponentPublicInstance` 等 ref 类型均会生效。

```json
{
  "include": [
    "uni_modules/ms-ui/types/components.d.ts"
  ]
}
```

### 5. `App.uvue` 与首页

`<ms-page>` 默认开启 `autoTheme`，无需额外包裹 `<view>` 即可自动适配亮暗、预设与大字。

```vue
<!-- App.uvue -->
<script setup lang="ts">
import { setupMsUI } from '@/uni_modules/ms-ui'

onLaunch(() => {
  setupMsUI({
    themeMode: 'auto',
    preset: 'default',
    scale: 'normal',
    locale: 'zh-CN',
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
  <ms-page title="首页">
    <ms-button theme="primary" @click="onTap">开始使用</ms-button>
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
  showMsToast({ message: '接入成功', type: 'success' })
}
</script>
```

## 一键体检脚本

装好 `uni_modules/ms-ui` 后，在业务工程根目录运行零依赖体检脚本，自动检查 13 项配置。

```bash
# 运行完整接入与蒸汽规范体检
node uni_modules/ms-ui/scripts/ms-ui-doctor.mjs .

# 直接打印可复制的最小闭环配置片段
node uni_modules/ms-ui/scripts/ms-ui-doctor.mjs . --print-snippets
```

## 常见翻车排查

### 1. 设了 `themeMode: 'dark'` 或品牌预设，页面却没有变化

主题变量挂在 `.ms-theme-dark` 与预设类上，未绑定根类时切换不会生效。

- 确认 `App.uvue` 已引入 `uni_modules/ms-ui/styles/index.scss`。
- 用 `<ms-page>` 包裹（默认 `autoTheme`），或根 `<view>` 绑 `:class="msThemeClass('page')"`。
- 在页面 `onPageShow` 中调用 `syncMsNavBar()` 同步原生导航栏。

### 2. 图标显示空白或小方块

先打开 [Icon 图标速查](/uniappx/components/icon) 确认名称无误（支持别名检索，如 `user` 对应 `person`）。

- 确认 `App.uvue` 引入的是 `styles/index.scss`，而非仅局部 CSS 文件。
- 微信小程序只引 `theme.scss` 时，需额外在 `#ifdef MP-WEIXIN` 内引入 `ms-icons-mp-face.scss`。

### 3. `showMsToast` / `showMsModal` 弹出的是系统原生弹窗

命令式反馈在 App / Web 优先走 `ms-feedback-dialog` 顶层弹窗页，未注册时会自动回退。

- 按上文在 `pages.json` 注册 `ms-feedback-dialog`，且务必带上 `"disableScroll": true`。
- 微信小程序端在 `<ms-page #overlay>` 中挂载 `<ms-feedback-host />` 即可获得统一视觉样式。
- 同页已写 `<ms-modal>` / `<ms-toast>` 时，改导入 `showMsModal` / `showMsToast` 防遮蔽。

### 4. 微信小程序 Tabs / 日历 / 级联 / 空状态静默消失且零报错

微信小程序编译不会对未登记的内部跨目录子组件报错，只会渲染成空节点。

- 按上文在 `pages.json` 的 `globalStyle["mp-weixin"].usingComponents` 补齐 6 项映射。
- 若仍偶发丢图标或按钮，将 `mp-weixin.optimization.subPackages` 设为 `false`。

### 5. 报 `vapor-default-script-lang` 错误，或克隆后 `npm run dev` 报错

`vapor-default-script-lang: "ts"` 为 HBuilderX `5.38+` 特性，低版本无法识别。

- 升级 HBuilderX 至 `5.38` 或更高版本（推荐 `5.39+`）。
- 演示仓库是 HBuilderX uni-app x 工程，没有 `npm run dev`，请用 HBuilderX 打开根目录运行。

### 6. 找不到 `MsFormComponentPublicInstance` 类型，或小程序主包超限

- 类型报错：在 `tsconfig.json` `include` 加入 `uni_modules/ms-ui/types/components.d.ts`。
- 主包超限：开启 `lazyCodeLoading: "requiredComponents"`，并把业务页面拆入 `subPackages` 分包。
