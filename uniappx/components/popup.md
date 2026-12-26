---
title: Popup 弹出层
demo: pages/demo/feedback/popup
---

# Popup 弹出层

从屏幕四边或居中弹出的内容容器。

## 弹出位置

通过 `placement` 指定弹出方向，支持 `bottom`、`top`、`left`、`right`、`center`。

```vue
<template>
  <ms-button @click="visible = true">底部弹出</ms-button>
  <ms-popup v-model:visible="visible" placement="bottom">
    <text>弹出层内容</text>
  </ms-popup>
</template>

<script setup lang="ts">
const visible = ref(false)
</script>
```

## 标题与关闭按钮

传入 `title` 显示标题，开启 `close-btn` 显示右上角关闭图标。

```vue
<template>
  <ms-button @click="visible = true">带标题与关闭</ms-button>
  <ms-popup v-model:visible="visible" title="弹出层标题" close-btn>
    <text>点击右上角图标或遮罩均可关闭</text>
  </ms-popup>
</template>

<script setup lang="ts">
const visible = ref(false)
</script>
```

## 遮罩与圆角

通过 `close-on-overlay-click` 控制点击遮罩是否关闭，`round` 控制圆角。

```vue
<template>
  <ms-popup
    v-model:visible="visible"
    title="锁定遮罩"
    close-btn
    :close-on-overlay-click="false"
    :round="false"
  >
    <text>仅点击关闭按钮收起</text>
  </ms-popup>
</template>

<script setup lang="ts">
const visible = ref(false)
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | 是否显示（支持 `v-model:visible`） |
| placement | `'top' \| 'bottom' \| 'left' \| 'right' \| 'center'` | `'bottom'` | 弹出位置 |
| title | `string` | `''` | 顶部标题 |
| closeBtn | `boolean` | `false` | 是否显示关闭按钮 |
| round | `boolean` | `true` | 是否显示圆角 |
| showOverlay | `boolean` | `true` | 是否显示遮罩层 |
| closeOnOverlayClick | `boolean` | `true` | 点击遮罩是否关闭 |
| zIndex | `number` | `1000` | 层级 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:visible | `(visible: boolean)` | 显示状态变化 |
| open | — | 打开时触发 |
| close | — | 关闭时触发 |
| overlay-click | — | 点击遮罩层时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 弹出层主体内容 |
