---
title: Popup 弹出层
demo: pages/demo/feedback/popup
---

# Popup 弹出层

五方向浮层容器，内置底部拖拽下拉关闭、滚动限高与固定底栏、异步关闭拦截及返回键栈托管。

适合承载自定义筛选抽屉、SKU 面板与详情弹窗；标准确认弹窗用 [Modal 对话框](./modal)，底部菜单用 [Action Sheet 动作面板](./action-sheet)。

## 弹出位置与基础用法

支持 `v-model` 与 `v-model:visible`，通过 `placement` 从屏幕四边滑入或居中弹出：

```vue
<template>
  <ms-button @click="openBottom = true">底部弹层</ms-button>
  <ms-button variant="outline" @click="openDrawer = true">右侧抽屉</ms-button>

  <ms-popup v-model="openBottom" placement="bottom" title="筛选条件" close-btn>
    <text>底部弹层默认带拖拽指示条，支持下拉跟手关闭。</text>
  </ms-popup>

  <ms-popup v-model:visible="openDrawer" placement="right" title="全部筛选" close-btn>
    <text>侧边抽屉自动适配安全区与平板最大宽度。</text>
  </ms-popup>
</template>

<script setup lang="ts">
const openBottom = ref(false)
const openDrawer = ref(false)
</script>
```

## 滚动限高、固定底栏与状态保活

传 `max-height` 启用滚动并固定 `#footer`，设 `:destroy-on-close="false"` 保活状态：

```vue
<template>
  <ms-button @click="visible = true">打开长表单</ms-button>
  <ms-popup
    v-model="visible"
    title="收货地址"
    close-btn
    max-height="55vh"
    :destroy-on-close="false"
  >
    <view v-for="n in 12" :key="n">
      <text>地址配置项 #{{ n }}</text>
    </view>
    <template #footer>
      <ms-button block @click="visible = false">保存并返回</ms-button>
    </template>
  </ms-popup>
</template>

<script setup lang="ts">
const visible = ref(false)
</script>
```

## 异步关闭拦截与手势控制

用 `before-close` 拦截未保存退出；内嵌滚轮时传 `:body-swipe-to-close="false"` 避让手势：

```vue
<template>
  <ms-button @click="editing = true">带拦截关闭</ms-button>
  <ms-popup
    v-model="editing"
    title="编辑备注"
    close-btn
    :close-on-overlay-click="false"
    :body-swipe-to-close="false"
    :before-close="confirmLeave"
  >
    <text>关闭前将校验草稿状态，期间关闭按钮自动显示加载态。</text>
  </ms-popup>
</template>

<script setup lang="ts">
const editing = ref(false)

async function confirmLeave(): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, 400))
  return true
}
</script>
```

::: details 跨端提示与避坑
- 传入 `max-height` 后自动切入内部 `scroll-view`，Android 端会同步设置显式 `height` 确保裁切生效。
- 顶部与侧边弹层在原生导航栏页面会自动跳过状态栏留白，仅全屏自定义导航页补齐顶部安全区。
- Android 系统返回键与 Web `Escape` 均走全局栈托管，多层弹窗按后进先出顺序逐个收起。
- 鸿蒙端在首帧挂载后触发定位重排规避 `fixed` 空白；平板与折叠屏宽屏下自动收敛面板最大宽度。
- 内嵌 `<picker-view>` 或长列表时建议设 `:body-swipe-to-close="false"`，只保留拖拽条与顶栏下拉关闭。
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| visible / modelValue | `boolean` | `false` | 显隐状态，支持 `v-model` 与 `v-model:visible` |
| placement | `'top' \| 'bottom' \| 'left' \| 'right' \| 'center'` | `'bottom'` | 弹出位置（亦兼容别名 `position`） |
| title | `string` | `''` | 顶部标题 |
| showOverlay | `boolean` | `true` | 是否显示遮罩层 |
| closeOnOverlayClick | `boolean` | `true` | 点击遮罩是否关闭（亦兼容别名 `closeOnClickOverlay`） |
| closeBtn | `boolean` | `false` | 是否显示右上角关闭按钮 |
| round | `boolean` | `true` | 是否启用贴边圆角 |
| showHandle | `boolean \| null` | `null` | 底部弹层是否显示拖拽指示条（`null` 时 `bottom` 默认开启） |
| swipeToClose | `boolean \| null` | `null` | 是否允许下拉指示条与顶栏跟手关闭（默认跟随 `showHandle`） |
| bodySwipeToClose | `boolean` | `true` | 内容区滚至顶部时是否允许继续下拉关闭 |
| beforeClose | `(() => Promise<boolean> \| boolean) \| null` | `null` | 关闭前拦截钩子，返回 `false` 阻止关闭并回弹 |
| destroyOnClose | `boolean` | `true` | 关闭后是否销毁内部节点；`false` 可保留重型表单状态 |
| maxHeight | `number \| string` | `''` | 内容区最大高度（如 `360`、`'60vh'`），设置后开启内部滚动 |
| safeAreaInsetBottom | `boolean` | `true` | 底部与侧边弹层是否自动预留底部安全区 |
| safeAreaInsetTop | `boolean \| null` | `null` | 顶部与侧边弹层是否预留状态栏安全区（`null` 自动识别导航栏） |
| haptic | `boolean` | `true` | 下拉关闭与关闭按钮轻触觉反馈 |
| keyboardAvoid | `boolean` | `true` | 底部弹层是否自动避让软键盘 |
| closeOnBack | `boolean` | `true` | Android 返回键是否优先关闭本弹层 |
| closeOnEsc | `boolean \| null` | `null` | Web 按 `Escape` 是否关闭（`null` 跟随 `closeOnOverlayClick \|\| closeBtn`） |
| bodyPadding | `boolean` | `true` | 内容区是否保留 `16px` 内边距；封装通栏面板传 `false` |
| zIndex | `number` | `0` | 层级（`0` 由弹层栈自动分配） |
| customClass | `string` | `''` | 附加在内容面板上的自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:visible / update:modelValue | `(visible: boolean)` | 显隐变化时同步 |
| open | — | 入场动效完成后触发 |
| close | — | 发起关闭并通过 `beforeClose` 后触发 |
| closed | — | 退场动效完全结束并隐藏后触发 |
| overlay-click | — | 点击遮罩层时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 弹出层主体内容 |
| header | 自定义顶部标题栏区域 |
| footer | 底部操作区（设 `maxHeight` 时固定在滚动区下方） |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `open()` | 打开弹出层 |
| `close()` | 触发关闭流程（受 `beforeClose` 拦截） |
