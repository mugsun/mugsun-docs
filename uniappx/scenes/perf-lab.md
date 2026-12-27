---
title: 性能压测实验室
demo: pages/scene/perf-lab
---

# 性能压测实验室

实时演示自适应性能分级、4000 行虚拟列表、瀑布流、长文档加速与低端机视效降级。

## 用到的组件

- [Page 页面容器](../components/page) · [Segmented 分段](../components/segmented) · [Tag 标签](../components/tag)
- [Blur 磨砂](../components/blur) · [Virtual List 虚拟列表](../components/virtual-list) · [Markdown](../components/markdown)

## 核心要点

- 顶部实时展示设备档位、实时 FPS 与降级策略，支持在自动、高配、均衡、低配间切换。
- 低配档自动剥离高开销毛玻璃与重阴影，在保证可读性的前提下维持流畅滚动。
- 内置 4K 虚拟列表、不等高瀑布流、5 万字 Markdown 与跟手拖拽五个压测面板。

## 页面骨架

```vue
<template>
  <ms-page title="性能压测实验室" auto-theme :scrollable="false">
    <ms-segmented :model-value="tierIdx" :options="['自动', '高配', '均衡', '低配']" @change="onTierChange" />
    <ms-blur :glass="true" :blur="20" :radius="14" :padding="14">
      <text>当前档位：{{ msPerfTier }}（FPS {{ msLiveFps }}）</text>
    </ms-blur>
  </ms-page>
</template>

<script setup lang="ts">
import { msPerfTier, msLiveFps, setMsPerfTier } from '@/uni_modules/ms-ui'

const tierIdx = ref(0)
const modes = ['auto', 'high', 'balanced', 'low'] as const

function onTierChange(idx: number): void {
  tierIdx.value = idx
  setMsPerfTier(modes[idx] ?? 'auto')
}
</script>
```
