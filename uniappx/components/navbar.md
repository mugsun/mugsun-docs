---
title: Navbar 顶栏
demo: pages/demo/nav/navbar
---

# Navbar 顶栏

自定义顶部导航栏，自动处理状态栏与微信小程序右上角胶囊避让，内置智能返回栈、返回前拦截钩子和滚动渐显。

适合自定义导航页面；若仅需页面底部一级切换栏请使用 [Tabbar 底栏](./tabbar)。

## 自动返回、拦截钩子与插槽

开启 `auto-back` 后自动按页面栈深度切换返回或首页按钮并内置跳页；传 `before-back` 可拦截未保存表单：

```vue
<template>
  <ms-navbar
    title="编辑资料"
    auto-back
    home-url="/pages/index/index"
    :before-back="confirmLeave"
    @ready="onNavbarReady"
  >
    <template #right>
      <ms-icon name="more-line" size="md" tone="secondary" @click="onMore" />
    </template>
  </ms-navbar>
</template>

<script setup lang="ts">
const dirty = ref(true)

async function confirmLeave(): Promise<boolean> {
  if (!dirty.value) return true
  uni.showToast({ title: '请先保存修改', icon: 'none' })
  return false
}

function onNavbarReady(height: number): void {
  console.log('navbar height:', height)
}

function onMore(): void {
  uni.showToast({ title: '更多操作', icon: 'none' })
}
</script>
```

## 滚动渐显与毛玻璃顶栏

传入实时 `scroll-top` 即可在 `0` 到 `fade-threshold` 间连续渐显底色，配合 `blur` 呈现半透明毛玻璃效果：

```vue
<template>
  <ms-navbar
    title="个人主页"
    left-arrow
    theme="brand"
    blur
    :scroll-top="scrollTop"
    :fade-threshold="80"
    :placeholder="false"
    @go-back="uni.navigateBack()"
  />
  <scroll-view direction="vertical" @scroll="onScroll">
    <!-- 顶部封面与页面正文 -->
  </scroll-view>
</template>

<script setup lang="ts">
const scrollTop = ref(0)

function onScroll(event: UniScrollEvent): void {
  scrollTop.value = event.detail.scrollTop
}
</script>
```

## 主题、对齐与标题截断

支持品牌色主题、`title-align="left"` 左对齐、`left-text` 文案与脚本截断：

```vue
<template>
  <ms-navbar title="品牌色顶栏" left-arrow theme="brand" :fixed="false" />
  <ms-navbar title="超长导航栏标题自动截断" :title-max-length="6" left-arrow :fixed="false" />
  <ms-navbar title="左对齐标题" title-align="left" left-arrow left-text="返回" :border="false" :fixed="false" />
</template>
```

::: details 跨端提示与避坑
- 微信小程序端自动读取右上角胶囊坐标居中内容行，居中标题时同步镜像左侧宽保证标题正中。
- `placeholder` 默认为 `true`，通过 `@ready` 或 `ref.getHeight()` 可直接读取含安全区的准确高度。
- `blur` 在 Web、微信小程序与鸿蒙端启用毛玻璃滤镜，低性能档位会自动降级为半透明底色。
- 鸿蒙端固定顶栏在挂载后触发一次定位重排，避免 `position: fixed` 首帧偏移。
- 超长标题用 `title-max-length` 在脚本内统一截断，可规避各端省略号裁切宽度的细微差异。
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | `string` | `''` | 标题文字 |
| titleAlign | `'center' \| 'left'` | `'center'` | 标题对齐方式 |
| titleMaxLength | `number` | `0` | 最大字符数，超出以 `…` 截断（`0` 不截断） |
| leftArrow | `boolean` | `false` | 是否显示左侧返回箭头 |
| autoBack | `boolean` | `false` | 按页面栈深度自动切返回或首页按钮并内置跳页 |
| beforeBack | `(() => boolean \| Promise<boolean>) \| null` | `null` | 返回前同步或异步拦截钩子，返回 `false` 阻止返回 |
| homeUrl | `string` | `''` | 首页跳转路径（留空回退全局 `homeUrl` 配置） |
| leftText | `string` | `''` | 返回箭头右侧附加文字 |
| homeIcon | `boolean` | `false` | 是否在返回旁显示首页图标 |
| theme | `'light' \| 'brand'` | `'light'` | 顶栏配色主题 |
| border | `boolean` | `true` | 浅色主题是否显示底部分割线（兼容别名 `bordered`） |
| transparent | `boolean` | `false` | 隐藏底色与底边线，切换时平滑淡入淡出（`scrollTop < 0` 生效） |
| scrollTop | `number` | `-1` | 传入 `>= 0` 时底色按 `0` 到 `fadeThreshold` 连续渐显 |
| fadeThreshold | `number` | `80` | 滚动渐显完全不透明的像素阈值 |
| blur | `boolean` | `false` | 是否启用半透明毛玻璃背景 |
| fixed | `boolean` | `true` | 是否固定在页面顶部 |
| placeholder | `boolean` | `true` | `fixed` 时是否在文档流中留出等高占位 |
| safeAreaInsetTop | `boolean` | `true` | 是否预留顶部安全区（微信小程序自动对齐胶囊） |
| zIndex | `number` | `500` | 固定定位层级 `z-index` |
| haptic | `boolean` | `true` | 点击返回与首页按钮轻触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| go-back | — | 点击返回按钮并通过 `beforeBack` 后触发 |
| go-home | — | 点击首页按钮时触发 |
| ready | `(height: number)` | 挂载完成后触发，返回顶栏总高度（px） |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| left | 左侧附加区域（位于返回与首页按钮后） |
| title | 自定义标题区域 |
| right | 右侧操作区域 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `getHeight(): number` | 获取顶栏含安全区与底边线的总高度（px） |
