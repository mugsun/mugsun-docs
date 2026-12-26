---
title: Page 页面容器
demo: pages/demo/nav/page
---

# Page 页面容器

统一导航栏、明暗主题根类、多态页与持久化浮层插槽的页面骨架。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认页面容器 -->
  <ms-page>
    <view>
      <text>默认容器骨架</text>
      <text>开箱即用，自动适配亮暗主题与底部安全区</text>
    </view>
  </ms-page>
  <!-- 集成导航栏与返回拦截 -->
  <ms-page
    show-navbar
    title="表单草稿"
    :left-arrow="true"
    :auto-back="false"
    :before-back="onDemoBeforeBack"
    :navbar-safe-area-top="false"
    :safe-area-inset-bottom="false"
    @go-back="onDemoNavbarBack"
  >
    <view>
      <text>返回拦截确认</text>
      <text>{{ backInterceptDesc }}</text>
    </view>
  </ms-page>
</template>

<script setup lang="ts">
const actionHint = ref('点击上方按钮体验独立弹层槽、返回拦截与命令式反馈')

const blockBack = ref(true)

const lastClick = ref('none')

function onDemoBeforeBack(): boolean {
  if (blockBack.value) {
    lastClick.value = 'back:blocked'
    actionHint.value = '已拦截返回（草稿尚未保存）'
    return false
  }
  lastClick.value = 'back:allowed'
  actionHint.value = '已放行返回'
  return true
}

function onDemoNavbarBack(): void {
  lastClick.value = 'back:emitted'
  actionHint.value = '已触发导航栏返回'
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| title | `string` | - | 页面标题（传入非空标题且未显式关闭 showNavbar 时自动渲染导航栏） |
| showNavbar | `boolean \| null` | - | 是否渲染内置顶部导航栏（不传时：有 title 自动开启，无 title 关闭） |
| leftArrow | `boolean` | - | 导航栏左侧是否显示返回箭头 |
| showBack | `boolean \| null` | - | leftArrow 别名：显式传 false 可隐藏左侧返回/首页钮 |
| autoBack | `boolean` | - | 导航栏是否自动判断栈深返回或回首页 |
| beforeBack | `(() => boolean \| Promise<boolean>) \| null` | - | 返回前拦截钩子（支持同步 boolean 或 Promise&lt;boolean&gt;，返回 false 阻止返回，适合表单未保存二次确认） |
| homeUrl | `string` | - | 首页路径（autoBack 时栈深为 1 跳转用） |
| navbarTheme | `'light' \| 'brand'` | - | 导航栏主题 |
| navbarBorder | `boolean` | - | 导航栏是否显示底部分割线 |
| navbarSafeAreaTop | `boolean` | - | 导航栏是否预留顶部安全区 |
| navbarTransparent | `boolean` | - | 导航栏透明模式（透明时悬浮于内容之上） |
| navbarFixed | `boolean \| null` | - | 导航栏是否固定定位（不传时随 navbarTransparent） |
| surface | `'page' \| 'card'` | - | 页面背景层：page（灰底）/ card（卡片白底） |
| autoTheme | `boolean` | - | 自动在页面根节点挂载 msThemeClass()（暗色、品牌预设、适老化大字），免去外包 &lt;view&gt;；默认 false 保持旧页 100% 兼容 |
| scrollable | `boolean` | - | 内容区是否内置纵向滚动 |
| scrollTop | `number` | - | 纵向滚动位置（scrollable=true 时生效） |
| scrollIntoView | `string` | - | 滚动到指定子元素 id（scrollable=true 时生效） |
| scrollWithAnimation | `boolean` | - | 设置 scrollTop / scrollIntoView 时是否开启动画 |
| showScrollbar | `boolean` | - | 是否显示滚动条 |
| bounces | `boolean \| null` | - | 是否开启越界回弹（不传时仅在 refresherEnabled=true 时开启，杜绝普通页面网页感上下拉空） |
| refresherEnabled | `boolean` | - | 是否开启下拉刷新（scrollable=true 时生效） |
| refresherTriggered | `boolean` | - | 下拉刷新触发态（受控） |
| refresherColor | `string` | - | Android 蒸汽原生下拉刷新圆环颜色（不传默认随当前品牌主色） |
| status | `'ready' \| 'loading' \| 'empty' \| 'error'` | - | 页面四态：ready / loading / empty / error |
| emptyTitle | `string` | - | 空状态主文案 |
| emptyDescription | `string` | - | 空状态说明文案 |
| errorTitle | `string` | - | 错误状态主文案 |
| errorDescription | `string` | - | 错误状态说明文案 |
| retryText | `string` | - | 错误重试按钮文案 |
| safeAreaInsetBottom | `boolean` | - | 底部是否预留安全区 |
| keyboardAvoid | `boolean` | - | 软键盘弹起时底部自动避让 |
| feedbackHost | `boolean` | - | 兼容保留字段（v2 起已将内置弹窗宿主拆分为按需挂载的 &lt;ms-feedback-host /&gt;， App/Web 默认走 openDialogPage，小程序默认走原生兜底或按需在 #overlay 中挂载 &lt;ms-feedback-host /&gt;） |
| networkWatch | `boolean` | - | 是否开启网络断连监听并在顶部自动展示断网提示条 |
| offline | `boolean` | - | 手动控制断网提示条显隐（或覆盖实时检测，便于调试与自定义兜底） |
| offlineText | `string` | - | 断网提示条文案 |
| haptic | `boolean` | - | 错误重试按钮点击时是否触发轻触觉 |
| responsive | `boolean` | - | 宽屏（折叠屏/平板 >=600px）时是否自动限宽居中内容区 |
| customClass | `string` | - | 宿主追加样式类 |

## 事件

| 事件 | 说明 |
| --- | --- |
| go-back | 触发 `go-back` 事件 |
| go-home | 触发 `go-home` 事件 |
| network-change | 触发 `network-change` 事件 |
| refresherrefresh | 触发 `refresherrefresh` 事件 |
| retry | 触发 `retry` 事件 |
| scroll | 触发 `scroll` 事件 |
| scrolltolower | 触发 `scrolltolower` 事件 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| backdrop | 具名插槽 `#backdrop` |
| default | 默认内容 |
| empty | 具名插槽 `#empty` |
| error | 具名插槽 `#error` |
| footer | 具名插槽 `#footer` |
| header | 具名插槽 `#header` |
| loading | 具名插槽 `#loading` |
| navbar | 具名插槽 `#navbar` |
| navbar-right | 具名插槽 `#navbar-right` |
| overlay | 具名插槽 `#overlay` |

## 方法

| 方法 | 说明 |
| --- | --- |
| activateFeedbackHost() | 实例方法 `activateFeedbackHost` |
| handleBackPress() | 实例方法 `handleBackPress` |
| refreshNetwork() | 实例方法 `refreshNetwork` |
| scrollToTop() | 实例方法 `scrollToTop` |
