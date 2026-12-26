---
title: Virtual List 虚拟列表
demo: pages/demo/display/virtual-list
---

# Virtual List 虚拟列表

固定行高的虚拟长列表，只挂载视口与缓冲行，支持自适应容器高、持久吸顶 `#sticky` 与十万行高度压缩。

需要几百到数万行单列高速滚动时用 `ms-virtual-list`；多列排序与冻结列改用 [Table 表格](./table)。

## 基础用法

右侧手机运行三个真实场景：200 条基础列表、5,000 条快速跳转与带 `#top` / `#sticky` 吸顶筛选栏的工单列表：

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础虚拟列表（200 条） -->
  <ms-virtual-list
    :items="baseItems"
    :item-height="60"
    :visible-count="4"
    :show-scrollbar="showScrollbar"
    @item-click="onItemClick"
    @range-change="onRangeChange"
  />
  <!-- 长列表跳转与缓冲（{{ bigItems.length }} 条） -->
  <ms-virtual-list
    ref="bigList"
    :items="bigItems"
    :item-height="60"
    :visible-count="4"
    :buffer="4"
    @item-click="onItemClick"
    @range-change="onBigRangeChange"
    @scroll="onBigScroll"
  />
  <!-- 自适应容器高与吸顶头部 -->
  <ms-virtual-list
    ref="stickyList"
    :items="stickyItems"
    :item-height="56"
    :fit-container="true"
    @item-click="onItemClick"
  >
    <template #top>
      <view>
        <text>本月工单汇总（共 {{ stickyItems.length }} 条）</text>
        <text>向上滑动后下方筛选条自动吸顶</text>
      </view>
    </template>
    <template #sticky="{ pinned }">
      <view :class="pinned ? 'demo-vl-sticky demo-vl-sticky--pinned' : 'demo-vl-sticky'">
        <text>{{ pinned ? '已吸顶 · 筛选条件' : '流内 · 筛选条件' }}</text>
        <ms-tag size="sm" variant="light" :theme="pinned ? 'primary' : 'default'">
          {{ pinned ? '固定中' : '跟随滚动' }}
        </ms-tag>
      </view>
    </template>
  </ms-virtual-list>
</template>

<script setup lang="ts">
const baseItems = ref<Record<string, any>[]>(buildItems(200, '订单', 1))

const bigItems = ref<Record<string, any>[]>(buildItems(5000, '库存', 1))

const showScrollbar = ref<boolean>(false)

const stickyItems = ref<Record<string, any>[]>(buildItems(120, '工单', 1))

function onItemClick(key: string, index: number) : void {
  console.log('onItemClick')
}

function onRangeChange(start: number, end: number) : void {
  console.log('onRangeChange')
}

function onBigRangeChange(start: number, end: number) : void {
  console.log('onBigRangeChange')
}

function onBigScroll(payload: Record<string, any>) : void {
  console.log('onBigScroll')
}
</script>
```
<!-- demo-snippets:end -->

## 下拉刷新与自定义行插槽

开启 `fit-container` 占满容器高，配 `refresher-enabled` 与默认作用域插槽即可做分页列表：

```vue
<template>
  <ms-virtual-list
    ref="listRef"
    :items="rows"
    :item-height="64"
    fit-container
    refresher-enabled
    :refresher-triggered="refreshing"
    show-load-more
    :loading="loading"
    :finished="finished"
    @refresherrefresh="onRefresh"
    @scrolltolower="onLoadMore"
  >
    <template #default="{ data, startIndex }">
      <view v-for="(item, idx) in data" :key="item['id']" class="custom-row">
        <text>#{{ startIndex + idx + 1 }} {{ item['title'] }}</text>
      </view>
    </template>
  </ms-virtual-list>
</template>

<script setup lang="ts">
const listRef = ref<MsVirtualListComponentPublicInstance | null>(null)
const rows = ref<Record<string, any>[]>([])
const refreshing = ref(false)
const loading = ref(false)
const finished = ref(false)

function onRefresh(): void {
  refreshing.value = true
  setTimeout(() => {
    refreshing.value = false
  }, 500)
}

