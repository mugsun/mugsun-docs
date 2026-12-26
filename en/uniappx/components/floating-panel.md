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

const panelRef = ref<any>(null)
const activeAnchors = ref<number[]>([110, 300, 520])
const anchorIndex = ref<number>(0)
const headerOnly = ref<boolean>(false)
const panelDisabled = ref<boolean>(false)
const panelHeight = ref<number>(110)
const showDefaultPanel = ref<boolean>(false)
const showEmptyList = ref<boolean>(false)
const useCustomHeader = ref<boolean>(false)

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

function onHeightChange(payload: { height: number; anchorIndex: number; progress: number }): void {
  console.log('onHeightChange', payload)
}

function onDragStart(payload: { height: number }): void {
  console.log('onDragStart', payload)
}

function onDragEnd(payload: { height: number; anchorIndex: number }): void {
  console.log('onDragEnd', payload)
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- Inner scrolling stays locked at the lowest anchor so upward drags expand cleanly, then unlocks automatically at higher detents.
- Expanded states register with the global back stack: Android hardware back and Web `Escape` collapse the panel to its first anchor.
- On App and Web, active drag frames update `transform` directly without triggering per-frame reactive re-renders.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| anchors | `number[]` | `[]` | Snap heights in px (auto-sorted and deduplicated); generates 3 viewport detents (`100`, 48%, 80%) when empty |
| height | `number` | `0` | Controlled panel height in px (`v-model:height`); values `<= 0` fall back to the active `anchorIndex` |
| anchorIndex | `number` | `0` | Controlled detent index (`v-model:anchor-index`) |
| duration | `number` | `260` | Snap transition duration in milliseconds |
| contentDraggable | `boolean` | `true` | Allows dragging from the body area; set `false` to restrict dragging to the handle/header |
| disabled | `boolean` | `false` | Disables manual touch/mouse dragging while keeping programmatic methods active |
| safeAreaInsetBottom | `boolean` | `true` | Adds bottom safe-area inset padding |
| haptic | `boolean` | `true` | Triggers light haptic feedback when snapping to a new anchor |
| zIndex | `number` | `100` | Fixed positioning `z-index` |
| title | `string` | `''` | Optional header title shown beneath the drag handle when `#header` is not provided |
| customClass | `string` | `''` | Extra CSS class applied to the root panel |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| update:height | `(height: number)` | Emitted when the panel height syncs (rounded px) |
| update:anchorIndex | `(anchorIndex: number)` | Emitted when the active detent index changes |
| height-change | `(payload: { height: number; anchorIndex: number; progress: number })` | Emitted on snap or programmatic height updates; `progress` ranges from `0` to `1` |
| drag-start | `(payload: { height: number })` | Emitted once a vertical gesture passes the direction lock and begins dragging the panel |
| drag-end | `(payload: { height: number; anchorIndex: number })` | Emitted on release with the resolved target anchor height and index |

## Slots

| Slot | Description |
| --- | --- |
| default | Scrollable panel body with scoped props `{ height: number, anchorIndex: number, scrollable: boolean }` |
| header | Custom handle and header area with scoped props `{ height: number, anchorIndex: number, expanded: boolean }` |

## Methods

| Method | Description |
| --- | --- |
| `snapTo(index: number): void` | Animates the panel to the specified anchor index (clamped to valid bounds) |
| `setHeight(px: number, animated?: boolean): void` | Moves the panel to a clamped pixel height; `animated` defaults to `true` |
| `expand(): void` | Snaps to the highest anchor |
| `collapse(): void` | Snaps to the lowest anchor |
