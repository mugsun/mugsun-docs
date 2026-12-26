---
title: Action Bar
demo: pages/demo/nav/action-bar
---

# Action Bar

Sticky bottom action bar combining icon shortcuts with primary and secondary CTA buttons.

## Basic usage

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

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| icons | `any[]` | - | 左侧图标入口列表 |
| buttons | `any[]` | - | 右侧操作按钮列表 |
| fixed | `boolean` | - | 是否固定在页面底部 |
| placeholder | `boolean` | - | fixed=true 时是否在文档流内生成等高占位 |
| safeAreaInsetBottom | `boolean` | - | 是否预留底部安全区 |
| bordered | `boolean` | - | 是否显示顶部分割线 |
| blur | `boolean` | - | 是否启用毛玻璃半透明背景 |
| pill | `boolean` | - | 右侧按钮是否采用胶囊圆角 |
| zIndex | `number` | - | 固定定位层级 |
| haptic | `boolean` | - | 点击交互是否触发轻触觉 |
| customClass | `string` | - | 自定义根节点类名 |

## Events

| Event | Description |
| --- | --- |
| button-click | Emitted on `button-click` |
| icon-click | Emitted on `icon-click` |

## Slots

| Slot | Description |
| --- | --- |
| left | Named slot `#left` |
| right | Named slot `#right` |
