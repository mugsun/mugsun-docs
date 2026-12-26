---
title: Button 按钮
demo: pages/demo/basic/button
---

# Button 按钮

用于触发即时操作。

## 按钮类型

```vue
<template>
  <ms-button>主要</ms-button>
  <ms-button theme="success">成功</ms-button>
  <ms-button theme="warning">警告</ms-button>
  <ms-button theme="danger">危险</ms-button>
  <ms-button theme="default">默认</ms-button>
  <ms-button theme="light">浅色</ms-button>
</template>
```

## 按钮样式

```vue
<template>
  <ms-button variant="solid">填充</ms-button>
  <ms-button variant="outline">描边</ms-button>
  <ms-button variant="dashed">虚框</ms-button>
  <ms-button variant="text">文字</ms-button>
</template>
```

## 尺寸与形状

```vue
<template>
  <ms-button size="xs">极小</ms-button>
  <ms-button size="sm">小号</ms-button>
  <ms-button size="md">中号</ms-button>
  <ms-button size="lg">大号</ms-button>

  <ms-button shape="round">胶囊</ms-button>
  <ms-button shape="rectangle">圆角</ms-button>
  <ms-button shape="square">方形</ms-button>
  <ms-button shape="circle" icon="add-circle" icon-only />
</template>
```

## 图标、禁用与加载

```vue
<template>
  <ms-button icon="add-circle">新建</ms-button>
  <ms-button variant="outline" icon="search-line">搜索</ms-button>
  <ms-button disabled>禁用</ms-button>
  <ms-button :loading="loading" loading-text="提交中…" @click="onSubmit">点击加载</ms-button>
</template>

<script setup lang="ts">
const loading = ref(false)

function onSubmit(): void {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 1200)
}
</script>
```

## 块级与幽灵按钮

```vue
<template>
  <ms-button block>确认提交</ms-button>
  <ms-button ghost theme="default">幽灵按钮</ms-button>
</template>
```

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| theme | `'default' \| 'primary' \| 'danger' \| 'success' \| 'warning' \| 'light'` | `'primary'` | 主题色 |
| variant | `'solid' \| 'outline' \| 'dashed' \| 'text'` | `'solid'` | 样式：solid / outline / dashed / text |
| size | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸：xs / sm / md / lg |
| shape | `'round' \| 'rectangle' \| 'square' \| 'circle'` | `'round'` | 外形：round 胶囊 / rectangle 圆角 / square 方形 / circle 圆形 |
| block | `boolean` | `false` | 是否通栏宽度 |
| ghost | `boolean` | `false` | 幽灵按钮（透明底描边） |
| disabled | `boolean` | `false` | 是否禁用 |
| loading | `boolean` | `false` | 是否加载中 |
| loadingText | `string` | `'加载中…'` | 加载态文案；空串则只显示转圈 |
| icon | `string` | `''` | 左侧图标名 |
| iconOnly | `boolean` | `false` | 仅图标（正方形触控区） |
| formType | `'' \| 'submit' \| 'reset'` | `''` | 原生表单类型：submit / reset |
| openType | `string` | `''` | 微信开放能力：share / contact / getPhoneNumber / chooseAvatar / openSetting 等（小程序有效） |
| haptic | `boolean` | `true` | 点击时短震动（App / 小程序生效） |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | `e: UniPointerEvent` | 点击按钮时触发，禁用时不触发 |
| getphonenumber | `e: any` | 微信小程序 `open-type="getPhoneNumber"` 回调 |
| chooseavatar | `e: any` | 微信小程序 `open-type="chooseAvatar"` 回调 |
| contact | `e: any` | 微信小程序 `open-type="contact"` 回调 |
| opensetting | `e: any` | 微信小程序 `open-type="openSetting"` 回调 |
| error | `e: any` | 微信小程序开放能力发生错误时回调 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 按钮文字 |
