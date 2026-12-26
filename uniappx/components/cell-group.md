---
title: Cell Group 单元格组
demo: pages/demo/basic/cell
---

# Cell Group 单元格组

`ms-cell-group` 把多个 [`ms-cell`](./cell) 或 [`ms-form-item`](./form-item) 归为一组，支持组标题和组尾说明，并在通栏和卡片样式间切换。

最后一行的分隔线由分组自动去掉。放入 `ms-form-item` 时，会自动留左右边距并去掉内嵌输入框的外框，也可与 `ms-cell` 混放。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| theme | `'default' \| 'card'` | `'default'` | 样式：`default` 为通栏，`card` 为卡片 |
| title | `string` | `''` | 组标题，显示在分组上方 |
| footer | `string` | `''` | 组尾说明，显示在分组下方，可折行 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 放置 `ms-cell` 或 `ms-form-item` |
