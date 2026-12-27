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
  <ms-button variant="solid" theme="primary" block @click="openDefault">打开默认分享面板</ms-button>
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
import type { ShareOption } from '@/uni_modules/ms-kits/components/ms-share-sheet/ms-share-sheet.uvue'

const defaultShareRef = ref<any>(null)

const customOpen = ref(false)

const customOptions: ShareOption[] = [
  { key: 'poster', label: '生成海报', icon: 'qr-code-line', tone: 'warning' },
  { key: 'copy', label: '复制链接', icon: 'links-line', tone: 'primary' },
  { key: 'pin', label: '收藏本页', icon: 'bookmark-line', tone: 'success' },
]

const shareOpen = ref(false)

function openDefault(): void {
  defaultShareRef.value?.open()
}

function onSelect(opt: { key?: string; label: string }): void {
  console.log('onSelect', opt.label)
}

function onSavePoster(res: { ok: boolean; path?: string; errMsg?: string }): void {
  console.log('onSavePoster', res.ok)
}

function onCustomSelect(opt: { key?: string; label: string }): void {
  console.log('onCustomSelect', opt.label)
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- On WeChat Mini Program, channels with `openType: 'share'` (or the default `key: 'wechat'`) render a native `<button open-type="share">`; implement `onShareAppMessage` on the host page.
- Reserved option keys `poster` and `copy` trigger built-in poster preview rendering and clipboard copying of `shareUrl` automatically.
- Saving the poster is disabled when both `shareUrl` and the `#poster` slot are omitted to avoid exporting blank QR frames.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible | `boolean \| null` | `null` | Controls sheet visibility via `v-model:visible` |
| modelValue | `boolean \| null` | `null` | Controls sheet visibility via default `v-model` (takes precedence over `visible` when non-null) |
| title | `string` | `'分享给好友'` | Sheet heading (auto-localized by locale) |
| shareUrl | `string` | `''` | Target share URL used by the copy action and rendered into the poster QR code |
| posterTitle | `string` | `''` | Poster headline; falls back to `title` when empty |
| posterSubtitle | `string` | `''` | Optional poster subtitle shown below the headline |
| posterTip | `string` | `'扫描二维码立即查看'` | Footer hint below the poster QR code (auto-localized by locale) |
| options | `ShareOption[] \| null` | `null` | Custom channel list; defaults to 4 built-in channels (WeChat, Moments, Poster, Copy Link) when `null` |
| showCancel | `boolean` | `true` | Shows the bottom cancel bar while on the channel grid view |
| cancelText | `string` | `'取消'` | Cancel bar label (auto-localized by locale) |
| haptic | `boolean` | `true` | Triggers light haptic feedback when tapping options or saving posters |
| zIndex | `number` | `0` | Overlay z-index (`0` delegates to the internal `<ms-popup>` stack) |
| customClass | `string` | `''` | Extra CSS class appended to the sheet root |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| select | `option: ShareOption` | Fires when any channel item is selected |
| copy | `payload: { ok: boolean; url?: string }` | Fires after the built-in `copy` channel attempts to write `shareUrl` to the clipboard |
| save-poster | `payload: { ok: boolean; path?: string; errMsg?: string }` | Fires after poster export completes with the saved path or Data URL on success |
| close | — | Fires when the sheet transitions from open to closed |
| update:visible | `value: boolean` | Fires when visibility changes to sync `v-model:visible` |
| update:modelValue | `value: boolean` | Fires when visibility changes to sync default `v-model` |

## Slots

| Slot | Description |
| --- | --- |
| header | Custom header content replacing the default title that switches between channels and poster preview |
| poster | Custom poster preview card replacing the built-in QR poster card |
| footer | Custom footer content replacing the default bottom cancel bar |

## Methods

| Method | Description |
| --- | --- |
| `open(): void` | Opens the share sheet |
| `close(): void` | Closes the share sheet and resets poster preview state |
| `savePoster(): Promise<boolean>` | Exports the poster (downloads PNG on Web; saves to album on App and WeChat Mini Program) and resolves whether saving succeeded |