function onLoadMore(): void {
  if (loading.value || finished.value) return
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 500)
}
</script>
```

::: details 跨端提示与避坑
- `#sticky` 用单一持久节点位移，跨阈值不重建且保留焦点；空态仍保留 `#top` 与 `#sticky`。
- 列表总高超过 `1,500,000px`（如 10 万行）时自动启用虚拟高度压缩，突破浏览器与原生单元素高度限制。
- App 端预铺至少 24 行跑道并在快滑时动态前瞻 36 行；鸿蒙端内置渐进追加窗口，规避 ArkUI `scroll-view` 动态改顶部占位导致的白屏。
- 开启 `fit-container` 时父容器须有明确高度；改 `#top` 高度后调 `refreshSize()` 重测。
- 使用默认作用域插槽自定义行后，每行高度必须严格等于 `item-height`，且点击事件需由自定义行自行绑定。
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| items | `Record<string, any>[]` | `[]` | 列表数据数组 |
| itemHeight | `number` | `56` | 固定行高（px） |
| visibleCount | `number` | `5` | 未开启 `fitContainer` 时的可视行数（视口高 = `visibleCount * itemHeight`） |
| buffer | `number` | `8` | 可视区外基础缓冲行数（App 端自动不低于 24 行） |
| virtual | `boolean` | `true` | 是否开启虚拟窗口裁剪，`false` 时渲染全部行 |
| titleKey | `string` | `'title'` | 默认行标题字段名 |
| descKey | `string` | `'desc'` | 默认行副标题字段名 |
| keyField | `string` | `'id'` | 行唯一主键字段名 |
| emptyText | `string` | `'暂无数据'` | 空态默认文案 |
| loading | `boolean` | `false` | 触底加载中（为 `true` 时抑制重复 `scrolltolower`） |
| finished | `boolean` | `false` | 是否全部加载完成（为 `true` 时不再触发 `scrolltolower`） |
| loadingText | `string` | `'加载中…'` | 底部加载中文案 |
| finishedText | `string` | `'没有更多了'` | 底部无更多文案 |
| lowerThreshold | `number` | `50` | 距底多少 px 触发 `scrolltolower` |
| showLoadMore | `boolean` | `false` | 是否在列表末尾展示加载或完成状态栏 |
| fitContainer | `boolean` | `false` | 按父容器实测高度自适应视口（需父容器定高） |
| showScrollbar | `boolean` | `false` | 是否显示原生滚动条 |
| refresherEnabled | `boolean` | `false` | 是否开启下拉刷新 |
| refresherTriggered | `boolean` | `false` | 下拉刷新受控状态 |
| refresherColor | `string` | `''` | Android 下拉刷新指示器颜色（默认跟随品牌主色） |
| haptic | `boolean` | `true` | 默认行点击轻触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| item-click | `(key: string, index: number)` | 点击默认行时触发（自定义默认插槽后不触发） |
| range-change | `(start: number, end: number)` | 渲染起止下标变化时触发 |
| scroll | `(payload: { scrollTop: number, direction: 'up' \| 'down' })` | 滚动节流回调 |
| scrolltolower | — | 滚动触底时触发（内置 320ms 防抖锁） |
| refresherrefresh | — | 触发下拉刷新时回调 |

## 插槽

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | `{ data, startIndex, endIndex }` | 自定义可视窗口内的行渲染 |
| top | — | 列表顶部头图或汇总区（空态仍保留） |
| sticky | `{ pinned: boolean }` | 滚过 `#top` 后自动吸顶的持久筛选条（空态仍保留） |
| bottom | — | 列表最底部附加区域 |
| empty | — | 自定义空数据占位内容 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `scrollToIndex(index: number)` | 滚动定位到指定下标行 |
| `resetScroll()` | 立即回到列表顶部 |
| `getRange(): { start: number, end: number }` | 返回当前渲染窗口的起止下标 |
| `refreshSize()` | 重新测量视口、`#top`、`#sticky` 与 `#bottom` 高度 |
