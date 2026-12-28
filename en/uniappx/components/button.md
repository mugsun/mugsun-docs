---
title: Button
demo: pages/demo/basic/button
---

# Button

Triggers actions, native form submit/reset, declarative navigation, and SMS countdowns out of the box—complete with width-locked loading and tap throttling.

## Themes and variants

Use solid `primary` for the main call to action, `soft` or `outline` for secondary controls, and `danger` for destructive steps:

```vue
<template>
  <ms-button>Primary</ms-button>
  <ms-button theme="success">Success</ms-button>
  <ms-button theme="warning">Warning</ms-button>
  <ms-button theme="danger">Danger</ms-button>
  <ms-button theme="default">Default</ms-button>
  <ms-button theme="light">Light</ms-button>

  <ms-button variant="solid">Solid</ms-button>
  <ms-button variant="soft">Soft</ms-button>
  <ms-button variant="outline">Outline</ms-button>
  <ms-button variant="dashed">Dashed</ms-button>
  <ms-button variant="text">Text</ms-button>
</template>
```

## Size, shape, and icon placement

Pick from four sizes (`xs`–`lg`) and four corner shapes, placing Remix icons on either side via `icon-position`:

```vue
<template>
  <ms-button size="xs">XS</ms-button>
  <ms-button size="sm">SM</ms-button>
  <ms-button size="md">MD</ms-button>
  <ms-button size="lg">LG</ms-button>

  <ms-button shape="round">Pill</ms-button>
  <ms-button shape="rectangle">Rounded</ms-button>
  <ms-button shape="square">Square</ms-button>
  <ms-button shape="circle" icon="add-circle-line" icon-only />
  <ms-button icon="arrow-right-line" icon-position="right">Next</ms-button>
</template>
```

## Loading, throttling, and countdown

Leave `loading-text` empty to center the spinner while locking the button's resting width—zero layout shift on submit. Built-in `throttle` and `countdown` eliminate hand-rolled timers:

```vue
<template>
  <ms-button :loading="loading" :throttle="600" @click="onSubmit">Submit Order</ms-button>
  <ms-button
    ref="codeBtn"
    variant="outline"
    size="sm"
    :countdown="60"
    countdown-text="Resend in {s}s"
    @click="onSendCode"
  >
    Send Code
  </ms-button>
  <ms-button block url="/pages/detail/index" navigate-mode="navigateTo">Open Detail</ms-button>
  <ms-button ghost theme="default">Ghost Button</ms-button>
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
  uni.showToast({ title: 'Code sent', icon: 'none' })
}
</script>
```

::: details Cross-platform tips and gotchas
- Leaving `loading-text` empty locks the resting width while spinning; on HarmonyOS ArkUI, resting width is measured automatically so slot labels never vanish after loading finishes.
- `open-type` is WeChat Mini Program only and overlays a transparent native `<button>` to trigger WeChat open APIs without losing custom styling.
- Buttons stay disabled while `countdown` runs; if the SMS request fails, call `codeBtn.value?.resetCountdown()` to unlock immediately.
- Always pass `aria-label` on `icon-only` buttons for screen readers, and use `ghost` over dark banners or photos.
- `haptic` fires light vibration on App and WeChat Mini Program and silently no-ops on Web.
:::

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| theme | `'default' \| 'primary' \| 'brand' \| 'danger' \| 'error' \| 'success' \| 'warning' \| 'light'` | `'primary'` | Semantic color (`brand`/`error` normalized automatically) |
| variant | `'solid' \| 'soft' \| 'outline' \| 'dashed' \| 'text'` | `'solid'` | Visual variant |
| size | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'md'` | Size (`md` is `40px` tall with `14px/500` text; inherits from `ms-config-provider` when omitted) |
| shape | `'round' \| 'rectangle' \| 'square' \| 'circle'` | `'rectangle'` | Corner shape: rounded rectangle (`8px` radius, default), pill, square, or circle |
| block | `boolean` | `false` | Full container width |
| ghost | `boolean` | `false` | Transparent surface with border for dark/image backdrops |
| disabled | `boolean` | `false` | Disables interaction |
| loading | `boolean` | `false` | Shows loading spinner and blocks taps |
| loadingText | `string` | `''` | Optional label next to spinner; empty locks width and centers spinner |
| icon | `string` | `''` | Icon name from the 388 built-in Remix icons |
| iconPosition | `'left' \| 'right'` | `'left'` | Icon placement relative to label |
| iconOnly | `boolean` | `false` | Square icon-only tap target |
| url | `string` | `''` | Target page URL navigated automatically on click |
| navigateMode | `'navigateTo' \| 'redirectTo' \| 'switchTab' \| 'reLaunch' \| 'navigateBack'` | `'navigateTo'` | Navigation API used with `url` |
| throttle | `number` | `0` | Tap throttle interval in ms (`0` disables) |
| countdown | `number` | `0` | Countdown duration in seconds started on tap (`0` disables) |
| countdownText | `string` | `'{s}s 后重发'` | Countdown template (auto-localized by locale); `{s}` is replaced with seconds left |
| formType | `'' \| 'submit' \| 'reset'` | `''` | Native `<form>` submit or reset action |
| openType | `string` | `''` | WeChat Mini Program open API (`share`, `contact`, `getPhoneNumber`, `getRealtimePhoneNumber`, `chooseAvatar`, `openSetting`, `feedback`, `launchApp`, `agreePrivacyAuthorization`) |
| haptic | `boolean` | `true` | Light haptic tap feedback (App and Mini Program) |
| ariaLabel | `string` | `''` | Accessibility label (recommended for `icon-only` buttons) |
| customClass | `string` | `''` | Extra CSS class appended to root |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | `e: UniPointerEvent` | Fires on tap unless disabled, loading, or counting down |
| countdown-end | — | Fires when countdown reaches zero |
| getphonenumber | `e: any` | WeChat Mini Program `open-type="getPhoneNumber"` callback |
| getrealtimephonenumber | `e: any` | WeChat Mini Program realtime phone verification callback |
| chooseavatar | `e: any` | WeChat Mini Program `open-type="chooseAvatar"` callback |
| contact | `e: any` | WeChat Mini Program customer service callback |
| opensetting | `e: any` | WeChat Mini Program authorization settings callback |
| launchapp | `e: any` | WeChat Mini Program launch native app callback |
| agreeprivacyauthorization | `e: any` | WeChat Mini Program privacy agreement callback |
| error | `e: any` | Fires when a WeChat open API fails |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `startCountdown(seconds?: number)` | Starts countdown manually (defaults to `countdown` prop) |
| `resetCountdown()` | Cancels countdown immediately and re-enables the button |

## Slots

| Slot | Description |
| --- | --- |
| default | Button text content |
