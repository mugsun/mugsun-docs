---
title: Toast 轻提示
demo: pages/demo/feedback/toast
---

# Toast 轻提示

轻量的操作反馈，展示后在 `duration` 到期时自动关闭。

## 基础用法

通过 `v-model:visible` 控制显示，传入 `message` 显示文案。

```vue
<template>
  <ms-button @click="visible = true">显示提示</ms-button>
  <ms-toast v-model:visible="visible" message="操作成功" />
</template>

<script setup lang="ts">
const visible = ref(false)
</script>
```

## 状态与加载

`theme` 支持 `success`、`warning`、`error` 和 `loading`；设为 `duration="0"` 需手动关闭。

```vue
<template>
  <ms-toast v-model:visible="ok" theme="success" message="保存成功" />
  <ms-toast
    v-model:visible="loading"
    theme="loading"
    direction="vertical"
    message="加载中…"
    :duration="0"
  />
</template>

<script setup lang="ts">
const ok = ref(false)
const loading = ref(false)
</script>
```

## 图标与展示位置

传入 `icon` 使用自定义图标，通过 `direction` 和 `placement` 控制排布与位置。

```vue
<template>
  <ms-toast
    v-model:visible="visible"
    icon="star"
    direction="vertical"
    placement="top"
    message="已收藏"
    show-overlay
  />
</template>

<script setup lang="ts">
const visible = ref(false)
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | 是否显示（支持 `v-model:visible`） |
| message | `string` | `''` | 提示文案 |
| theme | `'default' \| 'success' \| 'warning' \| 'error' \| 'loading'` | `'default'` | 主题类型 |
| icon | `string` | `''` | 自定义图标名（优先级高于主题默认图标） |
| direction | `'horizontal' \| 'vertical'` | `'horizontal'` | 图标与文案排列方向 |
| placement | `'top' \| 'middle' \| 'bottom'` | `'middle'` | 展示位置 |
| duration | `number` | `2000` | 自动关闭延时（毫秒），`0` 表示不自动关闭 |
| showOverlay | `boolean` | `false` | 是否显示遮罩阻止背景点击 |
| zIndex | `number` | `1100` | 层级 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:visible | `(visible: boolean)` | 显示状态变化 |
| close | — | 关闭时触发 |
