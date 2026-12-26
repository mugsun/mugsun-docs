---
title: Footer Bar 吸底栏
demo: pages/demo/nav/footer-bar
---

# Footer Bar 吸底栏

带底部安全区适配与磨砂背景选项的通用吸底操作容器。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <ms-footer-bar
    :fixed="false"
    :border="false"
    :safe-area-inset-bottom="false"
    primary-text="保存设置"
    @primary-click="onAction('inline-save')"
  />
</template>

<script setup lang="ts">
function onAction(tag: string) : void {
  console.log('onAction')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| visible | `boolean` | - | 是否显示底栏（用于条件显隐，避免固定定位在鸿蒙动态 v-if 重挂丢失布局） |
| fixed | `boolean` | - | 是否固定在页面底部 |
| placeholder | `boolean` | - | 固定定位时是否在文档流中自动占位，防止遮挡页面底部内容 |
| border | `boolean` | - | 是否显示顶部分割线 |
| bordered | `boolean \| null` | - | border 别名：是否显示顶部分割线 |
| safeAreaInsetBottom | `boolean` | - | 是否适配底部安全区 |
| primaryText | `string` | - | 快捷主按钮文案（不传默认插槽时生效） |
| primaryTheme | `'primary' \| 'danger' \| 'success' \| 'warning'` | - | 快捷主按钮主题 |
| primaryLoading | `boolean` | - | 快捷主按钮加载态 |
| primaryDisabled | `boolean` | - | 快捷主按钮禁用态 |
| secondaryText | `string` | - | 快捷次按钮文案 |
| secondaryLoading | `boolean` | - | 快捷次按钮加载态 |
| secondaryDisabled | `boolean` | - | 快捷次按钮禁用态 |
| keyboardAvoid | `boolean` | - | 软键盘弹起时自动抬起（fixed=true 时生效） |
| zIndex | `number` | - | 层级 z-index |
| ariaLabel | `string` | - | 无障碍区域名称 |
| customClass | `string` | - | 外部自定义样式类 |

## 事件

| 事件 | 说明 |
| --- | --- |
| primary-click | 触发 `primary-click` 事件 |
| secondary-click | 触发 `secondary-click` 事件 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 默认内容 |
| left | 具名插槽 `#left` |

## 方法

| 方法 | 说明 |
| --- | --- |
| getHeight() | 实例方法 `getHeight` |
| measure() | 实例方法 `measure` |
