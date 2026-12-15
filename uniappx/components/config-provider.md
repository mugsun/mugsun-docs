---
title: Config Provider 主题配置
demo: pages/demo/basic/config-provider
---

# Config Provider 主题配置

`ms-config-provider` 是局部主题容器，只影响它包住的内容。可以用 `themeVars` 覆盖其中的 CSS 变量，或把这一块切换为暗色。

容器不带圆角也不裁切内容，投影和角标伸出容器的部分照常显示。暗色块要圆角时，外层包带圆角和 `overflow: hidden` 的 `view`。

## 基础用法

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

## 换品牌色 {#brand}

用 `common/brand.ts` 的 `msBrandVars()` 可以从一个颜色算出浅底、禁用色和上面的文字色，直接传给 `themeVars`：

```vue
<template>
  <ms-config-provider :theme-vars="brandVars">
    <ms-button block>主要按钮</ms-button>
    <ms-tag theme="primary">浅色标签</ms-tag>
  </ms-config-provider>
</template>

<script setup lang="ts">
import { msBrandVars } from '@/uni_modules/ms-ui/common/brand'

const brandVars: Record<string, any> = msBrandVars({ primary: '#5856d6' })
</script>
```

- 支持 `primary`、`danger`、`success` 和 `warning` 四个语义色，只写要换的。
- 压在色块上的文字色会自动按对比度选黑或白，需要固定白色时可再覆盖 `--ms-color-on-primary`。
- 暗色下第二个参数传 `true`，比如 `msBrandVars(colors, msThemeDark.value)`。
- App 上文字色不会从 `view` 传给原生 `<text>`，容器里的文字请用 `ms-text` 或直接取 `var(--ms-color-text)`。

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| themeVars | `Record<string, any> \| null` | `null` | 要覆盖的 CSS 变量；键以 `--` 开头原样使用，其余补 `--ms-` 前缀，值为 `null` 不生效 |
| theme | `string` | `'light'` | 主题：`dark` 切为暗色变量并铺暗色底，`light` 跟随外层 |
| block | `boolean` | `true` | 是否撑满宽度，放进横排行时可设为 `false` |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| change | `payload: Record<string, any>` | 挂载时、主题或变量键和值变化后触发，`payload` 含 `count` 和 `theme` |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 主题生效的内容 |
