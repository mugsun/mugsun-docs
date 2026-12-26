---
title: Result
demo: pages/demo/display/result
---

# Result

`ms-result` is a result-page feedback block with an icon or image, a title, a description and an optional action area.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 状态主题 -->
  <ms-result
    :theme="currentTheme"
    :title="currentTitle"
    :description="currentDesc"
  />
  <!-- 插图与操作按钮 -->
  <ms-result
    :image="customIllustrationSrc"
    title="已提交审核"
    description="资料已进入审核队列，通常 24 小时内反馈结果"
    show-actions
  >
    <template #extra>
      <view>
        <text>申请单号：MS-20261222-0842</text>
      </view>
    </template>
    <ms-button size="sm" variant="outline" @click="onAction">返回列表</ms-button>
    <view />
    <ms-button size="sm" theme="primary" @click="onPrimary">查看进度</ms-button>
  </ms-result>
  <!-- 自定义图标与纯文案 -->
  <ms-result title="已受理申请" description="默认结果态，自动匹配主题图标与文字层级" />
  <ms-result icon="star-line" title="收藏成功" description="可在个人中心随时查看已收藏项目" />
  <ms-result icon="none" title="纯文案结果" description="省略图标，适合轻量内嵌提示" />
</template>

<script setup lang="ts">
const themeDescs = [
  '预计 1–3 个工作日处理完成',
  '部分字段可能影响后续流程，建议先确认',
  '请检查网络连接后重新提交',
  '系统正在后台排队处理，请稍候',
]

const themeIndex = ref(0)

const themeKeys = ['success', 'warning', 'error', 'default']

const themeTitles = ['提交成功', '请核对信息', '提交失败', '已受理申请']

const currentDesc = computed((): string => themeDescs[themeIndex.value])

const currentTheme = computed((): 'default' | 'success' | 'warning' | 'error' => {
  return themeKeys[themeIndex.value] as 'default' | 'success' | 'warning' | 'error'
})

const currentTitle = computed((): string => themeTitles[themeIndex.value])

const customIllustrationSrc = computed((): string => {
  return msThemeDark.value ? '/static/empty-illustration-dark.png' : '/static/empty-illustration.png'
})

function onAction() : void {
  console.log('onAction')
}

function onPrimary() : void {
  console.log('onPrimary')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| theme | `'default' \| 'success' \| 'warning' \| 'error'` | `'default'` | Type, which sets the default icon and color |
| title | `string` | `''` | Title |
| description | `string` | `''` | Description text |
| icon | `string` | `''` | Icon name; empty uses the default icon of the type, and `none` hides it |
| image | `string` | `''` | Image URL; replaces the icon when set |
| showActions | `boolean` | `false` | Whether to show the action area, filled through the default slot |

## Slots

| Slot | Description |
| --- | --- |
| title | Custom title; `title` by default |
| description | Custom description; `description` by default |
| default | Action area content, shown when `showActions` is `true` |
