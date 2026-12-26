---
title: Share Sheet 分享海报面板
demo: pages/demo/kits/share-sheet
---

# Share Sheet 分享海报面板

多渠道分享与原生 Canvas 海报导出面板，支持微信转发与保存相册。

该组件位于可选扩展包 `uni_modules/ms-kits`（导入时自动安装 `ms-ui`）。

## 基础用法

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

## 使用要点

- 微信端 `openType: 'share'` 或 `key: 'wechat'` 渲染原生转发按钮，需配 `onShareAppMessage`。
- 内置渠道保留 `poster` 与 `copy` 语义键，点击后分别进入海报预览或自动复制 `shareUrl`。
- 未传 `shareUrl` 且未使用 `#poster` 插槽时，海报保存按钮自动禁用以避免导出空图。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| visible | `boolean \| null` | `null` | 是否打开面板，支持 `v-model:visible` |
| modelValue | `boolean \| null` | `null` | 兼容默认 `v-model`（非 `null` 时优先于 `visible`） |
| title | `string` | `'分享给好友'` | 面板标题（随语言自动本地化） |
| shareUrl | `string` | `''` | 待分享链接，用于「复制链接」与生成海报二维码 |
| posterTitle | `string` | `''` | 海报主标题；为空时回退使用面板 `title` |
| posterSubtitle | `string` | `''` | 海报副标题，非空时显示在主标题下方 |
| posterTip | `string` | `'扫描二维码立即查看'` | 海报二维码下方提示文案（随语言自动本地化） |
| options | `ShareOption[] \| null` | `null` | 自定义渠道列表；为 `null` 时使用默认 4 项（微信好友、朋友圈、生成海报、复制链接） |
| showCancel | `boolean` | `true` | 渠道列表态下是否显示底部取消栏 |
| cancelText | `string` | `'取消'` | 底部取消栏文案（随语言自动本地化） |
| haptic | `boolean` | `true` | 点击渠道或保存海报时是否触发轻触觉反馈 |
| zIndex | `number` | `0` | 弹层层级，`0` 时由内部 `<ms-popup>` 全局弹层栈自动分配 |
| customClass | `string` | `''` | 面板根节点外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| select | `option: ShareOption` | 点击任意分享渠道项时触发 |
| copy | `payload: { ok: boolean; url?: string }` | 点击 `copy` 渠道写入剪贴板后触发 |
| save-poster | `payload: { ok: boolean; path?: string; errMsg?: string }` | 执行海报导出保存后触发，成功时携带导出路径或 Data URL |
| close | — | 面板由打开变为关闭时触发 |
| update:visible | `value: boolean` | 显隐状态变更时触发，用于 `v-model:visible` 同步 |
| update:modelValue | `value: boolean` | 显隐状态变更时触发，用于默认 `v-model` 同步 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| header | 自定义顶部标题区域，默认在渠道选择与海报预览间自动切换标题 |
| poster | 自定义海报预览卡片内容，替代内置二维码海报卡片 |
| footer | 自定义底部区域，替代默认取消栏 |

## 方法

| 方法 | 说明 |
| --- | --- |
| `open(): void` | 打开分享面板 |
| `close(): void` | 关闭分享面板并重置海报预览态 |
| `savePoster(): Promise<boolean>` | 导出海报图片（Web 下载 PNG，App 与微信小程序保存到相册），返回是否成功 |
