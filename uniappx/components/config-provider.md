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
  <!-- 组件类型 -->
  <ms-config-provider :theme-vars="greenVars" @change="onChange">
    <ms-button theme="primary" block>容器内按钮</ms-button>
  </ms-config-provider>
  <ms-config-provider theme="dark">
    <view>
      <text>暗色区块内文字</text>
      <ms-button theme="primary" block>暗色按钮</ms-button>
    </view>
  </ms-config-provider>
  <!-- 组件样式 -->
  <ms-config-provider :theme-vars="orangeVars">
    <ms-button theme="primary" block>橙色主色</ms-button>
  </ms-config-provider>
  <ms-config-provider :theme-vars="textVars">
    <ms-cell title="标题文字" note="说明文字" />
  </ms-config-provider>
  <!-- 组件深度 -->
  <ms-config-provider :theme-vars="pinkVars" :block="false">
    <ms-button theme="primary" size="sm">行内按钮</ms-button>
  </ms-config-provider>
  <ms-config-provider theme="dark" :theme-vars="darkPrimaryVars">
    <view>
      <text>暗色 + 自定义主色</text>
      <ms-button theme="primary" block>暗色换色按钮</ms-button>
    </view>
  </ms-config-provider>
  <ms-config-provider :theme-vars="greenVars">
    <ms-button theme="primary" block>外层主色</ms-button>
    <view>
      <ms-config-provider :theme-vars="orangeVars">
        <ms-button theme="primary" block>内层覆盖</ms-button>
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
