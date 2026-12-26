---
title: Audio
demo: pages/demo/media/audio
---

# Audio

Lightweight cross-platform audio player bar with seekable progress and playback speed.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认语音气泡 -->
  <ms-audio />
  <!-- 会话语音消息 -->
  <ms-audio :duration="8" :unread="unreadLeft" @read="onReadLeft" @play="onAudioEvent('左侧语音播放中')" @pause="onAudioEvent('左侧语音已暂停')" />
  <ms-audio direction="right" :duration="24" @play="onAudioEvent('右侧语音播放中')" @pause="onAudioEvent('右侧语音已暂停')" />
  <!-- 音频卡片与倍速播放 -->
  <ms-audio
    ref="cardAudioRef"
    variant="card"
    title="产品周会纪要"
    subtitle="AI 纪要"
    :duration="45"
    show-rate
    @play="onAudioEvent('卡片播放中')"
    @pause="onAudioEvent('卡片已暂停')"
    @seek="onCardSeek"
  />
  <ms-audio
    variant="card"
    title="离线语音备份"
    subtitle="已禁用"
    :duration="18"
    disabled
  />
</template>

<script setup lang="ts">
const unreadLeft = ref(true)

function onReadLeft() : void {
  console.log('onReadLeft')
}

function onAudioEvent(msg: string) : void {
  console.log('onAudioEvent')
}

function onCardSeek(sec: number) : void {
  console.log('onCardSeek')
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- Passing `src` binds directly to `uni.createInnerAudioContext()` and destroys the native context automatically on unmount.
- Leaving `src` empty runs a smooth simulated playback mode so prototypes and demos work with zero audio assets.
- The card progress bar supports both tap-to-seek and keyboard arrow stepping; `show-rate` is automatically hidden on HarmonyOS.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| src | `string` | `''` | Audio file URL; leave empty to run in simulated preview mode |
| duration | `number` | `12` | Total audio duration in seconds, used for initial bubble width and time display |
| variant | `'bubble' \| 'card'` | `'bubble'` | Presentation style: `bubble` for chat voice notes or `card` for player cards |
| direction | `'left' \| 'right'` | `'left'` | Bubble alignment: `left` (incoming muted surface) or `right` (outgoing brand surface, `bubble` only) |
| title | `string` | `'音频播放'` | Card title (auto-localized by locale) |
| subtitle | `string` | `''` | Optional card subtitle such as source or file size |
| unread | `boolean` | `false` | Shows an unread dot on `bubble` variant and emits `read` on first playback |
| loop | `boolean` | `false` | Repeats playback continuously when reaching the end |
| showRate | `boolean` | `false` | Shows playback speed toggle (`1.0x` / `1.5x` / `2.0x`) in `card` mode (hidden on HarmonyOS) |
| disabled | `boolean` | `false` | Disables playback, seeking, and rate switching |
| haptic | `boolean` | `true` | Triggers light haptic feedback on toggle, seek, or speed change |
| customClass | `string` | `''` | Extra CSS class appended to the root element |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| play | — | Fires when playback starts or resumes |
| pause | — | Fires when playback pauses |
| ended | — | Fires when non-looping playback reaches the end |
| timeupdate | `(currentTime: number, duration: number)` | Fires continuously during playback with current position and total duration in seconds |
| seek | `(position: number)` | Fires after tapping the track, arrow-key stepping, or calling `seek()`, passing the clamped position in seconds |
| read | — | Fires on first playback when `unread` is `true` so callers can clear the unread state |
| error | `(err: any)` | Fires when audio context creation or playback fails |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `play()` | Starts or resumes playback; ignored when disabled, and emits `read` if `unread` is `true` |
| `pause()` | Pauses playback, stops wave animation, and emits `pause` if currently playing |
| `toggle()` | Toggles between play and pause (respects `disabled` and `haptic`) |
| `stop()` | Stops playback immediately, stops wave animation, and resets current position to `0` |
| `seek(position: number)` | Seeks to `position` in seconds (clamped to `[0, duration]`) and emits `seek` |
