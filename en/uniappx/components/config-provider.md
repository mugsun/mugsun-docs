---
title: Config Provider
demo: pages/demo/basic/config-provider
---

# Config Provider

`ms-config-provider` is a scoped theme container that only affects the content it wraps. Use `themeVars` to override CSS variables inside it, or switch that section to dark mode.

The container adds no border radius and does not clip its content, so shadows, badges and negative margins still render outside. Wrap a dark block in a `view` with `border-radius` and `overflow: hidden` when you want rounded corners.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 换品牌色 -->
  <ms-config-provider :theme-vars="brandVars" @change="onChange">
    <ms-button block>主要按钮</ms-button>
    <view>
      <view>
        <ms-button theme="light" size="sm">浅色按钮</ms-button>
      </view>
      <view>
        <ms-button variant="outline" size="sm">描边按钮</ms-button>
      </view>
      <view>
        <ms-button size="sm" disabled>禁用</ms-button>
      </view>
    </view>
    <view>
      <view>
        <ms-tag theme="primary" variant="solid">实心标签</ms-tag>
      </view>
      <view>
        <ms-tag theme="primary">浅色标签</ms-tag>
      </view>
      <view>
        <ms-tag theme="primary" variant="outline">描边标签</ms-tag>
      </view>
    </view>
    <ms-alert :closable="false">提示条与按钮同步响应局部品牌色</ms-alert>
  </ms-config-provider>
  <!-- 覆盖单个变量与嵌套 -->
  <ms-config-provider :theme-vars="heroVars">
    <ms-text bold size="lg">MS-UI</ms-text>
    <ms-text variant="secondary" size="sm">仅覆盖文字变量，适配深色背景块</ms-text>
  </ms-config-provider>
  <ms-config-provider :theme-vars="outerVars">
    <view>
      <ms-button block>外层品牌色</ms-button>
    </view>
    <ms-config-provider :theme-vars="innerVars">
      <ms-button block>内层覆盖外层</ms-button>
    </ms-config-provider>
  </ms-config-provider>
  <ms-config-provider :theme-vars="innerVars" :block="false">
    <ms-tag theme="primary">block="false"</ms-tag>
  </ms-config-provider>
</template>

<script setup lang="ts">
type BrandOption = {
  label: string
  light: string
  dark: string
}

const brandIndex = ref(0)

function brandOf(light: string, dark: string): Record<string, any> {
  return msThemeDark.value ? msBrandVars({ primary: dark }, true) : msBrandVars({ primary: light })
}

const brands: BrandOption[] = [
  { label: '默认蓝', light: '#0088ff', dark: '#0091ff' },
  { label: '靛蓝', light: '#5856d6', dark: '#5e5ce6' },
  { label: '粉红', light: '#ff2d55', dark: '#ff375f' },
  { label: '青绿', light: '#0d9488', dark: '#14b8a6' },
]

const brandVars = computed((): Record<string, any> => {
  const brand = brands[brandIndex.value]
  return brandOf(brand.light, brand.dark)
})

const heroVars: Record<string, any> = { 'color-text': '#ffffff', 'color-text-secondary': '#ffffff' }

const innerVars = computed((): Record<string, any> => brandOf('#ff2d55', '#ff375f'))

const outerVars = computed((): Record<string, any> => brandOf('#5856d6', '#5e5ce6'))

function onChange(payload: Record<string, any>) : void {
  console.log('onChange')
}
</script>
```
<!-- demo-snippets:end -->

## Brand colors {#brand}

Use `msBrandVars()` from `common/brand.ts` to derive light surface, disabled and foreground text colors from a base color, then pass the result to `themeVars`:

```vue
<template>
  <ms-config-provider :theme-vars="brandVars">
    <ms-button block>Primary button</ms-button>
    <ms-tag theme="primary">Light tag</ms-tag>
  </ms-config-provider>
</template>

<script setup lang="ts">
import { msBrandVars } from '@/uni_modules/ms-ui/common/brand'

const brandVars: Record<string, any> = msBrandVars({ primary: '#5856d6' })
</script>
```

- Supports `primary`, `danger`, `success` and `warning`; pass only the colors you want to replace.
- Foreground text color picks black or white based on contrast; override `--ms-color-on-primary` to force white.
- Pass `true` as the second argument in dark mode, for example `msBrandVars(colors, msThemeDark.value)`.
- On App, text color does not inherit from `view` to native `<text>`. Use `ms-text` or read `var(--ms-color-text)` directly.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| themeVars | `Record<string, any> \| null` | `null` | CSS variables to override; keys starting with `--` are used as is, others get `--ms-`, and `null` values are ignored |
| theme | `string` | `'light'` | Theme: `dark` applies dark variables and background; `light` inherits from outside |
| block | `boolean` | `true` | Whether to take the full width; set `false` inside a horizontal row |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| change | `payload: Record<string, any>` | Fires on mount and whenever `theme`, variable keys or values change; `payload` has `count` and `theme` |

## Slots

| Slot | Description |
| --- | --- |
| default | Content the theme applies to |
