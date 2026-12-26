---
title: Share Sheet
demo: pages/demo/kits/share-sheet
---

# Share Sheet

Multi-channel share sheet with native 2D Canvas poster export, WeChat share, and save.

This component ships in the optional `uni_modules/ms-kits` package (auto-depends on `ms-ui`).

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认态 -->
  <ms-share-sheet ref="defaultShareRef" />
  <!-- 专题海报分享 -->
  <ms-share-sheet
    v-model:visible="shareOpen"
    poster-title="跨端高性能组件实践"
    poster-subtitle="原生蒸汽渲染 · 四端一致体验"
    share-url="https://github.com/mugsun/mugsun-uniappx-ui"
    @select="onSelect"
    @save-poster="onSavePoster"
  />
  <!-- 自定义渠道与精简底栏 -->
  <ms-share-sheet
    v-model="customOpen"
    title="快捷操作"
    :options="customOptions"
    :show-cancel="false"
    share-url="https://github.com/mugsun/mugsun-uniappx-ui"
    @select="onCustomSelect"
  />
</template>

<script setup lang="ts">
const customOpen = ref(false)

const customOptions: ShareOption[] = [
  { key: 'poster', label: '生成海报', icon: 'qr-code-line', tone: 'warning' },
  { key: 'copy', label: '复制链接', icon: 'links-line', tone: 'primary' },
  { key: 'pin', label: '收藏本页', icon: 'bookmark-line', tone: 'success' },
]

const shareOpen = ref(false)

function onSelect(opt: { key?: string; label: string }) : void {
  console.log('onSelect')
}

function onSavePoster(res: { ok: boolean }) : void {
  console.log('onSavePoster')
}

function onCustomSelect(opt: { key?: string; label: string }) : void {
  console.log('onCustomSelect')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible | `boolean \| null` | - | 是否打开面板（支持 v-model:visible） |
| modelValue | `boolean \| null` | - | 兼容默认 v-model |
| title | `string` | - | 面板标题 |
| shareUrl | `string` | - | 待分享链接（点「复制链接」与绘制海报二维码时使用） |
| posterTitle | `string` | - | 海报标题 |
| posterSubtitle | `string` | - | 海报副标题 |
| posterTip | `string` | - | 海报底部提示文案 |
| options | `any[] \| null` | - | 自定义渠道列表 |
| showCancel | `boolean` | - | 是否显示底部取消栏 |
| cancelText | `string` | - | 底部取消栏文案 |
| haptic | `boolean` | - | 轻触觉反馈 |
| zIndex | `number` | - | 弹层层级 z-index（0 使用全局弹层栈自动分配） |
| customClass | `string` | - | 外部自定义样式类 |

## Events

| Event | Description |
| --- | --- |
| close | Emitted on `close` |
| copy | Emitted on `copy` |
| save-poster | Emitted on `save-poster` |
| select | Emitted on `select` |
| update:modelValue | Emitted on `update:modelValue` |
| update:visible | Emitted on `update:visible` |

## Slots

| Slot | Description |
| --- | --- |
| footer | Named slot `#footer` |
| header | Named slot `#header` |
| poster | Named slot `#poster` |

## Methods

| Method | Description |
| --- | --- |
| close() | Exposed instance method `close` |
| open() | Exposed instance method `open` |
| savePoster() | Exposed instance method `savePoster` |
