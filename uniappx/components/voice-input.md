---
title: Voice Input 语音输入
demo: pages/demo/media/voice-input
---

# Voice Input 语音输入

长按说话与上滑取消的原生录音交互组件，带声波与时长提示。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认对话语音条 -->
  <ms-voice-input @start="onStart" @finish="onFinish" @cancel="onCancel" @too-short="onTooShort" />
  <!-- 实时音量电平联动 -->
  <ms-voice-input
    hold-text="长按录入语音指令"
    release-text="松开立即识别，上滑取消"
    :level="activeLevel"
    :min-duration="1"
    :max-duration="30"
    @start="onStart"
    @finish="onFinish"
    @cancel="onCancel"
    @too-short="onTooShort"
  />
  <!-- 禁用态 -->
  <ms-voice-input :disabled="true" hold-text="麦克风权限未开启" />
</template>

<script setup lang="ts">
const levelIdx = ref(0)

const levelValues: (number | null)[] = [null, 0.25, 0.62, 0.96]

const activeLevel = computed((): number | null => levelValues[levelIdx.value])

function onStart(): void {
  console.log('onStart')
}

function onFinish(payload: { duration: number; durationMs: number }): void {
  console.log('onFinish', payload.duration)
}

function onCancel(payload: { duration: number; durationMs: number }): void {
  console.log('onCancel', payload.duration)
}

function onTooShort(payload: { durationMs: number }): void {
  console.log('onTooShort', payload.durationMs)
}
</script>
```
<!-- demo-snippets:end -->

## 使用要点

- 悬浮声波条用 `position: fixed` 自动贴合按钮上方，避免被聊天底栏或卡片裁切。
- 开启 `nativeRecord` 后 App 与小程序走 `RecorderManager`，Web 端自动接入 `MediaRecorder`。
- Web 端兼容鼠标长按上拖与键盘按住 `Space`/`Enter` 录音，按 `Escape` 或失焦自动取消。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| holdText | `string` | `'按住说话'` | 默认常态按钮文案（随语言自动本地化） |
| releaseText | `string` | `'松开发送，上滑取消'` | 录音进行中提示文案（随语言自动本地化） |
| cancelText | `string` | `'松开取消发送'` | 上滑进入取消区时的提示文案（随语言自动本地化） |
| tooShortText | `string` | `'说话时间太短'` | 录音短于 `minDuration` 时短暂显示的提示文案（随语言自动本地化） |
| cancelThreshold | `number` | `56` | 上滑进入取消区的手势距离阈值（px） |
| minDuration | `number` | `0.6` | 最短有效录音秒数，低于此值拦截并派发 `too-short` 防误发 |
| maxDuration | `number` | `60` | 最长录音秒数，到达上限自动完成发送（`0` 表示不限） |
| level | `number \| null` | `null` | 外部实时音量电平（`0`–`1`），非 `null` 时优先驱动波形柱高度 |
| nativeRecord | `boolean` | `false` | 是否启用内置跨端真实录音器（App / 微信用 `uni.getRecorderManager`，Web 用 `MediaRecorder`） |
| sampleRate | `number` | `16000` | 内置原生录音采样率（Hz） |
| format | `'aac' \| 'mp3' \| 'pcm'` | `'aac'` | 内置录音音频格式（默认 `aac`，跨端兼容最佳） |
| customRecord | `((action: 'start' \| 'stop' \| 'cancel') => void) \| null` | `null` | 自定义录音接管回调，传入后优先交给业务方管理录音生命周期 |
| disabled | `boolean` | `false` | 是否禁用（录音进行中置为 `true` 会自动取消当前录音） |
| haptic | `boolean` | `true` | 开始、切入取消区、过短拦截与完成时是否触发触觉反馈 |
| customClass | `string` | `''` | 语音按钮根节点外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| start | — | 按下开始录音时触发 |
| tick | `seconds: number` | 录音过程中每秒触发一次，参数为已录整秒数 |
| finish | `payload: VoiceFinishPayload` | 有效录音完成时触发，含 `{ duration, durationMs, tempFilePath?, fileSize?, format? }` |
| cancel | `payload: { duration: number; durationMs: number }` | 上滑松手、系统中断或调用 `cancel()` 取消录音时触发 |
| too-short | `payload: { durationMs: number }` | 松手时录音时长低于 `minDuration` 时触发 |
| error | `payload: { errMsg: string }` | 开启 `nativeRecord` 且无麦克风权限、环境不支持或录音报错时触发 |

## 方法

| 方法 | 说明 |
| --- | --- |
| `stop(): void` | 主动结束当前录音并按正常松手流程派发 `finish` 或 `too-short` |
| `cancel(): void` | 主动中止并取消当前录音，派发 `cancel` 事件 |
