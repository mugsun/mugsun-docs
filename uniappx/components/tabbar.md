---
title: Tabbar 底栏
demo: pages/demo/nav/tabbar
---

# Tabbar 底栏

页面底部主导航栏，支持名称标识、选中图标、徽标与中凸按钮，默认带底部安全区与等高占位。

适合应用一级页面切换；页面内部二级频道分组请改用 [Tabs 选项卡](./tabs)。

## 基础用法与徽标

支持 `v-model` 绑定下标或 `name`，每项可配选中图标、角标徽标与禁用态：

```vue
<template>
  <ms-tabbar v-model="active" :items="items" @double-click="onDoubleTap" />
</template>

<script setup lang="ts">
const active = ref('home')

const items: Record<string, any>[] = [
  { label: '首页', name: 'home', icon: 'home-3-line', activeIcon: 'home-3-fill' },
  { label: '消息', name: 'inbox', icon: 'megaphone-line', count: 16 },
  { label: '发现', name: 'explore', icon: 'search-line', dot: true },
  { label: '我的', name: 'me', icon: 'user-3-line', activeIcon: 'user-3-fill', badge: 'New' },
]

function onDoubleTap(name: string | number): void {
  if (name == 'home') uni.pageScrollTo({ scrollTop: 0, duration: 200 })
}
</script>
```

## 中凸按钮、毛玻璃与路由拦截

开启 `mid-button` 插入中凸主按钮，配合 `before-change` 拦截与 `route` 自动跳页：

```vue
<template>
  <ms-tabbar
    v-model="active"
    :items="routeItems"
    mid-button
    mid-icon="add-line"
    mid-label="发布"
    blur
    route
    :before-change="guardTab"
    @mid-click="onPublish"
  />
</template>

<script setup lang="ts">
const active = ref('home')
const loggedIn = ref(true)

const routeItems: Record<string, any>[] = [
  { label: '首页', name: 'home', icon: 'home-3-line', pagePath: '/pages/index/index' },
  { label: '工单', name: 'task', icon: 'file-list-line', pagePath: '/pages/task/index' },
  { label: '消息', name: 'msg', icon: 'megaphone-line', pagePath: '/pages/msg/index' },
  { label: '我的', name: 'me', icon: 'user-3-line', pagePath: '/pages/me/index' },
]

async function guardTab(next: number | string): Promise<boolean> {
  if (next == 'me' && !loggedIn.value) {
    uni.navigateTo({ url: '/pages/login/index' })
    return false
  }
  return true
}

function onPublish(): void {
  uni.navigateTo({ url: '/pages/post/create' })
}
</script>
```

## 悬浮胶囊、弱选中与分隔线

设 `shape="round"` 切为悬浮胶囊底栏，`theme="tag"` 改用中性加粗选中态，`split` 显示竖向分隔线：

```vue
<template>
  <ms-tabbar v-model="a" :items="simpleItems" theme="tag" :fixed="false" />
  <ms-tabbar v-model="b" :items="simpleItems" split :fixed="false" />
  <ms-tabbar v-model="c" :items="iconOnly" shape="round" :fixed="false" />
</template>

<script setup lang="ts">
const a = ref(1)
const b = ref(0)
const c = ref(0)

const simpleItems: Record<string, any>[] = [
  { label: '首页', icon: 'home-3-line' },
  { label: '发现', icon: 'search-line' },
  { label: '我的', icon: 'user-3-fill' },
]

const iconOnly: Record<string, any>[] = [
  { icon: 'home-3-line' },
  { icon: 'search-line' },
  { icon: 'megaphone-line' },
  { icon: 'user-3-fill' },
]
</script>
```

::: details 跨端提示与避坑
- `placeholder` 默认开启，随安全区算总高并经 `@height-change` 或 `getHeight()` 返回。
- `blur` 毛玻璃仅在 Web 与微信小程序启用 `backdrop-filter`，并受全局性能档位控制自动降级。
- 同一标签 `320ms` 内双击会触发 `double-click`，适合做首页一键回顶或下拉刷新。
- 开启 `route` 且项配了 `pagePath` 时，优先走 `uni.switchTab`，失败后自动降级 `uni.navigateTo`。
- Web 端内置左右方向键与 `Home` / `End` 键盘焦点切换，自动跳过 `disabled` 导航项。
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue / value | `number \| string \| null` | `null` | 当前选中下标或项 `name`，未传时非受控运行 |
| items | `Record<string, any>[]` | `[]` | 项配置 `{ label, name?, icon?, activeIcon?, count?, badge?, dot?, disabled?, pagePath? }` |
| theme | `'normal' \| 'tag'` | `'normal'` | 选中风格：`normal` 主色 / `tag` 中性加粗 |
| shape | `'normal' \| 'round'` | `'normal'` | 形态：`normal` 通栏 / `round` 悬浮胶囊 |
| bordered | `boolean` | `true` | 通栏形态下是否显示顶部边框 |
| split | `boolean` | `false` | 导航项之间是否显示竖向分隔线 |
| fixed | `boolean` | `true` | 是否固定在页面底部 |
| placeholder | `boolean` | `true` | `fixed` 时是否在文档流留出等高占位 |
| safeAreaInsetBottom | `boolean` | `true` | 是否预留底部安全区 |
| zIndex | `number` | `400` | 固定定位层级 `z-index` |
| route | `boolean` | `false` | 点击带 `pagePath` 的项时是否自动路由跳转 |
| beforeChange | `((next: number \| string, item: TabbarItem) => boolean \| Promise<boolean>) \| null` | `null` | 切换前同步或异步拦截钩子，返回 `false` 阻止切换 |
| blur | `boolean` | `false` | 是否启用半透明毛玻璃背景 |
| midButton | `boolean` | `false` | 是否在中间插入凸起主操作按钮 |
| midIcon | `string` | `'add-line'` | 中间凸起按钮图标名 |
| midLabel | `string` | `''` | 中间凸起按钮下方短文案 |
| haptic | `boolean` | `true` | 切换与主按钮点击触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue / update:value | `(val: number \| string)` | 选中项变化时同步 |
| change | `(val: number \| string)` | 切换通过后触发，参数为项 `name` 或下标 |
| click | `(val: number \| string)` | 点击任意未禁用项时触发 |
| double-click | `(val: number \| string)` | `320ms` 内双击同一项时触发 |
| mid-click | — | 点击中间凸起主操作按钮时触发 |
| height-change | `(height: number)` | 含安全区总高度初始化或变化时触发 |

## 插槽

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| item | `{ item, index, active }` | 自定义单个导航项渲染 |
| mid-button | — | 自定义中间凸起按钮区域 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `getHeight(): number` | 获取底栏含底部安全区的实时总高度（px） |
