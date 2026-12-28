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

const backInterceptDesc = computed((): string => {
  return blockBack.value ? '拦截已开启：点左上角返回会被阻止' : '拦截已关闭：点左上角返回将正常放行'
})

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

## 使用要点

- 弹窗、抽屉与 `<ms-feedback-host />` 建议放入 `#overlay` 槽，避免切态销毁或裁切。
- 使用 `beforeBack` 时，在页面 `onBackPress` 中调用 `handleBackPress(e)` 接入拦截。
- `autoTheme` 默认为 `true`，开箱自动同步暗色、品牌预设与字号缩放；需关闭时传 `:auto-theme="false"`。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | `string` | `''` | 页面标题（非空且未显式关闭 `showNavbar` 时自动渲染内置导航栏） |
| showNavbar | `boolean \| null` | `null` | 是否渲染内置顶部导航栏（`null` 时有 `title` 自动开启，无 `title` 关闭） |
| leftArrow | `boolean` | `true` | 导航栏左侧是否显示返回箭头 |
| showBack | `boolean \| null` | `null` | `leftArrow` 别名；传入布尔值时优先于 `leftArrow` |
| autoBack | `boolean` | `true` | 点击导航栏返回时是否自动按栈深返回或跳首页 |
| beforeBack | `(() => boolean \| Promise<boolean>) \| null` | `null` | 返回前同步或异步拦截钩子；返回 `false` 阻止返回，适合未保存二次确认 |
| homeUrl | `string` | `''` | 栈深为 `1` 时回首页的目标路径（留空回落至全局配置 `homeUrl`） |
| navbarTheme | `'light' \| 'brand'` | `'light'` | 内置导航栏主题风格 |
| navbarBorder | `boolean` | `true` | 导航栏是否显示底部分割线 |
| navbarSafeAreaTop | `boolean` | `true` | 导航栏是否预留顶部状态栏安全区 |
| navbarTransparent | `boolean` | `false` | 导航栏透明模式（开启时悬浮于内容之上） |
| navbarFixed | `boolean \| null` | `null` | 导航栏是否固定定位（`null` 时跟随 `navbarTransparent`） |
| surface | `'page' \| 'card'` | `'page'` | 页面背景层：`page`（灰底）或 `card`（卡片白底） |
| autoTheme | `boolean` | `true` | 自动在根节点挂载 `msThemeClass()`（暗色、品牌预设、适老化大字），免去外包 `<view>` |
| scrollable | `boolean` | `true` | 内容区是否内置纵向 `<scroll-view>` 滚动 |
| scrollTop | `number` | `0` | 纵向滚动位置 px（`scrollable` 为 `true` 时生效） |
| scrollIntoView | `string` | `''` | 滚动至指定子元素 `id`（`scrollable` 为 `true` 时生效） |
| scrollWithAnimation | `boolean` | `false` | 设置 `scrollTop` 或 `scrollIntoView` 时是否开启动画 |
| showScrollbar | `boolean` | `false` | 是否显示滚动条 |
| bounces | `boolean \| null` | `null` | 是否开启越界回弹（`null` 时仅在 `refresherEnabled` 为 `true` 时开启） |
| refresherEnabled | `boolean` | `false` | 是否开启下拉刷新（`scrollable` 为 `true` 时生效） |
| refresherTriggered | `boolean` | `false` | 下拉刷新受控触发态 |
| refresherColor | `string` | `''` | Android 端原生下拉刷新圆环颜色（留空随当前品牌主色） |
| status | `'ready' \| 'loading' \| 'empty' \| 'error'` | `'ready'` | 页面四态：正常内容、骨架加载、空态或错误重试态 |
| emptyTitle | `string` | `'暂无内容'` | 空状态主文案（未自定义时自动本地化） |
| emptyDescription | `string` | `''` | 空状态说明文案 |
| errorTitle | `string` | `'加载失败'` | 错误状态主文案（未自定义时自动本地化） |
| errorDescription | `string` | `'请检查网络后重试'` | 错误状态说明文案（未自定义时自动本地化） |
| retryText | `string` | `'重新加载'` | 错误重试按钮文案（未自定义时自动本地化） |
| safeAreaInsetBottom | `boolean` | `true` | 底部是否预留安全区（有 `#footer` 时作用于底栏，否则位于内容区底部） |
| keyboardAvoid | `boolean` | `false` | 软键盘弹起时 `#footer` 容器是否自动垫高避让 |
| feedbackHost | `boolean` | `false` | 兼容保留字段；按需页内宿主请在 `#overlay` 中显式挂载 `<ms-feedback-host />` |
| networkWatch | `boolean` | `false` | 是否监听网络断连并在顶部自动展示断网提示条 |
| offline | `boolean` | `false` | 手动控制断网提示条显隐（优先展示，便于调试或自定义兜底） |
| offlineText | `string` | `'当前网络不可用，请检查网络连接'` | 断网提示条文案（未自定义时自动本地化） |
| haptic | `boolean` | `true` | 点击错误重试按钮时是否触发轻触觉反馈 |
| responsive | `boolean` | `false` | 宽屏（平板或折叠屏）下是否自动限宽并居中内容区 |
| customClass | `string` | `''` | 外部追加根节点样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| go-back | — | 点击内置导航栏返回按钮或 `handleBackPress` 异步放行返回时触发 |
| go-home | — | 点击内置导航栏首页按钮或栈深为 `1` 自动回首页时触发 |
| retry | — | `status="error"` 下点击默认重试按钮时触发 |
| scroll | `(event: UniScrollEvent)` | 内置 `<scroll-view>` 滚动时触发 |
| scrolltolower | `(event: UniScrollToLowerEvent)` | 内置 `<scroll-view>` 滚动触底时触发 |
| refresherrefresh | `(event: any)` | 开启下拉刷新并触发下拉动作时触发 |
| network-change | `(payload: { isConnected: boolean; networkType: string })` | 开启 `networkWatch` 后网络状态变更时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 页面主体内容（仅在 `status="ready"` 时渲染） |
| backdrop | 位于页面最底层的自定义背景装饰层 |
| navbar | 替换内置 `<ms-navbar>` 的自定义导航栏 |
| navbar-right | 内置导航栏右侧操作区域 |
| header | 固定在导航栏下方、滚动区上方的粘性头部区域 |
| loading | `status="loading"` 时的自定义加载占位，默认展示骨架屏 |
| empty | `status="empty"` 时的自定义空态内容 |
| error | `status="error"` 时的自定义错误态内容 |
| footer | 固定在页面底部的操作区，自动适配安全区与键盘避让 |
| overlay | 页面级独立弹层槽，位于 `<scroll-view>` 与四态分支之外，切态不销毁弹层 |

## 方法

| 方法 | 说明 |
| --- | --- |
| `scrollToTop(): void` | 将内置 `<scroll-view>` 滚动回顶部 |
| `refreshNetwork(): void` | 主动查询当前网络状态并刷新离线提示条 |
| `activateFeedbackHost(): void` | 置顶激活本页 `#overlay` 内挂载的 `<ms-feedback-host />`（多 TabBar 页在 `onPageShow` 调用） |
| `handleBackPress(options?: { from?: string } \| null): boolean` | 供页面 `onBackPress` 接入 `beforeBack` 钩子；返回 `true` 拦截返回，返回 `false` 放行 |
