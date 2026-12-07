---
title: Cell 单元格
demo: pages/demo/basic/cell
---

# Cell 单元格

`ms-cell` 是列表单元格，配合 `ms-cell-group` 组成圆角卡片或通栏列表，自动去掉末行分隔线。

传 `icon-theme` 可直接渲染设置页风格的彩色图标块；设 `url` 点击跳转；`clickable` 可为无箭头行开启按压态。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 设置页彩色图标块（零自定义样式） -->
  <ms-cell-group theme="card" title="系统设置">
    <ms-cell icon="wifi" icon-theme="primary" title="无线网络" note="Mugsun-5G" arrow />
    <ms-cell icon="shield-line" icon-theme="success" title="隐私与安全" note="高" arrow />
    <ms-cell icon="time-line" icon-theme="warning" title="屏幕使用时间" arrow />
    <ms-cell icon="notification-line" icon-theme="danger" title="通知提醒" arrow />
  </ms-cell-group>

  <!-- 右侧插槽与交互 -->
  <ms-cell-group theme="card">
    <ms-cell title="直接跳转" note="按钮页" arrow url="/pages/demo/basic/button" />
    <ms-cell title="清除缓存" note="12.4 MB" clickable @click="onClear" />
    <ms-cell title="接收推送通知">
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
const notifyOn = ref(true)

function onClear(): void {
  uni.showToast({ title: '缓存已清除', icon: 'none' })
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| title | `string` | `''` | 主标题 |
| description | `string` | `''` | 下方描述 |
| note | `string` | `''` | 右侧备注 |
| icon | `string` | `''` | 图标名（icons.ts） |
| iconTheme | `'' \| 'primary' \| 'success' \| 'warning' \| 'danger'` | `''` | 行首彩色底图标块主题；空串为默认裸图标 |
| image | `string` | `''` | 左侧图片（优先于 icon） |
| arrow | `boolean` | `false` | 是否显示箭头 |
| clickable | `boolean` | `false` | 是否开启按压反馈（带 `arrow` 或 `url` 时自动开启） |
| bordered | `boolean` | `true` | 是否显示底部分隔线 |
| required | `boolean` | `false` | 是否显示必填星号 |
| url | `string` | `''` | 点击跳转地址 |
| disabled | `boolean` | `false` | 是否禁用 |
| align | `'top' \| 'middle' \| 'bottom'` | `'middle'` | 行内各块垂直对齐 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | — | 点击单元格时触发，禁用时不触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| icon | 自定义行首内容（如头像），传入后不再渲染 `image` 与 `icon` |
| note | 自定义右侧内容，默认显示 `note` |
