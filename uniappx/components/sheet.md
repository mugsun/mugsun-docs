---
title: Sheet 容器
demo: pages/demo/basic/sheet
---

# Sheet 容器

语义化表面卡片容器，统一管理底色层级、圆角与留白、路由点击跳转以及局部加载遮罩。

适合首页统计卡、表单分组壳与列表项卡片；需要带头部标题栏和底栏的完整结构时改用 [Card 卡片](./card)。

## 基础用法

右侧手机演示默认卡片、`subtle` 描边紧凑卡与 `muted` 浅灰底面容器：

<!-- demo-snippets:start -->
```vue
<template>
  <ms-sheet>
    <ms-text>默认卡片容器</ms-text>
  </ms-sheet>
  <ms-sheet variant="subtle" bordered radius="md" padding="sm">
    <ms-text>浅底描边紧凑容器</ms-text>
  </ms-sheet>
  <ms-sheet variant="muted" radius="lg">
    <ms-text>浅灰底面容器</ms-text>
  </ms-sheet>
</template>
```
<!-- demo-snippets:end -->

## 路由跳转、按压态与局部加载

传入 `url` 自动激活按压缩放与跳转；异步刷新局部数据时直接切换 `loading` 即可覆盖加载层并拦截重复点击：

```vue
<template>
  <ms-sheet
    margin="page"
    shadow
    url="/pages/order/detail?id=42"
    link-type="navigateTo"
    @click="onTrackClick"
  >
    <ms-text weight="semibold">订单 #42 · 待发货</ms-text>
    <ms-text tone="secondary">点击查看物流与明细</ms-text>
  </ms-sheet>

  <ms-sheet
    margin="page"
    bordered
    :loading="refreshing"
    loading-text="同步中…"
    pressable
    @click="onRefresh"
  >
    <ms-text>点击刷新本卡数据</ms-text>
  </ms-sheet>
</template>

<script setup lang="ts">
const refreshing = ref(false)

function onTrackClick(): void {
  console.log('card tapped')
}

function onRefresh(): void {
  refreshing.value = true
  setTimeout(() => {
    refreshing.value = false
  }, 800)
}
</script>
```

::: details 跨端提示与避坑
- 设为 `link-type="navigateTo"` 但目标是 tabBar 页面导致失败时，组件会自动降级调用 `uni.switchTab`。
- 传入 `url` 时点击会先触发 `click` 再执行路由跳转；仅在 `loading` 或 `disabled` 状态下屏蔽点击。
- 仅在 `padding="none"` 且带圆角时开启 `overflow: hidden` 裁图，默认保持可见避免截断投影和弹出气泡。
- 低性能档位自动将 `shadow` 降级为描边；小程序端加载环用纯 CSS 旋转动画替代原生 `<loading>`。
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| variant | `'default' \| 'subtle' \| 'muted' \| 'primary'` | `'default'` | 表面底色变体 |
| radius | `'none' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'lg'` | 圆角档位 |
| padding | `'none' \| 'sm' \| 'md' \| 'lg'` | `'md'` | 内边距档位 |
| margin | `'none' \| 'page'` | `'none'` | 外边距：`none` 无 / `page` 自动带左右页边距 |
| bordered | `boolean` | `false` | 是否显示边框 |
| shadow | `boolean` | `false` | 是否显示投影（低性能档位降级为微边框） |
| loading | `boolean` | `false` | 是否覆盖加载遮罩并阻止点击 |
| loadingText | `string` | `'加载中…'` | 加载遮罩文案，传空串仅显示加载环（随语言自动切换） |
| url | `string` | `''` | 点击后跳转的页面路径 |
| linkType | `'navigateTo' \| 'redirectTo' \| 'switchTab' \| 'reLaunch'` | `'navigateTo'` | 路由跳转方式 |
| disabled | `boolean` | `false` | 是否禁用交互并降低透明度 |
| pressable | `boolean` | `false` | 是否启用按压反馈与按钮语义（传 `url` 时自动开启） |
| haptic | `boolean` | `true` | 可点击态按压时轻触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | — | 点击时触发（`loading` 或 `disabled` 时不触发） |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 容器主体内容 |
