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

## Usage notes

- When `fixed` is `true`, an equal-height flow placeholder and bottom safe-area inset are added automatically to prevent content overlap.
- Switches to a compact layout automatically when displaying 3+ icons alongside 2+ buttons or on viewports `<= 350px` wide.
- Use `#left` and `#right` slots to replace the default icon shortcuts or CTA buttons with custom content such as a checkout summary.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| icons | `MsActionBarIcon[]` | `[]` | Leading icon shortcut list; each item takes `key`, `label`, `icon`, plus optional `activeIcon`, `badge`, `count`, `dot`, `active`, and `disabled` |
| buttons | `MsActionBarButton[]` | `[]` | Trailing action button list; each item takes `key` and `text`, plus optional `theme`, `variant`, `loading`, `disabled`, and `openType` |
| fixed | `boolean` | `false` | Pins the action bar to the bottom of the viewport |
| placeholder | `boolean` | `true` | Renders an equal-height flow placeholder when `fixed` is `true` |
| safeAreaInsetBottom | `boolean` | `true` | Reserves bottom safe-area padding when `fixed` is `true` |
| bordered | `boolean` | `true` | Shows a top hairline divider |
| blur | `boolean` | `false` | Enables frosted-glass translucent backdrop (respects global `allowGlass`) |
| pill | `boolean` | `true` | Renders trailing CTA buttons with pill corners (`false` uses rounded rectangles) |
| zIndex | `number` | `500` | CSS `z-index` when `fixed` is `true` |
| haptic | `boolean` | `true` | Triggers light haptic feedback when tapping icons or buttons |
| customClass | `string` | `''` | Extra CSS class appended to the root element |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| icon-click | `(item: MsActionBarIcon, index: number)` | Fires when an enabled icon shortcut is tapped, passing the item and its index |
| button-click | `(button: MsActionBarButton, index: number)` | Fires when an enabled, non-loading action button is tapped, passing the button config and its index |

## Slots

| Slot | Description |
| --- | --- |
| left | Replaces the default `icons` area on the left (e.g. price totals or selection status) |
| right | Replaces the default `buttons` group on the right |
