---
title: Audio 音频播放
demo: pages/demo/media/audio
---

# Audio 音频播放

轻量跨端音频播放条，支持播放暂停、进度拖动与倍速切换。

## 基础用法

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

## 使用要点

- 传入 `src` 时直连 `uni.createInnerAudioContext()`，卸载自动销毁。
- `src` 留空时进入模拟播放模式，便于零音频素材直接预览交互。
- 卡片进度条支持点击跳转与方向键步进；`show-rate` 在鸿蒙端自动隐藏。

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| src | `string` | `''` | 音频资源地址；留空时进入模拟演示播放模式 |
| duration | `number` | `12` | 音频总时长（秒），用于首帧气泡宽度与时间显示 |
| variant | `'bubble' \| 'card'` | `'bubble'` | 展示形态：`bubble` 语音气泡、`card` 音频播放卡片 |
| direction | `'left' \| 'right'` | `'left'` | 气泡朝向：`left` 接收方浅底、`right` 发送方品牌色底（仅 `bubble` 生效） |
| title | `string` | `'音频播放'` | 卡片标题（默认文案自动本地化） |
| subtitle | `string` | `''` | 卡片副标题（如来源、大小） |
| unread | `boolean` | `false` | 是否未读（仅 `bubble` 显示红点，首次播放自动派发 `read`） |
| loop | `boolean` | `false` | 是否循环播放 |
| showRate | `boolean` | `false` | 卡片模式是否显示倍速切换（`1.0x` / `1.5x` / `2.0x`，鸿蒙端自动隐藏） |
| disabled | `boolean` | `false` | 是否禁用播放、跳转与倍速切换 |
| haptic | `boolean` | `true` | 切换播放、进度跳转或切换倍速时是否触发轻触觉 |
| customClass | `string` | `''` | 自定义根节点类名 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| play | — | 开始或恢复播放时触发 |
| pause | — | 暂停播放时触发 |
| ended | — | 非循环模式自然播放至末尾时触发 |
| timeupdate | `(currentTime: number, duration: number)` | 播放进度推进时触发，返回当前秒数与总时长（秒） |
| seek | `(position: number)` | 点击进度条、方向键微调或调用 `seek()` 后触发，返回裁剪后的目标秒数 |
| read | — | `unread` 为 `true` 时首次播放触发，供业务层清除未读标记 |
| error | `(err: any)` | 底层音频上下文创建或播放失败时触发 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `play()` | 开始或继续播放；禁用时忽略，`unread` 为 `true` 时派发 `read` |
| `pause()` | 暂停播放并停止声波动画，处于播放态时派发 `pause` |
| `toggle()` | 在播放与暂停之间切换（受 `disabled` 与 `haptic` 控制） |
| `stop()` | 立即停止播放、停止声波动画并将进度重置为 `0` |
| `seek(position: number)` | 跳转至指定秒数（自动裁剪至 `[0, duration]`）并派发 `seek` 事件 |
