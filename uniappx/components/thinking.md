---
title: Thinking 深度思考
demo: pages/demo/media/thinking
---

# Thinking 深度思考

折叠展示 AI 推理过程、耗时计时与思考中动效的状态面板。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认态 -->
  <ms-thinking />
  <!-- 实时思考与状态切换 -->
  <ms-thinking
    v-model:expanded="expanded"
    :status="status"
    :duration="3.8"
    :content="activeReasoning"
    copyable
    @toggle="onToggle"
    @copy="onCopy"
  />
  <!-- 长推理链与自定义标题 -->
  <ms-thinking
    status="done"
    title="出行方案拆解（4 步）"
    :max-height="180"
    :expanded="true"
    copyable
    :content="longReasoning"
    @copy="onCopy"
  />
</template>

<script setup lang="ts">
type Status = 'thinking' | 'done' | 'error'

const demoLocale = ref<'zh-CN' | 'en-US'>('zh-CN')

const reasoning =

const reasoningEn =

const activeReasoning = computed((): string => {
  return demoLocale.value == 'en-US' ? reasoningEn : reasoning
})

const expanded = ref(true)

const longReasoning =

const status = ref<Status>('thinking')

function onToggle(open: boolean) : void {
  console.log('onToggle')
}

function onCopy() : void {
  console.log('onCopy')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| status | `'thinking' \| 'done' \| 'error'` | - | 状态：thinking（思考中）/ done（已完成）/ error（已中断） |
| title | `string` | - | 自定义标题；空串按 status 与 duration 自动生成 |
| duration | `number` | - | 思考耗时（秒）；> 0 时展示，<= 0 且思考中启用 liveTimer 时自动计时 |
| content | `string` | - | 推理过程正文（也可用默认插槽覆盖） |
| expanded | `boolean \| null` | - | 是否展开推理正文；不传时思考中默认展开、其他状态默认折叠（兼容 v-model:expanded） |
| modelValue | `boolean \| null` | - | 是否展开推理正文（兼容默认 v-model） |
| autoExpand | `boolean` | - | 进入 thinking 状态时是否自动展开 |
| autoCollapse | `boolean` | - | 从 thinking 转为 done 时是否自动折叠 |
| liveTimer | `boolean` | - | 思考中且未传入 duration 时是否内置实时秒表计时 |
| maxHeight | `number` | - | 正文区最大高度（px），> 0 时启用内部滚动并自动跟随流式内容滚底；0 表示不限高 |
| copyable | `boolean` | - | 是否在展开后显示一键复制思考过程按钮 |
| haptic | `boolean` | - | 展开/折叠时是否触发轻触觉反馈 |
| customClass | `string` | - | 外部自定义样式类 |

## 事件

| 事件 | 说明 |
| --- | --- |
| copy | 触发 `copy` 事件 |
| copy-fail | 触发 `copy-fail` 事件 |
| toggle | 触发 `toggle` 事件 |
| update:expanded | 触发 `update:expanded` 事件 |
| update:modelValue | 触发 `update:modelValue` 事件 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 默认内容 |

## 方法

| 方法 | 说明 |
| --- | --- |
| setExpanded() | 实例方法 `setExpanded` |
| toggle() | 实例方法 `toggle` |
