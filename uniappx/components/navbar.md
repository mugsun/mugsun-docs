---
title: Navbar 顶栏
demo: pages/demo/nav/navbar
---

# Navbar 顶栏

自定义页面顶部导航栏，自动处理状态栏与微信小程序右上角胶囊避让，支持返回、首页、插槽与透明淡入。

点击返回或首页按钮仅派发事件，由页面在 `@go-back` / `@go-home` 中决定路由行为。

## 基础与操作

配置 `left-arrow`、`home-icon` 与 `#right` 组合顶栏；启用 `fixed` 时建议开启 `placeholder`。

```vue
<template>
  <ms-navbar
    title="详情页"
    left-arrow
    home-icon
    placeholder
    @go-back="uni.navigateBack()"
    @go-home="uni.reLaunch({ url: '/pages/index/index' })"
  >
    <template #right>
      <ms-icon name="more-line" size="md" tone="secondary" @click="onMore" />
    </template>
  </ms-navbar>
</template>

<script setup lang="ts">
function onMore(): void {
  uni.showToast({ title: '更多操作', icon: 'none' })
}
</script>
```

## 对齐、截断与主题

支持 `title-align="left"`、`left-text`、`title-max-length` 与 `theme="brand"`。

```vue
<template>
  <ms-navbar title="品牌色顶栏" left-arrow theme="brand" :fixed="false" />
  <ms-navbar title="超长导航栏标题自动截断" :title-max-length="6" left-arrow :fixed="false" />
  <ms-navbar title="左对齐标题" title-align="left" left-arrow left-text="返回" :fixed="false" />
</template>
```

## 透明顶栏与滚动淡入

开启 `transparent` 隐藏底色与底边线，随页面滚动切回 `false` 时底色层自动平滑淡入。

```vue
<template>
  <ms-navbar title="个人主页" left-arrow theme="brand" :transparent="!scrolled" :fixed="false" />
  <scroll-view direction="vertical" @scroll="onScroll">
    <!-- 页面内容 -->
  </scroll-view>
</template>

<script setup lang="ts">
const scrolled = ref(false)

function onScroll(event: UniScrollEvent): void {
  const next = event.detail.scrollTop > 16
  if (next != scrolled.value) {
    scrolled.value = next
  }
}
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | `string` | `''` | 标题文字 |
| titleAlign | `'center' \| 'left'` | `'center'` | 标题对齐方式 |
| titleMaxLength | `number` | `0` | 最大字数，超出用 `…` 截断；`0` 不截断 |
| leftArrow | `boolean` | `false` | 是否显示左侧返回箭头 |
| leftText | `string` | `''` | 返回箭头右侧附加文字 |
| homeIcon | `boolean` | `false` | 是否在返回旁显示首页按钮 |
| theme | `'light' \| 'brand'` | `'light'` | 顶栏配色主题 |
| transparent | `boolean` | `false` | 是否透明（隐藏底色与底边线，切换时平滑淡入淡出） |
| fixed | `boolean` | `true` | 是否固定在顶部 |
| placeholder | `boolean` | `false` | `fixed` 时是否在文档流占位 |
| safeAreaInsetTop | `boolean` | `true` | 是否预留顶部安全区（含微信胶囊对齐） |
| zIndex | `number` | `500` | 层级 `z-index` |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| go-back | — | 点击返回按钮时触发 |
| go-home | — | 点击首页按钮时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| left | 左侧附加区域（位于返回与首页按钮后） |
| title | 自定义标题区域 |
| right | 右侧操作区域 |
