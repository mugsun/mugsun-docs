---
title: Button 按钮
demo: pages/demo/basic/button
---

# Button 按钮

用于触发业务操作、表单提交、声明式跳转与验证码倒计时，默认自带无抖动加载态与防连点节流。

## 主题与样式变体

主操作用实心 `primary`，次操作推荐 `soft` 或 `outline`，高危确认用 `danger`：

```vue
<template>
  <ms-button>主要</ms-button>
  <ms-button theme="success">成功</ms-button>
  <ms-button theme="warning">警告</ms-button>
  <ms-button theme="danger">危险</ms-button>
  <ms-button theme="default">默认</ms-button>
  <ms-button theme="light">浅色</ms-button>

  <ms-button variant="solid">填充</ms-button>
  <ms-button variant="soft">轻填充</ms-button>
  <ms-button variant="outline">描边</ms-button>
  <ms-button variant="dashed">虚框</ms-button>
  <ms-button variant="text">文字</ms-button>
</template>
```

## 尺寸、形状与图标位置

提供 `xs` 到 `lg` 四档尺寸与四种外形，图标可通过 `icon-position` 置于文字左侧或右侧：

```vue
<template>
  <ms-button size="xs">极小</ms-button>
  <ms-button size="sm">小号</ms-button>
  <ms-button size="md">中号</ms-button>
  <ms-button size="lg">大号</ms-button>

  <ms-button shape="round">胶囊</ms-button>
  <ms-button shape="rectangle">圆角</ms-button>
  <ms-button shape="square">方形</ms-button>
  <ms-button shape="circle" icon="add-circle-line" icon-only />
  <ms-button icon="arrow-right-line" icon-position="right">下一步</ms-button>
</template>
```

## 加载、防连点节流与倒计时

不传 `loading-text` 时居中转圈并锁定原按钮宽度，彻底消除加载跳宽；发码与提交直接用内置 `countdown` 与 `throttle`：

```vue
<template>
  <ms-button :loading="loading" :throttle="600" @click="onSubmit">提交订单</ms-button>
  <ms-button
    ref="codeBtn"
    variant="outline"
    size="sm"
    :countdown="60"
    countdown-text="{s}s 后重发"
    @click="onSendCode"
  >
    获取验证码
  </ms-button>
  <ms-button block url="/pages/detail/index" navigate-mode="navigateTo">进入详情</ms-button>
  <ms-button ghost theme="default">幽灵按钮</ms-button>
</template>

<script setup lang="ts">
const loading = ref(false)
const codeBtn = ref<MsButtonComponentPublicInstance | null>(null)

function onSubmit(): void {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 1000)
}

function onSendCode(): void {
  uni.showToast({ title: '验证码已发送', icon: 'none' })
}
</script>
```

::: details 跨端提示与避坑
- 加载中不传 `loading-text` 可锁定按钮常宽；鸿蒙端自动测宽，切回常态不丢文字。
- `open-type` 仅在微信小程序生效，会自动叠加透明原生 `<button>` 唤起微信接口。
- 倒计时期间按钮自动禁点；若发码接口报错，调 `codeBtn.value?.resetCountdown()` 复位。
- 纯图标按钮（`icon-only`）建议补齐 `aria-label`；`ghost` 适合压在深色或图片底上。
- `haptic` 在 App 与微信小程序触发轻震动，Web 端无硬件接口时自动静默跳过。
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| theme | `'default' \| 'primary' \| 'brand' \| 'danger' \| 'error' \| 'success' \| 'warning' \| 'light'` | `'primary'` | 主题色（`brand`/`error` 自动归一） |
| variant | `'solid' \| 'soft' \| 'outline' \| 'dashed' \| 'text'` | `'solid'` | 样式变体 |
| size | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸（`md` 默认 `40px` 高、`14px/500` 字重；未传时继承 `ms-config-provider`） |
| shape | `'round' \| 'rectangle' \| 'square' \| 'circle'` | `'rectangle'` | 外形：圆角矩形（`8px` 圆角，默认）、胶囊、方形、圆形 |
| block | `boolean` | `false` | 是否通栏宽度 |
| ghost | `boolean` | `false` | 幽灵按钮（透明底描边，适合深色或图片底） |
| disabled | `boolean` | `false` | 是否禁用 |
| loading | `boolean` | `false` | 是否加载中 |
| loadingText | `string` | `''` | 加载文案；空串时居中转圈并锁定原宽防抖 |
| icon | `string` | `''` | 图标名（来自内置 388 个 Remix 图标） |
| iconPosition | `'left' \| 'right'` | `'left'` | 图标位置 |
| iconOnly | `boolean` | `false` | 纯图标正方形触控区 |
| url | `string` | `''` | 点击后自动跳转的页面路径 |
| navigateMode | `'navigateTo' \| 'redirectTo' \| 'switchTab' \| 'reLaunch' \| 'navigateBack'` | `'navigateTo'` | 配合 `url` 的路由跳转方式 |
| throttle | `number` | `0` | 防连点节流间隔（ms），`0` 为关闭 |
| countdown | `number` | `0` | 点击后自动进入倒计时的秒数，`0` 为关闭 |
| countdownText | `string` | `'{s}s 后重发'` | 倒计时文案模板，`{s}` 替换为剩余秒数 |
| formType | `'' \| 'submit' \| 'reset'` | `''` | 原生 `<form>` 提交或重置按钮类型 |
| openType | `string` | `''` | 微信开放接口：`share` / `contact` / `getPhoneNumber` / `getRealtimePhoneNumber` / `chooseAvatar` / `openSetting` / `feedback` / `launchApp` / `agreePrivacyAuthorization` |
| haptic | `boolean` | `true` | 点击短震动反馈（App 与小程序生效） |
| ariaLabel | `string` | `''` | 无障碍读屏标签（纯图标按钮建议必填） |
| customClass | `string` | `''` | 追加外部样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | `e: UniPointerEvent` | 点击按钮触发，禁用、加载或倒计时期间不触发 |
| countdown-end | — | 倒计时归零结束时触发 |
| getphonenumber | `e: any` | 微信小程序 `open-type="getPhoneNumber"` 回调 |
| getrealtimephonenumber | `e: any` | 微信小程序实时手机号验证回调 |
| chooseavatar | `e: any` | 微信小程序 `open-type="chooseAvatar"` 回调 |
| contact | `e: any` | 微信小程序客服会话回调 |
| opensetting | `e: any` | 微信小程序授权设置页回调 |
| launchapp | `e: any` | 微信小程序打开 App 回调 |
| agreeprivacyauthorization | `e: any` | 微信小程序同意隐私协议回调 |
| error | `e: any` | 微信小程序开放接口发生错误时回调 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `startCountdown(seconds?: number)` | 手动启动倒计时（不传参数时使用 `countdown` 属性值） |
| `resetCountdown()` | 立即停止倒计时并恢复可点击状态 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 按钮文字内容 |
