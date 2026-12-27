---
title: Prompts
demo: pages/demo/media/prompts
---

# Prompts

Suggested prompt chips and starter cards for AI conversations in list or grid layouts.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认列表样式 -->
  <ms-prompts :items="welcomeItems" @select="onSelect" />
  <!-- 快捷追问胶囊 -->
  <ms-prompts
    title="你可以继续问"
    layout="wrap"
    :items="followUpItems"
    @select="onSelect"
  >
    <template #header-extra>
      <ms-button size="sm" variant="text" @click="rotateFollowUps">换一批</ms-button>
    </template>
  </ms-prompts>
  <!-- 单行横向追问 -->
  <ms-prompts
    layout="horizontal"
    :items="horizontalItems"
    @select="onSelect"
  />
  <!-- 双列场景网格 -->
  <ms-prompts layout="grid" :items="gridItems" @select="onSelect" />
</template>

<script setup lang="ts">
const followUpBatch = ref(0)

const followUpGroups = [
  [
    '再精简一点',
    '给一个完整示例',
    '对比优缺点',
    '导出为清单',
    { label: '已停用建议', disabled: true } as Record<string, any>,
  ] as any[],
  [
    '补充边界用例',
    '生成接口文档',
    '检查暗黑对比度',
    '拆分为里程碑',
    { label: '已停用建议', disabled: true } as Record<string, any>,
  ] as any[],
]

const followUpItems = computed((): any[] => followUpGroups[followUpBatch.value % followUpGroups.length])

const gridItems = [
  { icon: 'document-text', label: '生成周报', description: '按项目进度汇总' },
  { icon: 'search', label: '竞品分析', description: '结构化优劣对比' },
  { icon: 'color-palette', label: '配色方案', description: '明暗双套令牌' },
  { icon: 'shield-checkmark', label: '上线自查', description: '四端回归清单' },
]

const horizontalItems = [
  { icon: 'sparkles', label: '继续展开要点' },
  { icon: 'document-text', label: '整理成表格' },
  { icon: 'code-slash', label: '输出校验清单' },
  { icon: 'bulb', label: '给出优化建议' },
]

const welcomeItems = [
  { icon: 'sparkles', label: '总结这份会议纪要', description: '提炼关键决策与待办清单' },
  { icon: 'code-slash', label: '排查蒸汽模式排版差异', description: '检查三端节点数与样式告警' },
  { icon: 'bulb', label: '润色产品发布文案', description: '精简 30% 冗余表达，更口语自然' },
]

function onSelect(payload: Record<string, any>): void {
  console.log('onSelect', payload.label)
}

function rotateFollowUps(): void {
  followUpBatch.value = (followUpBatch.value + 1) % followUpGroups.length
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- `items` accepts a mix of plain strings and objects; blank strings or objects missing both `label` and `description` are automatically skipped.
- `horizontal` renders single-line ellipsis pills (`label` only); choose `list` or `grid` when displaying secondary `description` text.
- Setting `columns="0"` in `grid` layout automatically adapts between 1 and 4 columns across narrow phones, foldables, and tablets.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| title | `string` | `''` | Optional section heading; header row is omitted when both `title` and `#header-extra` are absent |
| items | `any[]` | `[]` | Prompt entries as strings or `{ label, description?, icon?, iconTone?, disabled?, key? }` objects |
| layout | `'list' \| 'wrap' \| 'grid' \| 'horizontal'` | `'list'` | Layout mode: stacked cards (`list`), wrapping chips (`wrap`), responsive grid (`grid`), or horizontal scroller (`horizontal`) |
| columns | `number` | `0` | Fixed grid columns (`1`–`4`); `0` adapts to viewport width (`< 320px`: 1, `320–599px`: 2, `600–899px`: 3, `>= 900px`: 4) |
| haptic | `boolean` | `true` | Triggers light haptic feedback when selecting an enabled prompt |
| customClass | `string` | `''` | Extra CSS class appended to the root container |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| select | `payload: { index: number; label: string; description: string; item: any }` | Fires when an enabled prompt is tapped or activated via `Enter`/`Space`, passing the original `item` |

## Slots

| Slot | Description |
| --- | --- |
| header-extra | Trailing header area (e.g. a refresh action button); renders the header bar even when `title` is empty |
| item | Custom prompt item renderer receiving `{ item: any; index: number }` scoped props |
| empty | Fallback empty state rendered when no valid items remain |
