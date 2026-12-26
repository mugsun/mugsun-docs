---
title: Swipe Cell
demo: pages/demo/feedback/swipe-cell
---

# Swipe Cell

`ms-swipe-cell` is a cell that swipes sideways. Swipe left to reveal the action panel on the right, and swipe right to reveal the panel on the left.

Content of the right panel goes in the `actions` slot and its state binds with `v-model:opened`; the left panel uses the `left` slot and `v-model:openedLeft`.

The component does not collapse other open cells for you; do that in the `open` event if you need it. For long-press menus, listen to the component's `hold` event instead of putting `@longpress` on slot content.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础左滑 -->
  <ms-swipe-cell v-model:opened="singleOpened" @open="onOpen" @close="onClose">
    <template #actions>
      <view hover-class="demo-swipe-action--pressed" :hover-start-time="0" :hover-stay-time="70" @click="onAction('删除')">
        <text>删除</text>
      </view>
    </template>
    <view>
      <text>单操作行 · 左滑删除</text>
    </view>
  </ms-swipe-cell>
  <ms-swipe-cell :bordered="false">
    <template #actions>
      <view hover-class="demo-swipe-action--pressed" :hover-start-time="0" :hover-stay-time="70" @click="onAction('收藏')">
        <text>收藏</text>
      </view>
      <view hover-class="demo-swipe-action--pressed" :hover-start-time="0" :hover-stay-time="70" @click="onAction('删除')">
        <text>删除</text>
      </view>
    </template>
    <view>
      <text>双操作行</text>
      <text>左滑露出收藏与删除，自动互斥收起他行</text>
    </view>
  </ms-swipe-cell>
  <!-- 双侧动作与命令式控制 -->
  <ms-swipe-cell ref="cmdSwipe" :bordered="false" @open="onOpenSide">
    <template #left>
      <view hover-class="demo-swipe-action--pressed" :hover-start-time="0" :hover-stay-time="70" @click="onAction('收藏')">
        <text>收藏</text>
      </view>
    </template>
    <template #actions>
      <view hover-class="demo-swipe-action--pressed" :hover-start-time="0" :hover-stay-time="70" @click="onAction('删除')">
        <text>删除</text>
      </view>
    </template>
    <view>
      <text>左右均可滑动</text>
      <text>右滑收藏 · 左滑删除</text>
    </view>
  </ms-swipe-cell>
</template>

<script setup lang="ts">
const singleOpened = ref(false)

function onOpen() : void {
  console.log('onOpen')
}

function onClose() : void {
  console.log('onClose')
}

function onAction(text: string) : void {
  console.log('onAction')
}

function onOpenSide(side: string) : void {
  console.log('onOpenSide')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| opened | `boolean` | `false` | Whether the right panel is open. Works with `v-model:opened` |
| openedLeft | `boolean` | `false` | Whether the left panel is open. Works with `v-model:openedLeft` |
| disabled | `boolean` | `false` | Whether to disable swiping |
| threshold | `number` | `20` | Swipe distance (px) past which the panel opens on release |
| bordered | `boolean` | `true` | Whether to show the bottom divider |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:opened | `value: boolean` | Fires when the right panel opens or closes; used by `v-model:opened` |
| update:openedLeft | `value: boolean` | Fires when the left panel opens or closes; used by `v-model:openedLeft` |
| open | `side: string` | Fires when a panel opens; `side` is `left` or `right` |
| close | — | Fires when the panel closes |
| click | `area: string` | Fires when the content is tapped while closed (`area` is `content`); tapping while open only closes it, and releasing after `hold` does not fire `click` |
| hold | `area: string` | Fires on long-pressing the content (`area` is `content`); suppressed while dragging or open, and does not fire `click` on release |
| dragstart | — | Fires when a finger touches down and swiping starts |
| dragend | — | Fires when swiping ends |

## Slots

| Slot | Description |
| --- | --- |
| default | Cell content |
| actions | Action panel on the right |
| left | Panel on the left |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `open()` | Opens the right panel |
| `openLeft()` | Opens the left panel |
| `close()` | Closes the panel |
| `toggle()` | Closes the open panel, or opens the right panel when none is open |
| `isOpened(): boolean` | Whether a panel is open |
