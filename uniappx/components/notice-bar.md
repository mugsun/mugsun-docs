---
title: Notice Bar 通知栏
demo: pages/demo/feedback/notice-bar
---

# Notice Bar 通知栏

`ms-notice-bar` 是轻量通知栏（默认 `38px` 无边框），支持单行省略、横向跑马灯、多行折行与纵向轮播。

可按需组合操作文字、右侧图标与关闭按钮，适配公告播报与告警提醒场景。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| theme | `'default' \| 'primary' \| 'success' \| 'warning' \| 'danger'` | `'primary'` | 主题色 |
| direction | `'horizontal' \| 'vertical'` | `'horizontal'` | 显示方式：horizontal 单行显示 / vertical 纵向轮播 |
| content | `string` | `''` | 通知文字 |
| list | `string[]` | `[]` | 多条通知，用于纵向轮播；为空时使用 `content` |
| wrapable | `boolean` | `false` | 是否开启多行折行展示（仅横向生效，与 `scrollable` 互斥时优先 `wrapable`） |
| scrollable | `boolean` | `false` | 是否开启横向跑马灯平滑循环滚动 |
| speed | `number` | `50` | 横向跑马灯滚动速率（px/s） |
| closable | `boolean` | `false` | 是否可关闭 |
| icon | `string` | `'megaphone-line'` | 左侧图标名 |
| showIcon | `boolean` | `true` | 是否显示左侧图标；icon 为空时也隐藏 |
| operation | `string` | `''` | 右侧操作文字 |
| suffixIcon | `string` | `''` | 右侧图标名，例如箭头；`closable` 为 `true` 时不显示 |
| interval | `number` | `3000` | 纵向轮播的间隔（ms） |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | — | 点击通知栏时触发，点击操作文字和右侧图标时也会触发 |
| close | — | 点击关闭按钮时触发，随后通知栏隐藏 |
| operation | — | 点击操作文字时触发 |
