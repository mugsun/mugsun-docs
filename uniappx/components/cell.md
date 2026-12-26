---
title: Cell 单元格
demo: pages/demo/basic/cell
---

# Cell 单元格

用于列表展示、设置项与页面入口，配合 `ms-cell-group` 自动裁掉末行分隔线。

## 基础用法

```vue
<template>
  <ms-cell-group theme="card">
    <ms-cell title="账户与安全" />
    <ms-cell title="消息通知" note="已开启" arrow />
    <ms-cell title="版本信息" description="包含近期更新与安全补丁" note="v1.0.0" arrow />
  </ms-cell-group>
</template>
```

## 图标与图片

```vue
<template>
  <ms-cell-group theme="card">
    <ms-cell icon="wifi" icon-theme="primary" title="无线网络" note="Mugsun-5G" arrow />
    <ms-cell icon="shield" icon-theme="success" title="隐私与安全" note="高" arrow />
    <ms-cell icon="time" icon-theme="warning" title="使用时间" arrow />
    <ms-cell icon="notifications" icon-theme="danger" title="通知提醒" arrow />
  </ms-cell-group>
</template>
```

## 状态与对齐

```vue
<template>
  <ms-cell-group theme="card">
    <ms-cell title="页面跳转" note="按钮页" arrow url="/pages/demo/basic/button" />
    <ms-cell title="可点击行" note="无箭头" clickable @click="onTap" />
    <ms-cell title="必填项" required note="请输入" arrow />
    <ms-cell title="禁用项" note="不可点" arrow disabled />
    <ms-cell align="top" title="顶部对齐" description="右侧内容与第一行标题平齐" note="top" arrow />
  </ms-cell-group>
</template>

<script setup lang="ts">
function onTap(): void {
  uni.showToast({ title: '已点击', icon: 'none' })
}
</script>
```

## 插槽与通栏

```vue
<template>
  <ms-cell-group theme="default" title="通栏分组" footer="分组底部说明文字">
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
const notifyOn = ref(true)
</script>
```

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| title | `string` | `''` | 主标题 |
| description | `string` | `''` | 下方描述 |
| note | `string` | `''` | 右侧备注 |
| icon | `string` | `''` | 图标名（`icons.ts`） |
| iconTheme | `'' \| 'primary' \| 'success' \| 'warning' \| 'danger'` | `''` | 行首彩色图标块主题；空串为裸图标 |
| image | `string` | `''` | 左侧图片（优先于 `icon`） |
| arrow | `boolean` | `false` | 是否显示箭头 |
| clickable | `boolean` | `false` | 是否开启按压反馈（带 `arrow` 或 `url` 自动开启） |
| bordered | `boolean` | `true` | 是否显示底部分隔线 |
| required | `boolean` | `false` | 是否显示必填星号 |
| url | `string` | `''` | 点击跳转地址 |
| disabled | `boolean` | `false` | 是否禁用 |
| align | `'top' \| 'middle' \| 'bottom'` | `'middle'` | 行内垂直对齐 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | — | 点击单元格时触发，禁用时不触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| icon | 自定义行首内容，传入后不再渲染 `image` 与 `icon` |
| note | 自定义右侧内容，默认显示 `note` |
