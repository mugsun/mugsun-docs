---
title: Transition
demo: pages/demo/basic/transition
---

# Transition

`ms-transition` is an enter and leave transition container. When `visible` changes it animates the content in its slot.

Pick the effect with `name`: fade, zoom, or a slide from one of four directions.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 预设效果 -->
  <ms-transition :visible="fadeVisible" keep-space>
    <view>
      <view>
        <ms-icon name="eye-line" size="sm" tone="primary" :pressable="false" />
        <text>默认淡入过渡</text>
      </view>
      <text>零配置即用，适合轻提示与柔和显隐</text>
    </view>
  </ms-transition>
  <ms-transition :visible="fadeVisible" :name="activeName" :timing="activeTiming" :duration="240" keep-space>
    <view>
      <view>
        <ms-icon name="magic-line" size="sm" tone="primary" :pressable="false" />
        <text>当前效果：{{ activeLabel }}</text>
      </view>
      <text>缓动曲线：{{ activeTimingLabel }} · 可中途平滑打断</text>
    </view>
  </ms-transition>
  <!-- 首次进场与隐藏销毁 -->
  <ms-transition :visible="true" appear name="pop" timing="spring">
    <view>
      <view>
        <ms-icon name="flashlight-line" size="sm" tone="primary" :pressable="false" />
        <text>页面加载即轻弹进场</text>
      </view>
      <text>页面打开即自动平滑浮现</text>
    </view>
  </ms-transition>
  <ms-transition
    :visible="destroyVisible"
    destroy-on-hide
    name="slide-up"
    @after-leave="onDestroyed"
  >
    <view>
      <view>
        <ms-icon name="delete-bin-line" size="sm" tone="secondary" :pressable="false" />
        <text>隐藏后自动卸载节点</text>
      </view>
      <text>释放离屏节点开销，重开时重新挂载</text>
    </view>
  </ms-transition>
</template>

<script setup lang="ts">
type TimingMode = 'spring' | 'ease-out' | 'ease-in-out' | 'linear'

type TransitionName = 'fade' | 'zoom' | 'pop' | 'slide-left' | 'slide-right' | 'slide-up' | 'slide-down'

const timingIdx = ref(0)

const timingModes: TimingMode[] = ['spring', 'ease-out', 'ease-in-out', 'linear'] as TimingMode[]

const activeName = ref('pop' as TransitionName)

const activeTiming = computed((): TimingMode => timingModes[timingIdx.value])

const destroyVisible = ref(true)

const fadeVisible = ref(true)

function onDestroyed() : void {
  console.log('onDestroyed')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | Whether visible |
| name | `'fade' \| 'zoom' \| 'slide-left' \| 'slide-right' \| 'slide-up' \| 'slide-down'` | `'fade'` | Effect: fade / zoom / slide-left / slide-right / slide-up / slide-down |
| duration | `number` | `300` | Transition duration (ms) |
| appear | `boolean` | `false` | Whether to play the enter transition on first render |
| destroyOnHide | `boolean` | `false` | Whether to remove the slot content after it is hidden |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| before-enter | — | Fires before the enter transition starts |
| after-enter | — | Fires after the enter transition ends |
| before-leave | — | Fires before the leave transition starts |
| after-leave | — | Fires after the leave transition ends |

## Slots

| Slot | Description |
| --- | --- |
| default | Content to animate |
