---
title: Swiper 轮播
demo: pages/demo/display/swiper
---

# Swiper 轮播

`ms-swiper` 是轮播，内容由 `items` 生成，每一项可以是图片，也可以是带底色的文字卡片。

当前项用 `v-model:current` 绑定，指示器有圆点、页码和左右按钮几种样式。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 实景图集与指示器 -->
  <ms-swiper :items="imageSlides" @change="onDotsChange" />
  <ms-swiper :items="imageSlides" :current="1" :height="156" effect="scale" navigation="dots-bar" />
  <ms-swiper :items="imageSlides" :current="2" :height="156" navigation="fraction" @change="onFractionChange" />
  <!-- 自定义卡片插槽与浅底样式 -->
  <ms-swiper :items="featureSlides" :height="120" navigation="dots-bar">
    <template #item="{ item, index }">
      <view>
        <view>
          <text>0{{ index + 1 }}</text>
        </view>
        <view>
          <text>{{ item.title }}</text>
          <text>{{ item.desc }}</text>
        </view>
      </view>
    </template>
  </ms-swiper>
  <ms-swiper :items="mutedSlides" :height="100" navigation="fraction" />
  <!-- 自动播放与纵向 -->
  <ms-swiper :items="slides" :height="136" autoplay :interval="2400" @change="onAutoChange" />
  <ms-swiper :items="slides" :height="136" vertical @change="onVerticalChange" />
  <!-- 受控与程序化切页 -->
  <ms-swiper
    ref="ctrlSwiper"
    v-model:current="modelCurrent"
    :items="slides"
    :height="128"
    :loop="false"
    navigation="fraction"
  />
</template>

<script setup lang="ts">
const featureSlides = [
  { title: '高帧率原生滑动', desc: '全端流畅跟手滑动，触底回弹与首尾衔接自然顺滑' } as Record<string, any>,
  { title: '五种导航器形态', desc: '圆点、长条、分式页码、切换按钮与无指示器自由切换' } as Record<string, any>,
  { title: '一键图集预览', desc: '开启大图预览后点击任意配图即可沉浸式缩放浏览' } as Record<string, any>,
] as Record<string, any>[]

const imageSlides = [
  { image: '/static/demo-cover-coast.jpg', label: '晨曦海岸' } as Record<string, any>,
  { image: '/static/demo-cover-city.jpg', label: '蓝调城市' } as Record<string, any>,
  { image: '/static/demo-cover-coffee.jpg', label: '午后手冲' } as Record<string, any>,
  { image: '/static/demo-cover-arch.jpg', label: '极简建筑' } as Record<string, any>,
] as Record<string, any>[]

const modelCurrent = ref(1)

const mutedSlides = [
  { label: '默认浅底 · 第一屏' } as Record<string, any>,
  { label: '默认浅底 · 第二屏' } as Record<string, any>,
] as Record<string, any>[]

const slides = [
  { label: '第一屏', tone: 'brand' } as Record<string, any>,
  { label: '第二屏', tone: 'success' } as Record<string, any>,
  { label: '第三屏', tone: 'warning' } as Record<string, any>,
] as Record<string, any>[]

function onDotsChange(current: number) : void {
  console.log('onDotsChange')
}

function onFractionChange(current: number) : void {
  console.log('onFractionChange')
}

function onAutoChange(current: number) : void {
  console.log('onAutoChange')
}

function onVerticalChange(current: number) : void {
  console.log('onVerticalChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| items | `Record<string, any>[]` | `[]` | 轮播项，每项可含 `label`、`image` 和 `tone`（brand / success / warning / muted） |
| current | `number` | `0` | 当前项的下标，可用 `v-model:current` |
| height | `number` | `160` | 高度（px） |
| autoplay | `boolean` | `false` | 是否自动播放 |
| interval | `number` | `3000` | 自动播放的间隔（ms） |
| duration | `number` | `300` | 切换动画的时长（ms） |
| loop | `boolean` | `true` | 是否循环播放 |
| vertical | `boolean` | `false` | 是否纵向滑动 |
| navigation | `string` | `'dots'` | 指示器样式：dots / dots-bar / fraction / controls / none |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| change | `current: number` | 当前项变化时触发，`current` 是新的下标 |
| click | `index: number` | 点击轮播项时触发，`index` 是被点击项的下标 |
| update:current | `value: number` | 当前项变化时触发，用于 `v-model:current` |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `getCurrent(): number` | 返回当前项的下标 |
| `next()` | 切换到下一项 |
| `prev()` | 切换到上一项 |
