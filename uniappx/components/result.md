---
title: Result 结果
demo: pages/demo/display/result
---

# Result 结果

`ms-result` 是结果页反馈，由图标或图片、标题、描述和可选的操作区组成。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| theme | `'default' \| 'success' \| 'warning' \| 'error'` | `'default'` | 类型，决定默认的图标和颜色 |
| title | `string` | `''` | 标题 |
| description | `string` | `''` | 描述文字 |
| icon | `string` | `''` | 图标名，留空使用类型对应的默认图标，`none` 表示不显示 |
| image | `string` | `''` | 图片地址，设置后代替图标 |
| showActions | `boolean` | `false` | 是否显示操作区，内容放在默认插槽 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| title | 自定义标题，默认显示 `title` |
| description | 自定义描述，默认显示 `description` |
| default | 操作区内容，`showActions` 为 `true` 时显示 |
