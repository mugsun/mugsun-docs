---
title: List Page
demo: pages/demo/display/list-page
---

# List Page

All-in-one paginated list combining pull-refresh, load-more, skeleton, and error retry.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <ms-list-page
    ref="listRef"
    :data="rows"
    @load="onLoadPage"
  >
    <template #top>
      <view>
        <view>
          <text>{{ listLocale == 'en-US' ? 'Paginated List' : '分页列表容器' }}</text>
          <view>
            <text>ms-list-page</text>
          </view>
          <view>
            <ms-button size="xs" variant="outline" @click="toggleListLocale">
              {{ listLocale == 'en-US' ? '中文' : 'EN' }}
            </ms-button>
          </view>
        </view>
        <text>
          {{ listLocale == 'en-US' ? 'Pull to refresh, infinite scroll, skeleton, empty & retry states.' : '下拉刷新、触底加载、骨架空态与错误重试一站集成。' }}
        </text>
      </view>
      <view>
        <view>
          <view>
            <ms-button size="sm" theme="primary" @click="onReload">
              {{ listLocale == 'en-US' ? 'Refresh' : '刷新' }}
            </ms-button>
          </view>
          <view>
            <ms-button size="sm" variant="outline" @click="onSimulateEmpty">
              {{ listLocale == 'en-US' ? 'Empty' : '空态' }}
            </ms-button>
          </view>
          <view>
            <ms-button size="sm" variant="outline" @click="onSimulateError">
              {{ listLocale == 'en-US' ? 'Error' : '失败' }}
            </ms-button>
          </view>
          <view>
            <ms-button size="sm" variant="outline" @click="onScrollTop">
              {{ listLocale == 'en-US' ? 'Top' : '回顶' }}
            </ms-button>
          </view>
        </view>
      </view>
    </template>

    <template #empty>
      <ms-empty
        status="empty"
        :title="listLocale == 'en-US' ? 'No matching records' : '没有匹配记录'"
        :description="listLocale == 'en-US' ? 'Tap below to restore sample rows' : '点击下方按钮可恢复示例数据'"
      >
        <template #action>
          <ms-button size="sm" theme="primary" @click="onReload">
            {{ listLocale == 'en-US' ? 'Restore' : '恢复数据' }}
          </ms-button>
        </template>
      </ms-empty>
    </template>

    <template #item="{ item }">
      <view>
        <view>
          <text>{{ item.title }}</text>
          <text>{{ item.meta }}</text>
        </view>
      </view>
    </template>
  </ms-list-page>
</template>

<script setup lang="ts">
type DemoRow = {
  id: string
  title: string
  meta: string
}

const listLocale = ref<'zh-CN' | 'en-US'>('zh-CN')

const rows = ref<DemoRow[]>([] as DemoRow[])

function onLoadPage(page: number, pageSize: number) : void {
  console.log('onLoadPage')
}

function toggleListLocale() : void {
  console.log('toggleListLocale')
}

function onReload() : void {
  console.log('onReload')
}

function onSimulateEmpty() : void {
  console.log('onSimulateEmpty')
}

function onSimulateError() : void {
  console.log('onSimulateError')
}

function onScrollTop() : void {
  console.log('onScrollTop')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| pageSize | `number` | - | 每页条数 |
| autoLoad | `boolean` | - | 挂载后是否自动触发第 1 页加载 |
| refresherEnabled | `boolean` | - | 是否启用下拉刷新 |
| refresherColor | `string` | - | Android 蒸汽下拉刷新指示器颜色（留空自动跟随当前品牌主色） |
| itemCount | `number` | - | 当前数据条数（用于判断是否展示空态/首屏骨架） |
| data | `any[]` | - | 列表数据源（配合 #item 插槽自动跨端包裹 &lt;list-item&gt;/&lt;view&gt;） |
| keyField | `string` | - | #item 插槽项主键字段名 |
| typeKey | `string` | - | #item 插槽项复用类型字段名（App 端 &lt;list-item :type&gt;） |
| emptyTitle | `string` | - | 空态主文案 |
| emptyDescription | `string` | - | 空态说明 |
| errorTitle | `string` | - | 错误态文案 |
| moreText | `string` | - | 底部可加载更多提示文案 |
| loadingText | `string` | - | 底部加载中文案 |
| finishedText | `string` | - | 底部已全部加载文案 |
| errorMoreText | `string` | - | 底部加载失败文案 |
| lowerThreshold | `number` | - | 距底触发触底加载的阈值（px） |
| showScrollbar | `boolean` | - | 是否显示滚动条 |
| scrollWithAnimation | `boolean` | - | 回顶与滚动定位是否带平滑过渡 |
| bounces | `boolean` | - | App 端是否开启弹性回弹 |
| safeAreaInsetBottom | `boolean` | - | 是否预留底部安全区 |
| haptic | `boolean` | - | 下拉刷新、点击加载更多/重试、回顶时是否触发轻触觉 |
| scrollAnchoring | `boolean` | - | App 蒸汽模式是否开启顶部追加内容滚动锚定（5.25+） |
| scrollbarDraggable | `boolean` | - | Android 蒸汽模式是否允许拖拽滚动条快速定位（5.26+） |
| customClass | `string` | - | 外部自定义类名 |

## Events

| Event | Description |
| --- | --- |
| load | Emitted on `load` |
| scroll | Emitted on `scroll` |
| scrollend | Emitted on `scrollend` |

## Slots

| Slot | Description |
| --- | --- |
| bottom | Named slot `#bottom` |
| default | Default content |
| empty | Named slot `#empty` |
| error | Named slot `#error` |
| item | Named slot `#item` |
| loading | Named slot `#loading` |
| top | Named slot `#top` |

## Methods

| Method | Description |
| --- | --- |
| complete() | Exposed instance method `complete` |
| fail() | Exposed instance method `fail` |
| getStatus() | Exposed instance method `getStatus` |
| reload() | Exposed instance method `reload` |
| scrollToTop() | Exposed instance method `scrollToTop` |
