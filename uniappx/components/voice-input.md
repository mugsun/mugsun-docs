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

function onStart() : void {
  console.log('onStart')
}

function onFinish(payload: { duration: number }) : void {
  console.log('onFinish')
}

function onCancel(payload: { duration: number }) : void {
  console.log('onCancel')
}

function onTooShort() : void {
  console.log('onTooShort')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| holdText | `string` | - | 默认态文案 |
| releaseText | `string` | - | 按住录音中提示 |
| cancelText | `string` | - | 上滑进入取消区提示 |
| tooShortText | `string` | - | 录音时长过短提示文案 |
| cancelThreshold | `number` | - | 上滑取消阈值（px） |
| minDuration | `number` | - | 最短有效录音秒数（默认 0.6s，短按拦截防误发空白语音） |
| maxDuration | `number` | - | 最长录音秒数（0 表示不限） |
| level | `number \| null` | - | 外部实时音量电平（0–1；传入非 null 时驱动波形柱高度） |
| nativeRecord | `boolean` | - | 是否启用内置跨端真实录音器（App/MP uni.getRecorderManager，Web MediaRecorder；无麦克风权限时优雅降级并触发 error） |
| sampleRate | `number` | - | 录音采样率（内置原生录音生效） |
| format | `'aac' \| 'mp3' \| 'pcm'` | - | 录音音频格式（默认 aac，四端原生全兼容） |
| customRecord | `((action: 'start' \| 'stop' \| 'cancel') => void) \| null` | - | 自定义录音接管钩子（传入时优先交给业务方管理录音生命周期） |
| disabled | `boolean` | - | 是否禁用 |
| haptic | `boolean` | - | 轻触觉反馈 |
| customClass | `string` | - | 外部自定义样式类 |

## 事件

| 事件 | 说明 |
| --- | --- |
| cancel | 触发 `cancel` 事件 |
| error | 触发 `error` 事件 |
| finish | 触发 `finish` 事件 |
| start | 触发 `start` 事件 |
| tick | 触发 `tick` 事件 |
| too-short | 触发 `too-short` 事件 |

## 方法

| 方法 | 说明 |
| --- | --- |
| cancel() | 实例方法 `cancel` |
| stop() | 实例方法 `stop` |
