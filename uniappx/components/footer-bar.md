---
title: Footer Bar 吸底栏
demo: pages/demo/nav/footer-bar
---

# Footer Bar 吸底栏

带底部安全区适配、自动占位与键盘避让的吸底操作容器。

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
function onAction(tag: string): void {
  console.log('onAction', tag)
}
</script>
```
<!-- demo-snippets:end -->

## 使用要点

- 条件显隐优先使用 `visible` 属性而非 `v-if`，防止固定底栏重挂后位置偏移。
- 传入默认插槽会接管整行内容；若仅需在主按钮左侧加信息，使用 `#left` 插槽即可。
- 宽屏（平板或折叠屏）下内容区会自动限宽并水平居中，外层背景仍铺满底部。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| visible | `boolean` | `true` | 是否显示底栏（通过 `v-show` 切换，避免鸿蒙端固定定位重挂丢失布局） |
| fixed | `boolean` | `true` | 是否固定在页面底部 |
| placeholder | `boolean` | `true` | `fixed` 为 `true` 时是否在文档流中自动生成等高占位 |
| border | `boolean` | `true` | 是否显示顶部分割线 |
| bordered | `boolean \| null` | `null` | `border` 别名；传入布尔值时优先于 `border` |
| safeAreaInsetBottom | `boolean` | `true` | 是否自动适配底部安全区 |
| primaryText | `string` | `''` | 快捷主按钮文案（未传默认插槽时生效） |
| primaryTheme | `'primary' \| 'danger' \| 'success' \| 'warning'` | `'primary'` | 快捷主按钮主题色 |
| primaryLoading | `boolean` | `false` | 快捷主按钮加载态 |
| primaryDisabled | `boolean` | `false` | 快捷主按钮禁用态 |
| secondaryText | `string` | `''` | 快捷次按钮文案（未传默认插槽时生效） |
| secondaryLoading | `boolean` | `false` | 快捷次按钮加载态 |
| secondaryDisabled | `boolean` | `false` | 快捷次按钮禁用态 |
| keyboardAvoid | `boolean` | `false` | 软键盘弹起时是否自动抬升底栏（`fixed` 为 `true` 时生效） |
| zIndex | `number` | `400` | 固定定位层级 `z-index` |
| ariaLabel | `string` | `''` | 无障碍 `toolbar` 区域名称（留空自动本地化） |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| primary-click | — | 点击快捷主按钮时触发 |
| secondary-click | — | 点击快捷次按钮时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 自定义整行底栏内容，传入后会替换内置 `#left` 与快捷主/次按钮 |
| left | 快捷按钮左侧辅助区域（如价格汇总或辅助图标，使用默认按钮布局时生效） |

## 方法

| 方法 | 说明 |
| --- | --- |
| `getHeight(): number` | 返回实测底栏总高度（px）；未测得时返回含安全区的估算高度 |
| `measure(): void` | 重新异步测量底栏真实高度并更新文档流占位高度 |
