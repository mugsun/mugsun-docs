---
title: Sheet 容器
demo: pages/demo/basic/sheet
---

# Sheet 容器

`ms-sheet` 是卡片式的容器，可以设置底色、圆角、内外边距，以及边框和投影。

设置 `url` 后点击会跳转到该页面；没有 `url` 时点击触发 `click` 事件。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <ms-sheet radius="lg" padding="md">
    <ms-sheet bordered radius="md">
      <ms-text>描边中圆角容器</ms-text>
    </ms-sheet>
    <view>
      <ms-sheet variant="muted" radius="lg">
        <ms-text>浅灰底面容器</ms-text>
      </ms-sheet>
    </view>
    <view>
      <ms-sheet variant="primary" radius="lg" shadow>
        <text>主色高亮容器</text>
      </ms-sheet>
    </view>
  </ms-sheet>
  <ms-sheet radius="lg" padding="md">
    <ms-sheet radius="lg" bordered :loading="loading">
      <ms-text>加载中状态下自动覆盖半透明遮罩</ms-text>
    </ms-sheet>
    <view>
      <ms-button size="sm" variant="outline" @click="toggleLoading">
        {{ loading ? '结束加载' : '开始加载' }}
      </ms-button>
    </view>
    <view>
      <ms-sheet radius="lg" bordered pressable @click="onSheetClick">
        <ms-text>可点击容器（带按压态）</ms-text>
      </ms-sheet>
    </view>
  </ms-sheet>
  <ms-sheet shadow radius="lg" padding="none">
    <ms-cell-group>
      <ms-cell title="账号与安全" arrow />
      <ms-cell title="消息通知" note="已开启" arrow />
      <ms-cell title="隐私设置" arrow :bordered="false" />
    </ms-cell-group>
    <view>
      <ms-button theme="primary" block>保存设置</ms-button>
    </view>
  </ms-sheet>
</template>

<script setup lang="ts">
const loading = ref(true)

function toggleLoading(): void {
  loading.value = !loading.value
}

function onSheetClick() : void {
  console.log('onSheetClick')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| variant | `'default' \| 'muted' \| 'primary'` | `'default'` | 底色：default / muted / primary |
| radius | `'md' \| 'lg'` | `'lg'` | 圆角大小：md / lg |
| padding | `'none' \| 'md' \| 'lg'` | `'md'` | 内边距：none / md / lg |
| margin | `'none' \| 'page'` | `'none'` | 外边距：none 无 / page 页面边距 |
| bordered | `boolean` | `false` | 是否显示边框 |
| shadow | `boolean` | `false` | 是否显示投影 |
| loading | `boolean` | `false` | 是否显示加载中，加载时点击无效 |
| url | `string` | `''` | 点击后跳转的页面路径 |
| pressable | `boolean` | `false` | 是否带按压效果；设置了 `url` 时自动带有 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | — | 点击时触发；设置了 `url` 或正在加载时不触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 容器内容 |
