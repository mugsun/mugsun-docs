---
title: Search 搜索
demo: pages/demo/form/search
---

# Search 搜索

用于关键词检索的搜索输入框，支持胶囊/圆角外形、居中占位、右侧操作与命令式聚焦。

## 基础用法

通过 `v-model` 绑定关键词，监听 `confirm` 响应搜索回车。

```vue
<template>
  <ms-search v-model="keyword" placeholder="搜索组件或关键词" @confirm="onSearch" />
</template>

<script setup lang="ts">
const keyword = ref('')

function onSearch(val: string): void {
  uni.showToast({ title: val, icon: 'none' })
}
</script>
```

## 外形与居中

`shape` 支持 `round`（默认胶囊）和 `square`（圆角矩形）；`center` 使未聚焦内容居中。

```vue
<template>
  <ms-search v-model="a" shape="square" placeholder="方形圆角搜索框" />
  <ms-search v-model="b" center placeholder="未聚焦时居中显示" />
</template>

<script setup lang="ts">
const a = ref('')
const b = ref('')
</script>
```

## 操作按钮与焦点控制

传入 `action` 显示右侧操作文字，并通过组件 `ref` 调用 `focus()` / `blur()` / `clear()`。

```vue
<template>
  <ms-search
    ref="searchRef"
    v-model="keyword"
    action="取消"
    placeholder="输入关键词"
    @confirm="onSearch"
    @action="onCancel"
  />
</template>

<script setup lang="ts">
const keyword = ref('')
const searchRef = ref<MsSearchComponentPublicInstance | null>(null)

function onSearch(val: string): void {
  uni.showToast({ title: val, icon: 'none' })
}

function onCancel(): void {
  keyword.value = ''
  searchRef.value?.blur()
}
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | 绑定值（支持 `v-model`） |
| placeholder | `string` | `'搜索'` | 占位提示文字 |
| shape | `'round' \| 'square'` | `'round'` | 外形样式 |
| action | `string` | `''` | 右侧操作文字（为空时不显示） |
| center | `boolean` | `false` | 未聚焦时内容是否居中 |
| clearable | `boolean` | `true` | 是否显示清空按钮 |
| disabled | `boolean` | `false` | 是否禁用 |
| readonly | `boolean` | `false` | 是否只读 |
| maxlength | `number` | `-1` | 最大长度，`-1` 不限 |
| leftIcon | `string` | `'search'` | 左侧图标名 |
| confirmType | `'return' \| 'search' \| 'send' \| 'next' \| 'go' \| 'done'` | `'search'` | 键盘右下角确认键类型 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: string)` | 输入值变化 |
| input | `(value: string)` | 输入时触发 |
| focus | `(event: UniInputFocusEvent)` | 获得焦点时触发 |
| blur | `(event: UniInputBlurEvent)` | 失去焦点时触发 |
| clear | — | 点击清空按钮时触发 |
| confirm | `(value: string)` | 点击键盘搜索键时触发 |
| action | `(value: string)` | 点击右侧操作按钮时触发 |

## 方法

| 方法 | 签名 | 说明 |
| --- | --- | --- |
| focus | `() => void` | 使搜索框聚焦（禁用或只读时忽略） |
| blur | `() => void` | 使搜索框失焦 |
| clear | `() => void` | 清空输入值并触发 `clear` |
