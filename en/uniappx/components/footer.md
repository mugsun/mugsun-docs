---
title: Footer
demo: pages/demo/nav/footer
---

# Footer

`ms-footer` is a page footer for copyright, links and branding. The default slot accepts custom content.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 版权与链接 -->
  <ms-footer text="Copyright © 2026 Mugsun. All Rights Reserved" />
  <ms-footer
    text="Copyright © 2026 Mugsun"
    :links="multiLinks"
    @link="onLink"
  />
  <!-- 品牌与自定义插槽 -->
  <ms-footer
    logo-title="Mugsun"
    logo-icon="/static/logo.png"
    logo-with-info
    text="Copyright © 2026 Mugsun"
    :links="multiLinks"
    @link="onLink"
  />
  <ms-footer :safe-area="safeOn">
    <text>自定义插槽 · 服务支持 09:00–18:00</text>
  </ms-footer>
</template>

<script setup lang="ts">
const multiLinks = [
  { name: '用户协议' } as Record<string, any>,
  { name: '隐私政策' } as Record<string, any>,
  { name: '帮助中心' } as Record<string, any>,
] as Record<string, any>[]

const safeOn = ref(true)

function onLink(index: number) : void {
  console.log('onLink')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| text | `string` | `''` | Copyright text |
| links | `Record<string, any>[]` | `[]` | Links; each item has a `name` |
| logoTitle | `string` | `''` | Title next to the logo |
| logoIcon | `string` | `''` | Logo icon name |
| logoWithInfo | `boolean` | `false` | In logo mode, whether to still show links and copyright |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| link | `index: number` | Fires when a link is tapped; `index` is the link's index. The component does not navigate, so handle it yourself |

## Slots

| Slot | Description |
| --- | --- |
| default | Custom footer content that replaces the default branding, links and copyright |
