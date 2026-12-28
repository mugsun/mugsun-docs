---
title: Toast 轻提示
demo: pages/demo/feedback/toast
---

# Toast 轻提示

非阻断轻量反馈浮层，支持暗色与浅色卡片外观、加载常驻、安全区避让和零模板命令式调用。

适合简短操作结果与接口加载态；需要用户二次确认时用 [Modal 对话框](./modal)，需要带撤销按钮的横幅时用 [Snackbar 消息条](./snackbar)。

## 基础用法、主题与浅色外观

支持 `v-model` 与 `v-model:visible`；`loading` 态默认常驻，传 `appearance="light"` 切浅色卡片：

```vue
<template>
  <ms-button @click="ok = true">成功提示</ms-button>
  <ms-button variant="outline" @click="loading = true">加载态</ms-button>

  <ms-toast v-model="ok" theme="success" appearance="light" message="保存成功" />
  <ms-toast v-model:visible="loading" theme="loading" direction="vertical" message="正在提交…" show-overlay />
</template>

<script setup lang="ts">
const ok = ref(false)
const loading = ref(false)
</script>
```

## 位置、自定义图标与重复触发

通过 `placement` 指定顶/中/底位置，连续触发相同文案时递增 `trigger-key` 即可重新计时：

```vue
<template>
  <ms-button @click="notifyBookmark">收藏</ms-button>
  <ms-toast
    v-model="visible"
    :trigger-key="seq"
    icon="star"
    direction="vertical"
    placement="top"
    message="已加入收藏"
  />
</template>

<script setup lang="ts">
const visible = ref(false)
const seq = ref(0)

function notifyBookmark(): void {
  seq.value += 1
  visible.value = true
}
</script>
```

## 命令式调用（`showMsToast` / `showMsLoading`）

无需在每个页面手写模板标签，直接导入命令式函数即可跨端提示，支持自动回落至宿主或原生提示：

```vue
<script setup lang="ts">
import { showMsToast, showMsLoading, hideMsLoading } from '@/uni_modules/ms-ui'

async function submitOrder(): Promise<void> {
  showMsLoading('提交中…')
  try {
    await new Promise((resolve) => setTimeout(resolve, 600))
    showMsToast({ message: '提交成功', type: 'success' })
  } finally {
    hideMsLoading()
  }
}
</script>
```

::: details 跨端提示与避坑
- `duration` 默认 `-1`：`loading` 自动保持常驻不自动关闭，其余主题默认 `2000ms` 后收起。
- 未开启 `show-overlay` 时根层启用 `pointer-events: none` 放行点击，防止提示期间卡死整页交互。
- App/Web 需注册 `ms-feedback-dialog`（`disableScroll: true`），否则回退原生提示，见[接入清单与排障](/uniappx/troubleshooting)。
- 页面中同时写 `<ms-toast>` 与命令式调用时，请导入 `showMsToast` 别名，避免 `<script setup>` 遮蔽组件。
- 微信小程序命令式降级原生提示时，若带图标且超过 7 个汉字会自动切 `icon: 'none'` 防止文字截断。
- 顶部与底部展示自动叠加系统安全区；鸿蒙端切换短文案自动重建内容盒，消除残余高度。
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| visible / modelValue | `boolean` | `false` | 显隐状态，支持 `v-model` 与 `v-model:visible` |
| triggerKey | `number` | `0` | 递增计数可在相同文案下重置自动关闭倒计时 |
| message | `string` | `''` | 提示文案（留空时渲染默认插槽） |
| theme | `'default' \| 'success' \| 'warning' \| 'error' \| 'danger' \| 'loading'` | `'default'` | 语义主题（`danger` 等同 `error`） |
| appearance | `'dark' \| 'light'` | `'dark'` | 外观风格：经典暗色浮层或浅色卡片配彩色图标 |
| icon | `string` | `''` | 自定义图标名（优先级高于主题默认图标） |
| direction | `'horizontal' \| 'vertical'` | `'horizontal'` | 图标与文案排列方向 |
| placement | `'top' \| 'middle' \| 'bottom'` | `'middle'` | 垂直展示位置（亦兼容别名 `position`） |
| duration | `number` | `-1` | 自动关闭延时（ms）；`0` 常驻，`-1` 自动（`loading` 常驻，其余 `2000ms`） |
| showOverlay | `boolean` | `false` | 是否显示遮罩拦截背景点击穿透 |
| haptic | `boolean` | `true` | 成功、警告、错误态自动触发语义触觉反馈 |
| zIndex | `number` | `0` | 层级（`0` 由弹层栈自动分配并高于普通弹层） |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:visible / update:modelValue | `(visible: boolean)` | 显隐状态变化时同步 |
| close | — | 自动到期或手动关闭时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | `message` 为空时渲染自定义内容 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `restartTimer()` | 重新启动自动关闭倒计时（亦兼容别名 `resetTimer()`） |
| `close()` | 立即关闭提示并清除倒计时 |
