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
  <!-- Types -->
  <ms-config-provider :theme-vars="greenVars" @change="onChange">
    <ms-button theme="primary" block>Button inside provider</ms-button>
  </ms-config-provider>
  <ms-config-provider theme="dark">
    <view>
      <text>Text inside dark section</text>
      <ms-button theme="primary" block>Dark button</ms-button>
    </view>
  </ms-config-provider>
  <!-- Styles -->
  <ms-config-provider :theme-vars="orangeVars">
    <ms-button theme="primary" block>Orange primary</ms-button>
  </ms-config-provider>
  <ms-config-provider :theme-vars="textVars">
    <ms-cell title="Title text" note="Description text" />
  </ms-config-provider>
  <!-- Advanced -->
  <ms-config-provider :theme-vars="pinkVars" :block="false">
    <ms-button theme="primary" size="sm">Inline button</ms-button>
  </ms-config-provider>
  <ms-config-provider theme="dark" :theme-vars="darkPrimaryVars">
    <view>
      <text>Dark + custom primary</text>
      <ms-button theme="primary" block>Dark recolored button</ms-button>
    </view>
  </ms-config-provider>
  <ms-config-provider :theme-vars="greenVars">
    <ms-button theme="primary" block>Outer primary</ms-button>
    <view>
      <ms-config-provider :theme-vars="orangeVars">
        <ms-button theme="primary" block>Inner override</ms-button>
      </ms-config-provider>
    </view>
  </ms-config-provider>
</template>

<script setup lang="uts">
const darkPrimaryVars = ref(vars('#38bdf8'))

const greenVars = ref(vars('#0d9488'))

const orangeVars = ref(vars('#ea580c'))

const pinkVars = ref(vars('#db2777'))

const textVars = ref(new UTSJSONObject())

function onChange(payload: UTSJSONObject) : void {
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
