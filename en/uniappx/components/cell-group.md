---
title: Cell Group
demo: pages/demo/basic/cell
---

# Cell Group

`ms-cell-group` groups [`ms-cell`](./cell) or [`ms-form-item`](./form-item) rows with optional header and footer text, in full-width or card styles.

The divider on the last row is removed automatically. When wrapping `ms-form-item` inside a form, side padding is added and inner input borders are hidden; both row types can be mixed.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础用法 -->
  <ms-cell-group theme="card">
    <ms-cell title="账户与安全" />
    <ms-cell title="消息通知" note="已开启" arrow @click="onTap('消息通知')" />
    <ms-cell title="版本信息" description="包含近期更新与安全补丁" note="v1.0.0" arrow @click="onTap('版本信息')" />
  </ms-cell-group>
  <!-- 图标与图片 -->
  <ms-cell-group theme="card">
    <ms-cell icon="wifi" icon-theme="primary" title="无线网络" note="Mugsun-5G" arrow @click="onTap('无线网络')" />
    <ms-cell icon="shield" icon-theme="success" title="隐私与安全" note="高" arrow @click="onTap('隐私与安全')" />
    <ms-cell icon="time" icon-theme="warning" title="使用时间" arrow @click="onTap('使用时间')" />
    <ms-cell icon="notifications" icon-theme="danger" title="通知提醒" arrow @click="onTap('通知提醒')" />
  </ms-cell-group>
  <ms-cell-group theme="card">
    <ms-cell icon="settings" title="通用设置" arrow @click="onTap('通用设置')" />
    <ms-cell :image="coverImg" title="图文列表" description="左侧支持缩略图展示" note="详情" arrow @click="onTap('图文列表')" />
  </ms-cell-group>
  <!-- 状态与对齐 -->
  <ms-cell-group theme="card">
    <ms-cell title="页面跳转" note="按钮页" arrow url="/pages/demo/basic/button" />
    <ms-cell title="可点击行" note="无箭头" clickable @click="onTap('已点击')" />
    <ms-cell title="必填项" required note="请输入" arrow />
    <ms-cell title="禁用项" note="不可点" arrow disabled />
    <ms-cell align="top" title="顶部对齐" description="右侧内容与第一行标题平齐" note="top" arrow />
  </ms-cell-group>
  <!-- 插槽与通栏 -->
  <ms-cell-group theme="default" title="通栏分组" footer="分组底部说明文字">
    <ms-cell title="自定义行首" description="通过 #icon 放入头像" arrow>
      <template #icon>
        <ms-avatar :src="avatarImg" size="md" shape="circle" />
      </template>
    </ms-cell>
    <ms-cell title="接收通知">
      <template #note>
        <ms-switch v-model="notifyOn" />
      </template>
    </ms-cell>
    <ms-cell title="未读消息" arrow>
      <template #note>
        <ms-badge :count="12" />
      </template>
    </ms-cell>
  </ms-cell-group>
</template>

<script setup lang="ts">
const avatarImg = '/static/brand/avatar-240.png'

const coverImg = '/static/demo-cover.png'

const notifyOn = ref(true)

function onTap(label: string) : void {
  console.log('onTap')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| theme | `'default' \| 'card'` | `'default'` | Style: `default` is full-width, `card` is a card |
| title | `string` | `''` | Group title shown above the group |
| footer | `string` | `''` | Footer description shown below the group; wraps across lines |

## Slots

| Slot | Description |
| --- | --- |
| default | Place `ms-cell` or `ms-form-item` items here |
