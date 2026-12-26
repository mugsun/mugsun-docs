---
title: Textarea 多行输入
demo: pages/demo/form/textarea
---

# Textarea 多行输入

多行文本录入框，支持自适应增高、字数统计与校验状态提示。

## 基础用法

通过 `v-model` 绑定值，传入 `maxlength` 与 `indicator` 开启字数统计。

```vue
<template>
  <ms-textarea v-model="feedback" placeholder="请输入反馈意见" />
  <ms-textarea
    v-model="bio"
    label="个人简介"
    placeholder="最多输入 100 字"
    :maxlength="100"
    indicator
  />
</template>

<script setup lang="ts">
const feedback = ref('')
const bio = ref('')
</script>
```

## 自适应高度

开启 `auto-height` 随内容自动增高，可配合 `max-height` 限制最大高度。

```vue
<template>
  <ms-textarea
    v-model="content"
    placeholder="随内容自动增高"
    auto-height
    :max-height="180"
  />
</template>

<script setup lang="ts">
const content = ref('')
</script>
```

## 状态与禁用

通过 `status` 和 `tips` 呈现校验提示，`disabled` 禁用编辑。

```vue
<template>
  <ms-textarea v-model="note" status="error" tips="至少输入 10 个字符" />
  <ms-textarea model-value="禁用状态下的只读文案" disabled />
</template>

<script setup lang="ts">
const note = ref('')
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | 绑定值（支持 `v-model`） |
| label | `string` | `''` | 顶部标签文字 |
| placeholder | `string` | `''` | 占位提示文字 |
| status | `'default' \| 'success' \| 'warning' \| 'error'` | `'default'` | 校验状态 |
| tips | `string` | `''` | 底部提示文字 |
| disabled | `boolean` | `false` | 是否禁用 |
| readonly | `boolean` | `false` | 是否只读 |
| maxlength | `number` | `-1` | 最大长度，`-1` 不限 |
| indicator | `boolean` | `false` | 是否显示字数统计 |
| autoHeight | `boolean` | `false` | 是否随内容自动增高 |
| maxHeight | `number` | `0` | `autoHeight` 时最大高度（px），`0` 不限 |
| height | `'sm' \| 'md' \| 'lg'` | `'md'` | 高度档位 |
| align | `'left' \| 'center' \| 'right'` | `'left'` | 文本对齐方式 |
| bordered | `boolean` | `true` | 是否显示边框 |
| confirmType | `'return' \| 'send' \| 'search' \| 'next' \| 'go' \| 'done'` | `'return'` | 键盘右下角按钮类型 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: string)` | 输入值变化 |
| input | `(value: string)` | 输入时触发 |
| focus | `(event: UniTextareaFocusEvent)` | 获得焦点时触发 |
| blur | `(event: UniTextareaBlurEvent)` | 失去焦点时触发 |
| confirm | `(value: string)` | 点击完成键时触发 |
| linechange | `(event: UniTextareaLineChangeEvent)` | 行数变化时触发 |
