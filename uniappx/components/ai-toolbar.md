---
title: AI Toolbar AI 工具栏
demo: pages/demo/media/ai-toolbar
---

# AI Toolbar AI 工具栏

面向 AI 场景的快捷操作胶囊条，内置重写、翻译、润色与总结，支持自定义指令与单项加载态。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认态与多语言 -->
  <ms-ai-toolbar />
  <!-- 交互执行与加载态 -->
  <ms-ai-toolbar
    :active-key="activeKey"
    :loading-key="loadingKey"
    @select="onSelect"
  >
    <template #suffix>
      <view @click="onReset">
        <ms-icon name="refresh" size="sm" tone="secondary" :pressable="false" />
      </view>
    </template>
  </ms-ai-toolbar>
  <!-- 快捷指令配置 -->
  <ms-ai-toolbar :items="quickPrompts" :active-key="quickActiveKey" @select="onQuick" />
  <!-- 多行折行、紧凑尺寸与禁用态 -->
  <ms-ai-toolbar :items="quickPrompts" :scrollable="false" size="sm" :active-key="quickActiveKey" @select="onQuick" />
  <ms-ai-toolbar :disabled="true" />
</template>

<script setup lang="ts">
const activeKey = ref('polish')

const loadingKey = ref('')

const quickActiveKey = ref('')

const quickPrompts = ['生成标题', '提炼要点', '转成表格', '检查错别字']

function onSelect(item: { key: string; label: string }) : void {
  console.log('onSelect')
}

function onReset() : void {
  console.log('onReset')
}

function onQuick(item: { key: string; label: string }) : void {
  console.log('onQuick')
}
</script>
```
<!-- demo-snippets:end -->

## 使用要点

- 不传 `items` 默认展示重写、翻译、润色、总结 4 项，传空数组 `[]` 则隐藏整条。
- `items` 支持 `string[]` 简写，组件会自动把文本同时映射为 `key` 与 `label`。
- 开启 `loading-lock` 可在某一项执行中锁定其余胶囊，防止并发重复点击。

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| items | `(string \| AiToolbarItem)[] \| null` | `null` | 工具项列表，对象项支持 `{ key, label, icon?, disabled? }`；`null` 时显示内置默认项，显式传 `[]` 则隐藏整条 |
| activeKey | `string` | `''` | 当前选中项 `key`（支持 `v-model:activeKey`） |
| loadingKey | `string` | `''` | 当前执行中项 `key`，对应胶囊展示旋转加载态并禁点 |
| loadingText | `string` | `''` | 加载中文案覆盖；留空时英文拼 `…`，中文按词典拼「…中」 |
| size | `'sm' \| 'md'` | `'md'` | 尺寸档位（未传时继承外层 `<ms-config-provider>`） |
| scrollable | `boolean` | `true` | 是否横向滚动；设为 `false` 时自动多行折行排列 |
| loadingLock | `boolean` | `false` | 存在 `loadingKey` 时是否锁定其余项防止并发点击 |
| disabled | `boolean` | `false` | 是否禁用整条工具栏 |
| haptic | `boolean` | `true` | 点击胶囊时是否触发轻触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| select | `(item: AiToolbarItem)` | 点击未禁用项时触发，返回归一化后的 `{ key, label, icon, disabled }` |
| update:activeKey | `(key: string)` | 选中项变化时触发，配合 `v-model:activeKey` 双向绑定 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| suffix | 固定在工具条最右侧的附加区（自带左侧分割线，不随胶囊列表横向滚动） |
