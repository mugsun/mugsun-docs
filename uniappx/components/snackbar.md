---
title: Snackbar 消息条
demo: pages/demo/feedback/snackbar
---

# Snackbar 消息条

顶部或底部的悬浮消息条，支持语义色、图标、关闭按钮和操作按钮。

## 基础用法

通过 `v-model:visible` 控制显示，传入 `content` 显示消息文本。

```vue
<template>
  <ms-button @click="visible = true">显示消息条</ms-button>
  <ms-snackbar v-model:visible="visible" content="这是一条带图标的消息通知" />
</template>

<script setup lang="ts">
const visible = ref(false)
</script>
```

## 语义主题

通过 `theme` 切换 `info`、`success`、`warning`、`error` 四种语义样式。

```vue
<template>
  <ms-snackbar v-model:visible="ok" theme="success" content="保存成功" />
  <ms-snackbar
    v-model:visible="err"
    theme="error"
    content="网络异常，请稍后重试"
  />
</template>

<script setup lang="ts">
const ok = ref(false)
const err = ref(false)
</script>
```

## 操作按钮与底部通栏

传入 `action-text` 显示右侧操作按钮；`placement="bottom"` 切到底部，`block` 贴边铺满。

```vue
<template>
  <ms-snackbar
    v-model:visible="visible"
    content="发现新版本 v2.0"
    action-text="立即更新"
    placement="bottom"
    block
    :duration="0"
    @action="onUpdate"
  />
</template>

<script setup lang="ts">
const visible = ref(false)

function onUpdate(): void {
  visible.value = false
}
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | 是否显示（支持 `v-model:visible`） |
| content | `string` | `''` | 消息文案 |
| theme | `'info' \| 'success' \| 'warning' \| 'error'` | `'info'` | 语义主题 |
| showIcon | `boolean` | `true` | 是否显示左侧图标 |
| icon | `string` | `''` | 自定义图标名（为空时使用主题默认图标） |
| closeBtn | `boolean` | `false` | 是否显示右侧关闭按钮 |
| actionText | `string` | `''` | 右侧操作按钮文案 |
| placement | `'top' \| 'bottom'` | `'top'` | 展示位置 |
| align | `'left' \| 'center'` | `'left'` | 文案对齐方式 |
| block | `boolean` | `false` | 是否通栏铺满宽度 |
| duration | `number` | `3000` | 自动关闭延时（毫秒），`0` 表示不自动关闭 |
| zIndex | `number` | `1200` | 层级 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:visible | `(visible: boolean)` | 显示状态变化 |
| action | — | 点击操作按钮时触发 |
| close | — | 点击关闭按钮时触发 |
| duration-end | — | 定时自动关闭时触发 |
