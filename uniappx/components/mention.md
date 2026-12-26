---
title: Mention 提及
demo: pages/demo/form/mention
---

# Mention 提及

`ms-mention` 在输入触发符（默认 `@`）时弹出候选面板，选中后插入 `@名字 `；按一次退格键会删除整个提及。

放在 `ms-form-item` 中且标签在两侧或在分组卡片内时，默认自动去掉外框和底色；需要保留时设 `field-box="show"`。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | 绑定值（v-model） |
| options | `string[]` | `[]` | 候选名字列表；为空时不弹面板，只触发 `mention` 事件，可以自己实现候选面板 |
| trigger | `string` | `'@'` | 触发符，只取第一个字符 |
| filterable | `boolean` | `true` | 是否按触发符后面输入的文字筛选候选项（前缀匹配） |
| placeholder | `string` | `'输入 @ 提及成员'` | 占位文案 |
| emptyText | `string` | `'无匹配成员'` | 没有匹配项时的提示文字 |
| disabled | `boolean` | `false` | 是否禁用 |
| confirmType | `string` | `'send'` | 键盘确认键类型 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `value: string` | 输入内容变化时触发，用于 `v-model` |
| change | `value: string` | 输入内容变化时触发 |
| mention | `keyword: string` | 输入触发符以及之后的筛选文字变化时触发，`keyword` 是触发符后面的文字 |
| select | `name: string` | 选中候选项时触发 |
| removemention | `name: string` | 用退格键删掉一个提及时触发，`name` 是被删的名字 |
| confirm | `value: string` | 点击键盘的确认键时触发 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `getMentions(): string[]` | 返回当前文本里的全部提及名字 |
| `closePanel()` | 关闭候选面板 |
