---
title: Notice Bar
demo: pages/demo/feedback/notice-bar
---

# Notice Bar

`ms-notice-bar` is a notice bar. A single message shows on one line with an ellipsis, and several messages can rotate vertically. An action label and a close button are optional.

There is no horizontal marquee, because uni-app x does not support `@keyframes` on the App platform.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 语义主题 -->
  <ms-notice-bar theme="default" content="默认主题公告" />
  <ms-notice-bar theme="primary" content="主色主题公告" />
  <ms-notice-bar theme="success" content="成功状态公告" />
  <!-- 省略与纵向轮播 -->
  <ms-notice-bar
    theme="primary"
    content="这是一条很长的公告文案，超出宽度时会自动省略显示而不会撑破布局"
  />
  <ms-notice-bar direction="vertical" theme="warning" :list="verticalList" :interval="2400" />
  <!-- 操作、图标与关闭 -->
  <ms-notice-bar
    theme="primary"
    content="右侧可配操作文字与跳转箭头"
    operation="详情"
    suffix-icon="arrow-right-s-line"
    @operation="onOperation"
    @click="onNoticeClick"
  />
  <ms-notice-bar theme="danger" content="自定义左侧图标" icon="volume-up-line" />
  <ms-notice-bar theme="success" content="隐藏左侧图标的简洁通知" :show-icon="false" />
</template>

<script setup lang="ts">
const verticalList = ['系统将于今晚 23:00 进行例行维护', '新版本已支持深色主题自动切换', '点击通知栏可查看完整公告详情']

function onOperation() : void {
  console.log('onOperation')
}

function onNoticeClick() : void {
  console.log('onNoticeClick')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| theme | `'default' \| 'primary' \| 'success' \| 'warning' \| 'danger'` | `'primary'` | Theme color |
| direction | `'horizontal' \| 'vertical'` | `'horizontal'` | Display: horizontal (one line) / vertical (rotating) |
| content | `string` | `''` | Notice text |
| list | `string[]` | `[]` | Several notices for vertical rotation; `content` is used when empty |
| closable | `boolean` | `false` | Whether closable |
| icon | `string` | `'megaphone-line'` | Name of the icon on the left |
| showIcon | `boolean` | `true` | Whether to show the left icon; also hidden when icon is empty |
| operation | `string` | `''` | Action label on the right |
| suffixIcon | `string` | `''` | Name of the icon on the right, such as an arrow; hidden when `closable` is `true` |
| interval | `number` | `3000` | Interval of the vertical rotation (ms) |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | — | Fires when the bar is tapped, including taps on the action label and the icon on the right |
| close | — | Fires when the close button is tapped; the bar then hides |
| operation | — | Fires when the action label is tapped |
