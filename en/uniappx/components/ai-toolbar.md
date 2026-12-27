---
title: AI Toolbar
demo: pages/demo/media/ai-toolbar
---

# AI Toolbar

Compact pill toolbar for AI quick actions—ships with rewrite, translate, polish, and summarize presets plus per-item loading state.

## Basic usage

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

## Usage notes

- Omitting `items` renders the four built-in localized actions (rewrite, translate, polish, summarize); passing an empty array `[]` hides the toolbar.
- Plain strings in `items` are automatically normalized into `{ key, label }` entries.
- Enable `loading-lock` to prevent concurrent clicks on sibling pills while one action is running.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| items | `(string \| AiToolbarItem)[] \| null` | `null` | Action items as strings or `{ key, label, icon?, disabled? }` objects; `null` uses the 4 built-in presets, while `[]` hides the bar |
| activeKey | `string` | `''` | Currently active item `key` (supports `v-model:activeKey`) |
| loadingKey | `string` | `''` | Key of the item currently running, showing a spinning icon and disabling taps on it |
| loadingText | `string` | `''` | Override text while loading; defaults to appending an ellipsis for ASCII labels or localized running suffix |
| size | `'sm' \| 'md'` | `'md'` | Size tier (inherits from `<ms-config-provider>` when omitted) |
| scrollable | `boolean` | `true` | Enables horizontal scrolling; set to `false` to wrap pills onto multiple lines |
| loadingLock | `boolean` | `false` | Locks all other items while `loadingKey` is non-empty to prevent concurrent triggers |
| disabled | `boolean` | `false` | Disables the entire toolbar |
| haptic | `boolean` | `true` | Triggers light haptic feedback when an item is tapped |
| customClass | `string` | `''` | Extra CSS class appended to the root element |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| select | `(item: AiToolbarItem)` | Fires when an enabled item is tapped, passing the normalized `{ key, label, icon, disabled }` object |
| update:activeKey | `(key: string)` | Fires when the active item changes for `v-model:activeKey` two-way binding |

## Slots

| Slot | Description |
| --- | --- |
| suffix | Pinned trailing area with a left divider that stays fixed outside horizontal scrolling |
