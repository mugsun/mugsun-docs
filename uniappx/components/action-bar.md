---
title: Action Bar 底部操作栏
demo: pages/demo/nav/action-bar
---

# Action Bar 底部操作栏

电商与详情页吸底操作栏，组合图标快捷入口与主次操作按钮。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 商品详情底栏 -->
  <ms-action-bar
    :icons="shopIcons"
    :buttons="shopButtons"
    :bordered="false"
    :safe-area-inset-bottom="false"
    @icon-click="onShopIcon"
    @button-click="onShopBtn"
  />
  <!-- 服务预约与毛玻璃单主按钮 -->
  <ms-action-bar
    :icons="serviceIcons"
    :buttons="serviceButtons"
    blur
    :bordered="false"
    :pill="false"
    :safe-area-inset-bottom="false"
    @icon-click="onServiceIcon"
    @button-click="onServiceBtn"
  />
  <!-- 自定义价格与结算栏 -->
  <ms-action-bar :bordered="false" :safe-area-inset-bottom="false">
    <template #left>
      <text>¥ 199</text>
    </template>
    <template #right>
      <ms-button theme="primary" shape="round" block @click="onCheckoutBtn">确认结算</ms-button>
    </template>
  </ms-action-bar>
</template>

<script setup lang="ts">
const barLocale = ref<'zh-CN' | 'en-US'>('zh-CN')

const cartCount = ref(2)

const favorited = ref(false)

const submitting = ref(false)

const serviceButtons: MsActionBarButton[] = [
  { key: 'book', text: '立即预约到店体验', theme: 'primary', variant: 'solid' },
]

const serviceIcons: MsActionBarIcon[] = [
  { key: 'share', label: '分享', icon: 'share-social' },
  { key: 'consult', label: '咨询', icon: 'chatbubble-ellipses' },
]

const shopButtons = computed((): MsActionBarButton[] => {
  const isEn = barLocale.value == 'en-US'
  return [
    { key: 'add', text: isEn ? 'Add' : '加入清单', theme: 'primary', variant: 'soft' },
    { key: 'buy', text: isEn ? 'Buy Now' : '立即下单', theme: 'primary', variant: 'solid', loading: submitting.value },
  ]
})

const shopIcons = computed((): MsActionBarIcon[] => {
  const isEn = barLocale.value == 'en-US'
  return [
    { key: 'service', label: isEn ? 'Help' : '客服', icon: 'headset', dot: true },
    {
      key: 'fav',
      label: isEn ? (favorited.value ? 'Saved' : 'Save') : favorited.value ? '已收藏' : '收藏',
      icon: 'star',
      activeIcon: 'star-fill',
      active: favorited.value,
    },
    { key: 'cart', label: isEn ? 'Bag' : '清单', icon: 'cart', count: cartCount.value },
  ]
})

function onShopIcon(item: MsActionBarIcon) : void {
  console.log('onShopIcon')
}

function onShopBtn(btn: MsActionBarButton) : void {
  console.log('onShopBtn')
}

function onServiceIcon(item: MsActionBarIcon) : void {
  console.log('onServiceIcon')
}

function onServiceBtn() : void {
  console.log('onServiceBtn')
}

function onCheckoutBtn() : void {
  console.log('onCheckoutBtn')
}
</script>
```
<!-- demo-snippets:end -->

## 使用要点

- `fixed` 为 `true` 时默认生成等高占位并适配底部安全区，避免遮挡正文。
- 图标 ≥ 3 且按钮 ≥ 2 或视口宽度 ≤ 350px 时，自动切换紧凑布局。
- 需展示价格汇总或自定义按钮时，可用 `#left` 与 `#right` 整体替换。

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| icons | `MsActionBarIcon[]` | `[]` | 左侧图标入口列表，每项含 `key`、`label`、`icon`，可选 `activeIcon`、`badge`、`count`、`dot`、`active`、`disabled` |
| buttons | `MsActionBarButton[]` | `[]` | 右侧操作按钮列表，每项含 `key`、`text`，可选 `theme`、`variant`、`loading`、`disabled`、`openType` |
| fixed | `boolean` | `false` | 是否固定在页面底部 |
| placeholder | `boolean` | `true` | `fixed` 为 `true` 时是否在文档流内生成等高占位 |
| safeAreaInsetBottom | `boolean` | `true` | `fixed` 为 `true` 时是否预留底部安全区 |
| bordered | `boolean` | `true` | 是否显示顶部分割线 |
| blur | `boolean` | `false` | 是否启用毛玻璃半透明背景（受全局 `allowGlass` 控制） |
| pill | `boolean` | `true` | 右侧按钮是否采用胶囊圆角（`false` 时为圆角矩形） |
| zIndex | `number` | `500` | 固定定位层级 |
| haptic | `boolean` | `true` | 点击图标或按钮时是否触发轻触觉反馈 |
| customClass | `string` | `''` | 自定义根节点外部样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| icon-click | `(item: MsActionBarIcon, index: number)` | 点击左侧未禁用的图标入口时触发，返回对应图标项与下标 |
| button-click | `(button: MsActionBarButton, index: number)` | 点击右侧未禁用且非加载中的按钮时触发，返回对应按钮项与下标 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| left | 自定义左侧区域内容（传入后替换 `icons` 默认图标列表，常用于价格汇总） |
| right | 自定义右侧区域内容（传入后替换 `buttons` 默认操作按钮组） |
