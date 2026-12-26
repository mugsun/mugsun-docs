---
title: Config Provider
demo: pages/demo/basic/config-provider
---

# Config Provider

Scoped theme and runtime context container for overriding appearance, brand colors, font scale, locale, haptics, reduced motion, and performance tiers on any subtree.

Use it to embed a dark preview card inside a light page, apply per-tenant branding at runtime, or clamp heavy sections to a low-end visual tier.

The container adds no border radius and does not clip overflow, so shadows and badges render freely. Wrap an explicit dark block in a rounded `view` with `overflow: hidden` when rounded corners are needed.

## Basic usage

The live phone demo covers default inheritance, dynamic brand palettes, nested overrides, and the `primary` shorthand prop:

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 换品牌色 -->
  <ms-config-provider>
    <ms-text variant="secondary" size="sm">默认透传容器，继承当前页面主题</ms-text>
  </ms-config-provider>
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
    <view>
      <ms-alert :closable="false">提示条与按钮同步响应局部品牌色</ms-alert>
    </view>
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
  <ms-config-provider primary="#0f766e" :block="false">
    <ms-tag theme="primary" variant="solid">青绿主色</ms-tag>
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
  { label: '默认蓝', light: '#006ee6', dark: '#3b9eff' },
  { label: '靛蓝', light: '#5856d6', dark: '#7c7aff' },
  { label: '粉红', light: '#d61f45', dark: '#fb4d6e' },
  { label: '青绿', light: '#0f766e', dark: '#2dd4bf' },
]

const brandVars = computed((): Record<string, any> => {
  const brand = brands[brandIndex.value]
  return brandOf(brand.light, brand.dark)
})

const heroVars: Record<string, any> = { 'color-text': '#ffffff', 'color-text-secondary': '#ffffff' }

const innerVars = computed((): Record<string, any> => brandOf('#d61f45', '#d61f45'))

const outerVars = computed((): Record<string, any> => brandOf('#5856d6', '#5e5ce6'))

function onChange(payload: Record<string, any>) : void {
  console.log('onChange')
}
</script>
```
<!-- demo-snippets:end -->

## Brand colors and subtree isolation {#brand}

For instant rebranding, pass `primary`, `danger`, `success`, or `warning` directly—the provider derives tinted surfaces, disabled tones, and WCAG-contrast text colors for the active light or dark context.

You can also pre-compute variables with `msBrandVars()` and pass them via `:theme-vars` or bind them onto the page root `:style`:

```vue
<template>
  <!-- Shorthand props: auto-derives full scale for light or dark context -->
  <ms-config-provider primary="#5856d6">
    <ms-button block>Primary button</ms-button>
    <ms-tag theme="primary">Light tag</ms-tag>
  </ms-config-provider>

  <!-- Scoped overrides: dark card in light page + locale + low perf tier -->
  <ms-config-provider theme="dark" locale="en-US" scale="lg" perf-tier="low">
    <ms-button block>Dark Card Preview</ms-button>
  </ms-config-provider>
</template>
```

::: details Cross-platform tips and gotchas
- `theme="inherit"` (default) follows parent providers and host dark mode; explicit `theme="light"` or `"dark"` enables light cards inside dark pages and vice versa.
- App Vapor forbids nested CSS variable references (`--a: var(--b)`); `ms-config-provider` filters out any `themeVars` entry containing `var(` or `null` at runtime.
- On App, text color does not cascade from `view` to native `<text>`. Use `ms-text` or reference `var(--ms-color-text)` directly inside themed blocks.
- Pass `transparent` alongside explicit `theme="light" | "dark"` when overlaying tokens on gradients or photos without filling a solid background.
:::

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| themeVars | `Record<string, any> \| null` | `null` | CSS variables to override; prefixes `--ms-` automatically and skips `null` or `var(` values |
| primary / danger / success / warning | `string` | `''` | Shorthand hex colors (`#rgb` / `#rrggbb`) that auto-derive surface, disabled, and foreground tokens |
| theme | `'inherit' \| 'light' \| 'dark'` | `'inherit'` | Appearance mode: inherit host or inject full light/dark token set |
| transparent | `boolean` | `false` | Keeps background transparent when `theme` is explicitly `light` or `dark` |
| block | `boolean` | `true` | Stretches to full width; set `false` inside horizontal flex rows |
| scale | `'' \| 'default' \| 'lg'` | `''` | Scoped typography scale (`'lg'` enables large-text mode) |
| size | `string` | `''` | Default child component size propagated via context |
| haptic | `boolean \| null` | `null` | Scoped haptic feedback override (`null` inherits parent) |
| locale | `string` | `''` | Scoped locale override (e.g. `'zh-CN'` / `'en-US'`) |
| zIndexBase | `number \| null` | `null` | Scoped starting z-index for nested overlays |
| reducedMotion | `boolean \| null` | `null` | Scoped reduced-motion override (`null` inherits global) |
| perfTier | `'inherit' \| 'auto' \| 'high' \| 'balanced' \| 'low'` | `'inherit'` | Scoped performance tier (e.g. force `'low'` to strip blur/shadows in a subtree) |
| customClass | `string` | `''` | Extra root CSS class |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| change | `payload: { count, theme, isDark, locale, scale, reducedMotion, perfTier }` | Fires when effective theme, variables, or context values change |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `getConfig(): MsConfigContext` | Returns the resolved configuration context for this subtree |

## Slots

| Slot | Description |
| --- | --- |
| default | Subtree receiving the scoped theme and config context |
