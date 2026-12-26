---
title: AI Toolbar
demo: pages/demo/media/ai-toolbar
---

# AI Toolbar

Action toolbar for AI assistant messages with copy, regenerate, feedback, and share.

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
      <view
        :ref="(el: any) => bindMsA11y(el, { role: 'button', tabindex: '0', 'aria-label': '重置' })"
        hover-class="demo-ai-reset--pressed"
        :hover-start-time="0"
        :hover-stay-time="70"
        @click="onReset"
        @keydown="onResetKeydown"
      >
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

function onResetKeydown(evt: any) : void {
  console.log('onResetKeydown')
}

function onQuick(item: { key: string; label: string }) : void {
  console.log('onQuick')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| items | `(string \| any)[] \| null` | - | 工具项列表；不传（null）时使用内置默认项，显式传空数组 [] 则隐藏 |
| activeKey | `string` | - | 当前选中项 key（支持 v-model:activeKey） |
| loadingKey | `string` | - | 当前正在执行中的项 key（显示旋转加载态） |
| loadingText | `string` | - | 加载中文案覆盖；不传时中文拼「…中」、英文拼「…」 |
| size | `'sm' \| 'md'` | - | 尺寸档位 |
| scrollable | `boolean` | - | 是否启用横向滚动容器（设为 false 时自动换行排列） |
| loadingLock | `boolean` | - | 当某一项加载中时是否锁定其余项防止并发点击 |
| disabled | `boolean` | - | 是否禁用整条 |
| haptic | `boolean` | - | 轻触觉反馈 |
| customClass | `string` | - | 外部自定义样式类 |

## Events

| Event | Description |
| --- | --- |
| select | Emitted on `select` |
| update:activeKey | Emitted on `update:activeKey` |

## Slots

| Slot | Description |
| --- | --- |
| suffix | Named slot `#suffix` |
