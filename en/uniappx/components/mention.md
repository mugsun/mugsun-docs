---
title: Mention
demo: pages/demo/form/mention
---

# Mention

`ms-mention` opens a suggestion panel when the trigger character (default `@`) is typed and inserts `@name ` on selection. A single Backspace removes the whole mention.

Inside `ms-form-item` with side labels or inside a card group, the border and background are hidden automatically. Set `field-box="show"` on the form or item to keep them.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础提及与读取 -->
  <ms-mention
    ref="mentionRef"
    v-model="basicText"
    :options="members"
    clearable
    placeholder="输入 @ 筛选成员（支持忽略大小写）"
    @select="onSelect"
    @removemention="onRemove"
    @mention="onMention"
  />
  <ms-mention
    v-model="guestText"
    :options="members"
    placeholder="在末尾退格体验整词删除"
    @removemention="onRemove"
  />
  <!-- 多行动态与评论 -->
  <ms-mention
    v-model="multilineText"
    :options="richMembers"
    multiline
    clearable
    :min-height="96"
    placeholder="写下评论并输入 @ 提及协作者"
    @select="onSelect"
  />
  <!-- 自定义触发符与不过滤 -->
  <ms-mention
    v-model="topicText"
    trigger="#"
    :options="topics"
    empty-text="暂无匹配话题"
    placeholder="输入 # 选择话题"
    @select="onSelect"
  />
  <ms-mention
    v-model="unfilteredText"
    :options="members"
    :filterable="false"
    @select="onSelect"
  />
  <!-- 禁用态 -->
  <ms-mention ref="disabledMentionRef" v-model="disabledText" :options="members" disabled />
</template>

<script setup lang="ts">
const basicText = ref('@Mugsun 看一下今日进度 ')

const disabledText = ref('@Mugsun 已禁用输入')

const guestText = ref('请协助确认 @访客用户')

const members = ['Mugsun', '设计组', '前端组', '测试组', '产品组']

const multilineText = ref('本轮版本改动已整理完毕，请 @设计组 复核细节。')

const richMembers = [
  { name: 'Mugsun', desc: '设计系统负责人' } as Record<string, any>,
  { name: '设计组', desc: '视觉与交互规范' } as Record<string, any>,
  { name: '前端组', desc: '蒸汽组件与多端适配' } as Record<string, any>,
  { name: '测试组', desc: '真机回归与体验验收' } as Record<string, any>,
] as Record<string, any>[]

const topicText = ref('')

const topics = ['发布计划', '版本回顾', '性能优化']

const unfilteredText = ref('')

function onSelect(name: string) : void {
  console.log('onSelect')
}

function onRemove(name: string) : void {
  console.log('onRemove')
}

function onMention(keyword: string) : void {
  console.log('onMention')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | Bound value (v-model) |
| options | `string[]` | `[]` | Candidate names. When empty, no panel opens and only `mention` fires, so you can build your own panel |
| trigger | `string` | `'@'` | Trigger character; only the first character is used |
| filterable | `boolean` | `true` | Whether to filter candidates by the text typed after the trigger (prefix match) |
| placeholder | `string` | `'输入 @ 提及成员'` | Placeholder; the default is Chinese for "Type @ to mention a member" |
| emptyText | `string` | `'无匹配成员'` | Text shown when nothing matches; the default is Chinese for "No matching members" |
| disabled | `boolean` | `false` | Whether disabled |
| confirmType | `string` | `'send'` | Keyboard confirm-key type |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:modelValue | `value: string` | Fires when the content changes; used by `v-model` |
| change | `value: string` | Fires when the content changes |
| mention | `keyword: string` | Fires when the trigger is typed and whenever the filter text after it changes; `keyword` is the text after the trigger |
| select | `name: string` | Fires when a candidate is selected |
| removemention | `name: string` | Fires when Backspace removes a mention; `name` is the removed name |
| confirm | `value: string` | Fires when the keyboard's confirm key is tapped |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `getMentions(): string[]` | Returns every name still mentioned in the text |
| `closePanel()` | Closes the candidate panel |
