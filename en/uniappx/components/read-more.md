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

const article =

const baseStory = computed((): string =>
  rmLocale.value == 'en-US'
    ? 'Morning sea breezes brush past limestone cliffs and whitewashed walls along the coastal trail, leading to a quiet overlook where warm afternoon light invites a slow pour-over coffee.'
    : '清晨的海风掠过礁石与白墙，沿海岸步道前行十余分钟即可抵达观景台。午后光线柔和，适合放慢脚步喝一杯手冲咖啡，记录旅途中的片刻宁静。',
)

const open = ref(false)
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| content | `string` | - | 正文内容（未传默认插槽时渲染；空串不渲染广告占位） |
| lines | `number` | - | 收起时最多展示行数（>0 生效） |
| maxHeight | `number` | - | 传默认插槽时的收起最大高度（px，默认按 lines × 24px 推导） |
| collapsedHeight | `number` | - | 任意块收起高度别名（兼容旧 more 的 collapsedHeight） |
| modelValue | `boolean \| null` | - | 展开态（兼容默认 v-model） |
| expanded | `boolean \| null` | - | 展开态（兼容 v-model:expanded） |
| expandText | `string` | - | 展开文案 |
| collapseText | `string` | - | 收起文案 |
| collapsible | `boolean` | - | 是否允许展开后再次收起 |
| showFade | `boolean` | - | 收起且溢出时是否在正文底部显示柔和渐变遮罩 |
| size | `'sm' \| 'md' \| 'lg'` | - | 正文字号（透传给内部 ms-paragraph） |
| tone | `'default' \| 'primary' \| 'secondary' \| 'tertiary' \| 'success' \| 'warning' \| 'danger'` | - | 正文色调（透传给内部 ms-paragraph） |
| align | `'left' \| 'center' \| 'right'` | - | 正文对齐方式（透传给内部 ms-paragraph） |
| selectable | `boolean` | - | 是否允许长按选中正文 |
| actionAlign | `'left' \| 'center' \| 'right'` | - | 展开/收起按钮对齐方式 |
| haptic | `boolean` | - | 触发轻触觉 |
| customClass | `string` | - | 外部自定义样式类 |

## Events

| Event | Description |
| --- | --- |
| toggle | Emitted on `toggle` |
| update:expanded | Emitted on `update:expanded` |
| update:modelValue | Emitted on `update:modelValue` |

## Slots

| Slot | Description |
| --- | --- |
| default | Default content |

## Methods

| Method | Description |
| --- | --- |
| remeasure() | Exposed instance method `remeasure` |
| setExpanded() | Exposed instance method `setExpanded` |
| toggle() | Exposed instance method `toggle` |
