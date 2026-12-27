---
title: Performance Lab
demo: pages/scene/perf-lab
---

# Performance Lab

Interactive benchmark template demonstrating adaptive performance tiers, 4K virtual list, masonry waterfall, 50K-char Markdown fast mode, and low-end visual degradation.

## Components Used

- [Page](../components/page) · [Segmented](../components/segmented) · [Tag](../components/tag)
- [Blur](../components/blur) · [Virtual List](../components/virtual-list) · [Markdown](../components/markdown)

## Key Highlights

- Live header monitors device tier, active FPS, and capability flags across `auto`, `high`, `balanced`, and `low` modes.
- Low tier automatically strips heavy blur and drop shadows while preserving crisp 1px borders and smooth frame pacing.
- Includes five live benchmark tabs: visual degradation, 4K virtual list, waterfall, long Markdown, and drag gestures.

## Page Skeleton

```vue
<template>
  <ms-page title="Performance Lab" auto-theme :scrollable="false">
    <ms-segmented :model-value="tierIdx" :options="['Auto', 'High', 'Balanced', 'Low']" @change="onTierChange" />
    <ms-blur :glass="true" :blur="20" :radius="14" :padding="14">
      <text>Active tier: {{ msPerfTier }} (FPS {{ msLiveFps }})</text>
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
