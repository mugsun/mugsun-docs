---
title: Prompts 提示词胶囊
demo: pages/demo/media/prompts
---

# Prompts 提示词胶囊

引导对话冷启动的推荐问题卡片与胶囊列表，支持单双列排布。

## 基础用法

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

## 使用要点

- `items` 支持字符串与对象混传，空串或缺少 `label` 与 `description` 的项会自动过滤。
- `horizontal` 模式仅单行截断展示 `label`，需展示副标题时建议使用 `list` 或 `grid`。
- `grid` 在 `columns="0"` 时按屏宽在 1–4 列间自适应切换，适配折叠屏与宽屏平板。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | `string` | `''` | 分组标题（可选；为空且无 `#header-extra` 时不渲染头部栏） |
| items | `any[]` | `[]` | 提示词数组，支持字符串或 `{ label, description?, icon?, iconTone?, disabled?, key? }` |
| layout | `'list' \| 'wrap' \| 'grid' \| 'horizontal'` | `'list'` | 布局模式：竖排卡片 `list`、流式胶囊 `wrap`、网格 `grid`、单行横滑 `horizontal` |
| columns | `number` | `0` | `grid` 固定列数（`1`–`4`）；`0` 时按屏宽自适应（`< 320px`: 1 列，`320–599px`: 2 列，`600–899px`: 3 列，`>= 900px`: 4 列） |
| haptic | `boolean` | `true` | 点击非禁用提示词时是否触发轻触觉反馈 |
| customClass | `string` | `''` | 根节点外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| select | `payload: { index: number; label: string; description: string; item: any }` | 点击非禁用提示词或按 `Enter`/`Space` 时触发，`item` 为传入的原始数据项 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| header-extra | 头部右侧扩展插槽（如「换一批」按钮），仅传此插槽也会渲染头部栏 |
| item | 自定义单个提示词渲染，作用域参数 `{ item: any; index: number }` |
| empty | 有效提示词列表为空时展示的空态占位内容 |
