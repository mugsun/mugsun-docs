---
title: Notice Bar
demo: pages/demo/feedback/notice-bar
---

# Notice Bar

`ms-notice-bar` is a compact (`38px`, borderless) notice bar supporting single-line ellipsis, horizontal marquee scrolling, multi-line wrapping, and vertical rotation.

Combine optional action copy, trailing icons, and a close button for announcements or status alerts.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 语义主题 -->
  <ms-notice-bar content="默认公告（主色）" />
  <ms-notice-bar theme="default" content="中性灰底公告" />
  <ms-notice-bar theme="success" content="成功状态公告" />
  <!-- 跑马灯、折行与纵向轮播 -->
  <ms-notice-bar
    theme="primary"
    scrollable
    content="横向跑马灯公告：版本升级完成后将自动启用全新主题引擎与触觉反馈体验，长文案平滑循环播报"
  />
  <ms-notice-bar
    theme="default"
    wrapable
    content="多行折行公告：当重要说明不宜截断时开启多行折行，图标与首行基线光学对齐，兼顾亮色与暗黑层次。"
  />
  <ms-notice-bar direction="vertical" theme="warning" :list="verticalList" :interval="2400" />
  <!-- 操作、图标与关闭 -->
  <ms-notice-bar
    theme="primary"
    content="点右侧「详情」查看说明，点整条跳转"
    operation="详情"
    suffix-icon="arrow-right-s-line"
    @operation="onOperation"
    @click="onNoticeClick"
  />
  <ms-notice-bar theme="danger" content="自定义左侧图标" icon="volume-up-line" />
  <ms-notice-bar theme="success" content="隐藏左侧图标的简洁通知" :show-icon="false" />
  <!-- 多操作组合 -->
  <ms-notice-bar
    theme="warning"
    scrollable
    content="系统检测到版本更新，建议在网络稳定环境下完成升级以获得完整体验"
    operation="查看说明"
    suffix-icon="arrow-right-s-line"
    @operation="onOperation"
    @click="onNoticeClick"
  />
  <ms-notice-bar
    theme="danger"
    scrollable
    content="紧急告警：网络切换期间数据将自动暂存至本地缓存队列"
    operation="处理"
    closable
    @operation="onOperation"
  />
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
| wrapable | `boolean` | `false` | Wraps long text onto multiple lines in horizontal mode (takes precedence over `scrollable`) |
| scrollable | `boolean` | `false` | Enables smooth horizontal marquee scrolling for overflowing copy |
| speed | `number` | `50` | Horizontal marquee speed in px/s |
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
