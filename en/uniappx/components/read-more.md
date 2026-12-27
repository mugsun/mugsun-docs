---
title: Read More
demo: pages/demo/display/read-more
---

# Read More

Collapsible long-text container with gradient fade and smooth expand/collapse toggle.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础展开（自动检测超行） -->
  <ms-read-more :content="baseStory" />
  <!-- 短文本不超行（自动隐藏展开按钮） -->
  <ms-read-more :lines="2" content="不超过两行的短文案不会误显「展开全文」按钮。" />
  <!-- 受控三行折叠与展开状态 -->
  <ms-read-more
    v-model="open"
    :lines="3"
    :content="article"
    expand-text="阅读全部"
    collapse-text="收起正文"
  />
  <!-- 任意内容块按高度折叠 -->
  <ms-read-more :collapsed-height="72" expand-text="展开全部说明" collapse-text="收起说明">
    <view>
      <text>1. 支持预订前 24 小时免费取消，无需额外手续费。</text>
      <text>2. 办理入住时请携带有效身份证件，前台提供 24 小时服务。</text>
      <text>3. 馆内全区域覆盖高速无线网络，并配备自助洗衣与行李寄存。</text>
    </view>
  </ms-read-more>
</template>

<script setup lang="ts">
const rmLocale = ref('zh-CN' as 'zh-CN' | 'en-US')

const article = '本次秋季版本更新全面优化了阅读排版与深色模式层次，正文在多终端屏幕下自动适配字阶与行高。无论是折叠屏展开阅读长文，还是在窄屏单手浏览商品详情，组件都会实时测算内容高度并智能决定是否显示展开按钮。'

const baseStory = computed((): string =>
  rmLocale.value == 'en-US'
    ? 'Morning sea breezes brush past limestone cliffs and whitewashed walls along the coastal trail, leading to a quiet overlook where warm afternoon light invites a slow pour-over coffee.'
    : '清晨的海风掠过礁石与白墙，沿海岸步道前行十余分钟即可抵达观景台。午后光线柔和，适合放慢脚步喝一杯手冲咖啡，记录旅途中的片刻宁静。',
)

const open = ref(false)
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- Lightweight measurement probes detect overflow automatically, hiding the toggle button when content fits and unmounting probes once measured.
- Viewport resizes, font scale changes, and locale updates trigger automatic re-measurement; call `remeasure()` after async content loads inside the default slot.
- `showFade` applies to overflowing collapsed slot content and uses a 3-step solid feather on iOS and HarmonyOS to avoid grey banding from transparent gradients.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| content | `string` | `''` | Plain text body rendered via internal `<ms-paragraph>` when no default slot is provided |
| lines | `number` | `2` | Maximum visible lines when collapsed (`> 0`); also derives fallback clamp height for slot content |
| maxHeight | `number` | `0` | Collapsed height limit in px for default slot content (`0` falls back to `collapsedHeight` or `lines`) |
| collapsedHeight | `number` | `0` | Alias for `maxHeight` in px when `maxHeight` is `0` |
| modelValue | `boolean \| null` | `null` | Controlled expanded state for default `v-model` (takes precedence over `expanded` when non-null) |
| expanded | `boolean \| null` | `null` | Controlled expanded state for `v-model:expanded` |
| expandText | `string` | `'展开全文'` | Expand toggle label (auto-localized by locale) |
| collapseText | `string` | `'收起'` | Collapse toggle label (auto-localized by locale) |
| collapsible | `boolean` | `true` | Allows collapsing after expanding; hides the toggle once expanded when `false` |
| showFade | `boolean` | `true` | Shows a soft bottom fade overlay on overflowing collapsed slot content |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | Text size (inherits from `<ms-config-provider>` when omitted, forwarded to `<ms-paragraph>`) |
| tone | `'default' \| 'primary' \| 'secondary' \| 'tertiary' \| 'success' \| 'warning' \| 'danger'` | `'default'` | Text semantic tone forwarded to `<ms-paragraph>` |
| align | `'left' \| 'center' \| 'right'` | `'left'` | Text alignment forwarded to `<ms-paragraph>` |
| selectable | `boolean` | `false` | Enables long-press text selection on `content` |
| actionAlign | `'left' \| 'center' \| 'right'` | `'left'` | Horizontal alignment of the expand/collapse toggle |
| haptic | `boolean` | `true` | Triggers light haptic feedback when toggling |
| customClass | `string` | `''` | Extra CSS class appended to the root container |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| toggle | `expanded: boolean` | Fires whenever the expanded state changes |
| update:modelValue | `expanded: boolean` | Fires when expanded state changes to sync default `v-model` |
| update:expanded | `expanded: boolean` | Fires when expanded state changes to sync `v-model:expanded` |

## Slots

| Slot | Description |
| --- | --- |
| default | Custom collapsible block content; overrides `content` and clamps by `maxHeight` or `collapsedHeight` |

## Methods

| Method | Description |
| --- | --- |
| `toggle(): void` | Toggles expanded state (no-op when already expanded and `collapsible` is `false`) |
| `setExpanded(next: boolean): void` | Sets the expanded state directly and emits `toggle` plus `v-model` updates on change |
| `remeasure(): void` | Re-runs overflow measurement immediately, useful after async images or dynamic slot content settles |
