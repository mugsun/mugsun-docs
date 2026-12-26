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

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| src | `string` | - | 音频资源地址（留空时进入模拟演示播放模式） |
| duration | `number` | - | 音频总时长（秒），用于首帧渲染宽度与时间显示 |
| variant | `'bubble' \| 'card'` | - | 展示形态：bubble（语音气泡）\| card（播放卡片） |
| direction | `'left' \| 'right'` | - | 气泡朝向：left（接收方浅底）\| right（发送方品牌色底） |
| title | `string` | - | 卡片标题 |
| subtitle | `string` | - | 卡片副标题（如来源、大小） |
| unread | `boolean` | - | 是否未读（仅 bubble 形态显示小红点，首次播放后自动触发 read 事件） |
| loop | `boolean` | - | 是否循环播放 |
| showRate | `boolean` | - | 卡片模式是否显示倍速切换（1x / 1.5x / 2x） |
| disabled | `boolean` | - | 是否禁用 |
| haptic | `boolean` | - | 点击是否触发轻触觉 |
| customClass | `string` | - | 自定义根节点类名 |

## Events

| Event | Description |
| --- | --- |
| ended | Emitted on `ended` |
| error | Emitted on `error` |
| pause | Emitted on `pause` |
| play | Emitted on `play` |
| read | Emitted on `read` |
| seek | Emitted on `seek` |
| timeupdate | Emitted on `timeupdate` |

## Methods

| Method | Description |
| --- | --- |
| pause() | Exposed instance method `pause` |
| play() | Exposed instance method `play` |
| seek() | Exposed instance method `seek` |
| stop() | Exposed instance method `stop` |
| toggle() | Exposed instance method `toggle` |
