---
title: Voice Input
demo: pages/demo/media/voice-input
---

# Voice Input

Hold-to-talk voice recorder with slide-up cancel, live waveform, and duration counter.

## Basic usage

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

## Usage notes

- The floating waveform HUD renders with `position: fixed` above the trigger button so chat footers or `overflow: hidden` cards never clip it.
- Enabling `nativeRecord` wires `uni.getRecorderManager()` on App and Mini Program and `MediaRecorder` + `AudioContext` level analysis on Web.
- On Web, users can hold and drag up with a mouse or hold `Space`/`Enter` on a keyboard; pressing `Escape` or blurring the window cancels recording safely.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| holdText | `string` | `'按住说话'` | Idle trigger button label (auto-localized by locale) |
| releaseText | `string` | `'松开发送，上滑取消'` | Hint displayed while actively recording (auto-localized by locale) |
| cancelText | `string` | `'松开取消发送'` | Hint displayed after sliding past `cancelThreshold` (auto-localized by locale) |
| tooShortText | `string` | `'说话时间太短'` | Brief notice shown when a recording ends shorter than `minDuration` (auto-localized by locale) |
| cancelThreshold | `number` | `56` | Upward slide distance in px required to enter the cancel zone |
| minDuration | `number` | `0.6` | Minimum valid duration in seconds; shorter holds emit `too-short` instead of `finish` |
| maxDuration | `number` | `60` | Maximum duration in seconds before auto-finishing (`0` disables the limit) |
| level | `number \| null` | `null` | External real-time volume level (`0`–`1`) driving the 5 waveform bars when non-null |
| nativeRecord | `boolean` | `false` | Enables built-in audio recording (`uni.getRecorderManager` on App/Mini Program, `MediaRecorder` on Web) |
| sampleRate | `number` | `16000` | Audio sample rate in Hz for the built-in native recorder |
| format | `'aac' \| 'mp3' \| 'pcm'` | `'aac'` | Output audio format (`aac` has the broadest cross-platform support) |
| customRecord | `((action: 'start' \| 'stop' \| 'cancel') => void) \| null` | `null` | Custom recorder lifecycle hook; overrides `nativeRecord` when provided |
| disabled | `boolean` | `false` | Disables recording (switching to `true` mid-recording cancels immediately) |
| haptic | `boolean` | `true` | Triggers haptic feedback on start, cancel-zone toggle, too-short guard, and finish |
| customClass | `string` | `''` | Extra CSS class appended to the voice button root |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| start | — | Fires when recording starts on press |
| tick | `seconds: number` | Fires once per elapsed whole second while recording |
| finish | `payload: VoiceFinishPayload` | Fires when a valid recording completes with `{ duration, durationMs, tempFilePath?, fileSize?, format? }` |
| cancel | `payload: { duration: number; durationMs: number }` | Fires when recording is canceled by sliding up, system interruption, or calling `cancel()` |
| too-short | `payload: { durationMs: number }` | Fires when release occurs before `minDuration` elapses |
| error | `payload: { errMsg: string }` | Fires when `nativeRecord` fails due to missing mic permission, unsupported API, or recorder error |

## Methods

| Method | Description |
| --- | --- |
| `stop(): void` | Ends the current recording programmatically and runs the normal `finish` or `too-short` flow |
| `cancel(): void` | Aborts the current recording programmatically and emits `cancel` |
