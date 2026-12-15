---
title: Modal Page
demo: pages/demo/feedback/modal-page
---

# Modal Page

`ms-modal-page` is a modal page that covers the whole screen, with a title bar and a close button, a scrollable body and an optional footer for actions.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <ms-modal-page v-model:visible="basicVisible" title="整页详情" @open="onOpen" @close="onClose">
    <text>这是基础整页模态内容，支持内部滚动承载长文或完整表单。</text>
    <text>盖住宿主页而不走原生独立窗口，返回与关闭逻辑更统一。</text>
  </ms-modal-page>
  <ms-modal-page v-model:visible="footerVisible" title="订单确认">
    <text>内容区固定滚动，底部插槽常驻主操作按钮。</text>
    <template #footer>
      <ms-button block theme="primary" @click="footerVisible = false">完成确认</ms-button>
    </template>
  </ms-modal-page>
  <ms-modal-page v-model:visible="noCloseVisible" title="用户协议" :show-close="false" close-on-overlay-click>
    <text>隐藏右上角关闭钮时，顶部会留出遮罩区域，可点遮罩或底部按钮关闭。</text>
    <template #footer>
      <ms-button block theme="primary" @click="noCloseVisible = false">我知道了</ms-button>
    </template>
  </ms-modal-page>
</template>

<script setup lang="ts">
const basicVisible = ref(false)

const footerVisible = ref(false)

const noCloseVisible = ref(false)

function onOpen() : void {
  console.log('onOpen')
}

function onClose() : void {
  console.log('onClose')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | Whether visible |
| title | `string` | `''` | Title |
| showClose | `boolean` | `true` | Whether to show the close button |
| closeOnOverlayClick | `boolean` | `false` | Whether clicking the overlay closes |
| zIndex | `number` | `1100` | z-index |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:visible | `value: boolean` | Fires when the page opens or closes; used by `v-model:visible` |
| close | — | Fires when the page closes |
| open | — | Fires when the page opens |

## Slots

| Slot | Description |
| --- | --- |
| default | Page content; scrolls when it overflows |
| footer | Footer area for actions |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `open()` | Opens the page; requires `v-model:visible` |
| `close()` | Closes the page; requires `v-model:visible` |
