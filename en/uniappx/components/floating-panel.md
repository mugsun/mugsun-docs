---
title: Floating Panel
demo: pages/demo/feedback/floating-panel
---

# Floating Panel

Draggable bottom floating panel with multi-detent snap anchors and smooth momentum.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <ms-floating-panel v-if="showDefaultPanel">
    <view>
      <text>默认浮动面板</text>
      <text>默认停靠高度，上下拖动可自由切换档位</text>
    </view>
  </ms-floating-panel>
  <ms-floating-panel
    v-else
    ref="panelRef"
    v-model:height="panelHeight"
    v-model:anchor-index="anchorIndex"
    :anchors="activeAnchors"
    :content-draggable="!headerOnly"
    :disabled="panelDisabled"
    @height-change="onHeightChange"
    @drag-start="onDragStart"
    @drag-end="onDragEnd"
  >
    <template #header="slotProps">
      <view v-if="useCustomHeader">
        <view />
        <view>
          <ms-icon name="location" size="md" tone="primary" :pressable="false" />
          <text>附近服务网点（30）</text>
          <ms-tag size="sm" theme="primary" variant="light">
            {{ slotProps.expanded ? '已展开' : '档位 ' + (slotProps.anchorIndex + 1).toString() }}
          </ms-tag>
        </view>
      </view>
      <view v-else>
        <view />
        <view>
          <text>附近服务网点</text>
          <text>{{ showEmptyList ? '暂无匹配站点' : '共 ' + stationList.length.toString() + ' 处 · 上拉展开浏览' }}</text>
        </view>
      </view>
    </template>

    <view>
      <ms-empty v-if="showEmptyList" preset="search" size="sm" description="当前区域暂无可用服务网点" />
      <template v-else>
        <view v-for="item in stationList" :key="item.id">
          <view>
            <text>{{ item.name }}</text>
            <text>{{ item.address }}</text>
          </view>
          <text>{{ item.distance }}</text>
        </view>
      </template>
    </view>
  </ms-floating-panel>
</template>

<script setup lang="ts">
type StationItem = {
  id: number
  name: string
  address: string
  distance: string
}

const activeAnchors = ref<number[]>([110, 300, 520])

const headerOnly = ref<boolean>(false)

const panelDisabled = ref<boolean>(false)

const panelHeight = ref<number>(110)

const showDefaultPanel = ref<boolean>(false)

const showEmptyList = ref<boolean>(false)

const stationList = computed((): StationItem[] => {
  const districts = ['云栖园区', '科创东路', '滨江大道', '西溪中心', '文一西路', '钱江新城']
  const items: StationItem[] = []
  for (let i = 1; i <= 30; i++) {
    const dist = (i * 0.2 + 0.3).toFixed(1)
    const area = districts[(i - 1) % districts.length]
    items.push({
      id: i,
      name: '服务站点 #' + (i < 10 ? '0' + i.toString() : i.toString()),
      address: area + ' ' + (100 + i * 3).toString() + ' 号综合大厅',
      distance: dist + ' km',
    } as StationItem)
  }
  return items
})

const useCustomHeader = ref<boolean>(false)

function onHeightChange(payload: Record<string, any>) : void {
  console.log('onHeightChange')
}

function onDragStart(payload: Record<string, any>) : void {
  console.log('onDragStart')
}

function onDragEnd(payload: Record<string, any>) : void {
  console.log('onDragEnd')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| anchors | `number[]` | - | 停靠高度锚点数组（px）；为空时自动按视口高度生成三档 |
| height | `number` | - | 受控当前高度（px，支持 v-model:height）；<= 0 时落首档 |
| anchorIndex | `number` | - | 受控当前停靠档位下标（支持 v-model:anchorIndex） |
| duration | `number` | - | 松手吸档过渡时长（ms） |
| contentDraggable | `boolean` | - | 内容区是否可拖拽拉动面板；false 时仅顶部手柄/标题栏可拖 |
| disabled | `boolean` | - | 是否禁用手动拖拽（仍可程序化控制） |
| safeAreaInsetBottom | `boolean` | - | 是否自动计入底部安全区留白 |
| haptic | `boolean` | - | 吸档切档时是否触发原生轻触觉反馈 |
| zIndex | `number` | - | 固定定位层级 |
| title | `string` | - | 可选顶部标题（无 #header 插槽时在手柄下方展示） |
| customClass | `string` | - | 自定义根节点类名 |

## Events

| Event | Description |
| --- | --- |
| drag-end | Emitted on `drag-end` |
| drag-start | Emitted on `drag-start` |
| height-change | Emitted on `height-change` |
| update:anchorIndex | Emitted on `update:anchorIndex` |
| update:height | Emitted on `update:height` |

## Slots

| Slot | Description |
| --- | --- |
| default | Default content |
| header | Named slot `#header` |

## Methods

| Method | Description |
| --- | --- |
| collapse() | Exposed instance method `collapse` |
| expand() | Exposed instance method `expand` |
| setHeight() | Exposed instance method `setHeight` |
| snapTo() | Exposed instance method `snapTo` |
