---
title: Floating Panel 浮动面板
demo: pages/demo/feedback/floating-panel
---

# Floating Panel 浮动面板

支持多档停靠高度与跟手拖拽吸附的底部可伸缩浮动面板。

## 基础用法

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

## 使用要点

- 最低停靠档自动锁定内部滚动以便上拉展开，升档后自动开放列表滚动。
- 展开态已接入全局返回栈：Android 返回键与 Web `Escape` 会先收起至首档。
- 非小程序端拖拽时直写 `transform`，避免高频触发组件重渲染。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| anchors | `number[]` | `[]` | 停靠高度锚点数组（px，自动升序去重）；为空时按视口高度自动生成三档（`100`、48%、80%） |
| height | `number` | `0` | 受控当前高度（px，支持 `v-model:height`）；`<= 0` 时落至 `anchorIndex` 对应锚点 |
| anchorIndex | `number` | `0` | 受控当前停靠档位下标（支持 `v-model:anchor-index`） |
| duration | `number` | `260` | 松手吸档或程序切换时的过渡时长（ms） |
| contentDraggable | `boolean` | `true` | 内容区是否可拖拽拉动面板；设为 `false` 时仅顶部手柄与标题栏可拖 |
| disabled | `boolean` | `false` | 是否禁用手动拖拽（仍可通过暴露方法程序切换） |
| safeAreaInsetBottom | `boolean` | `true` | 是否自动计入底部安全区留白 |
| haptic | `boolean` | `true` | 吸档切档时是否触发轻触觉反馈 |
| zIndex | `number` | `100` | 固定定位层级 `z-index` |
| title | `string` | `''` | 可选顶部标题（未传入 `#header` 插槽时在手柄下方展示） |
| customClass | `string` | `''` | 自定义根节点类名 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:height | `(height: number)` | 面板高度同步更新时触发（px） |
| update:anchorIndex | `(anchorIndex: number)` | 当前停靠档位下标变化时触发 |
| height-change | `(payload: { height: number; anchorIndex: number; progress: number })` | 高度或档位同步变化时触发，`progress` 为 `0`–`1` 展开进度 |
| drag-start | `(payload: { height: number })` | 垂直拖动突破方向锁开始移动面板时触发 |
| drag-end | `(payload: { height: number; anchorIndex: number })` | 松手完成目标锚点判定并开始吸档时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 面板内部可滚动内容，作用域参数 `{ height: number, anchorIndex: number, scrollable: boolean }` |
| header | 自定义顶部拖拽手柄与标题栏，作用域参数 `{ height: number, anchorIndex: number, expanded: boolean }` |

## 方法

| 方法 | 说明 |
| --- | --- |
| `snapTo(index: number): void` | 带过渡动画吸附至指定下标锚点（越界自动钳位） |
| `setHeight(px: number, animated?: boolean): void` | 设置面板高度（px，钳位在首尾锚点之间），`animated` 默认 `true` |
| `expand(): void` | 展开至最高停靠档位 |
| `collapse(): void` | 收起至最低停靠档位 |
