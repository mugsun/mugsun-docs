---
title: Card 卡片
demo: pages/demo/display/card
---

# Card 卡片

结构化内容卡片，按固定层次排布封面图、标题、副标题、正文与底部操作区。

## 基础用法

传入 `image` 显示封面图，缺省时不占位；`shadow` 亮色采用无外边框轻投影，可选 `headerBorder` 加标题分隔线。

```vue
<template>
  <ms-card
    image="/static/demo-cover.png"
    image-height="sm"
    title="图文卡片"
    subtitle="副标题说明文字"
    content="头图、标题、副标题与正文按固定层次排布。"
    bordered
  />
  <ms-card
    title="纯文字卡片"
    subtitle="无头图时不占位"
    content="卡片高度跟随正文自然延展。"
    shadow
  />
</template>
```

## 插槽与底部操作

通过默认插槽、`#image`、`#title`、`#subtitle` 与 `#footer` 自由组合业务内容和操作按钮。

```vue
<template>
  <ms-card title="任务摘要" subtitle="支持默认正文插槽与底部操作区" bordered>
    <ms-tag theme="primary">进行中</ms-tag>
    <template #footer>
      <view class="card-actions">
        <ms-button size="sm" variant="outline" theme="default" @click="onCancel">取消</ms-button>
        <ms-button size="sm" @click="onConfirm">查看详情</ms-button>
      </view>
    </template>
  </ms-card>
</template>

<script setup lang="ts">
function onCancel(): void {
  uni.showToast({ title: '已取消', icon: 'none' })
}

function onConfirm(): void {
  uni.showToast({ title: '查看详情', icon: 'none' })
}
</script>
```

## 状态图标与尺寸

设置 `status-icon` 在标题右上角展示操作图标，点击仅触发 `@status` 而不冒泡至卡片 `@click`。

```vue
<template>
  <ms-card
    image="/static/demo-cover.png"
    image-height="lg"
    radius="md"
    title="大头图卡片"
    subtitle="点击右上角图标单独触发 @status"
    status-icon="more-line"
    bordered
    @click="onCardTap"
    @status="onStatusTap"
  />
</template>

<script setup lang="ts">
function onCardTap(): void {
  uni.showToast({ title: '点击卡片', icon: 'none' })
}

function onStatusTap(): void {
  uni.showToast({ title: '更多操作', icon: 'none' })
}
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | `string` | `''` | 卡片标题 |
| subtitle | `string` | `''` | 卡片副标题 |
| content | `string` | `''` | 正文文案 |
| image | `string` | `''` | 封面图地址 |
| imageHeight | `'sm' \| 'md' \| 'lg'` | `'md'` | 封面图高度档位 |
| statusIcon | `string` | `''` | 右上角状态图标名，留空不渲染 |
| radius | `'md' \| 'lg'` | `'lg'` | 圆角档位 |
| bordered | `boolean` | `false` | 是否显示描边 |
| headerBorder | `boolean` | `false` | 是否在标题区下方显示 `0.5px` 光学分隔细线 |
| shadow | `boolean` | `false` | 是否显示投影（亮色无外边框轻投影，暗色保留微高光描边） |
| clickable | `boolean` | `false` | 是否开启整卡按压缩放与可点光标（不影响 `@click` 触发） |
| haptic | `boolean` | `true` | 可点击或点状态图标时是否触发轻触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | — | 点击卡片时触发 |
| status | — | 点击右上角状态图标时触发（不冒泡） |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| image | 自定义封面区域 |
| title | 自定义标题行 |
| subtitle | 自定义副标题行 |
| default | 自定义正文内容 |
| footer | 底部操作区域 |
