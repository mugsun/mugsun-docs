---
title: Barrage
demo: pages/demo/media/barrage
---

# Barrage

`ms-barrage` is a bullet-comment layer displayed on top of the default slot content.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础弹幕 -->
  <ms-barrage ref="mainBarrage" :list="list" :height="104" :rows="3" loop clickable @complete="onComplete" @itemclick="onItemClick">
    <view>
      <text>多行轨道 · 点弹幕或点赞</text>
      <view
        :ref="(el: any) => bindMsA11y(el, { role: 'button', tabindex: '0' })"
        hover-class="demo-barrage-like--pressed"
        :hover-start-time="0"
        :hover-stay-time="70"
        @click="likeStage"
        @keydown="onLikeKeydown"
      >
        <text>点赞 {{ stageLikes }}</text>
      </view>
    </view>
  </ms-barrage>
  <!-- 轨道与速度 -->
  <ms-barrage :list="slowList">
    <view>
      <text>默认三轨</text>
    </view>
  </ms-barrage>
  <ms-barrage :list="fastList" :height="132" :rows="4" :speed="120" loop>
    <view>
      <text>四轨快速滚动</text>
    </view>
  </ms-barrage>
</template>

<script setup lang="ts">
const seed = [
  '用户 A 下单成功',
  { text: 'VIP 用户已到场', highlight: true } as Record<string, any>,
  '李** 已购买礼包',
  '欢迎新同学',
  '活动火热进行中',
  '不错，推荐',
  '库存告急',
  '互动加一',
] as any[]

const fastList = ['快速 A', '快速 B', '快速 C', '快速 D', '快速 E', '快速 F', '快速 G', '快速 H'] as string[]

const list = ref(seed.slice(0) as any[])

const slowList = ['慢速弹幕一', '慢速弹幕二', '慢速弹幕三', '慢速弹幕四'] as string[]

function onComplete() : void {
  console.log('onComplete')
}

function onItemClick(raw: any) : void {
  console.log('onItemClick')
}

function likeStage() : void {
  console.log('likeStage')
}

function onLikeKeydown(e: any) : void {
  console.log('onLikeKeydown')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| list | `string[]` | `[]` | Comment texts; assigning a new list restarts playback |
| height | `number` | `120` | Height (px) |
| speed | `number` | `80` | Scroll speed (px per second) |
| rows | `number` | `3` | Number of rows |
| paused | `boolean` | `false` | Whether barrage is paused |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| complete | — | Fires when every comment in the list has finished scrolling |

## Slots

| Slot | Description |
| --- | --- |
| default | Content under the comments, such as a video or an image |
