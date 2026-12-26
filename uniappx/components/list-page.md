---
title: List Page 分页列表
demo: pages/demo/display/list-page
---

# List Page 分页列表

集成下拉刷新、触底加载、骨架屏与空错重试的一体化列表容器。

## 基础用法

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

type ListPageLoadHelpers = {
  seq: number
  done: (hasMore: boolean) => void
  fail: () => void
}

const listRef = ref<any>(null)
const listLocale = ref<'zh-CN' | 'en-US'>('zh-CN')
const rows = ref<DemoRow[]>([] as DemoRow[])

function onLoadPage(page: number, pageSize: number, helpers: ListPageLoadHelpers): void {
  console.log('onLoadPage', page, pageSize)
  helpers.done(false)
}

function toggleListLocale(): void {
  listLocale.value = listLocale.value == 'en-US' ? 'zh-CN' : 'en-US'
}

function onReload(): void {
  listRef.value?.reload?.(true)
}

function onSimulateEmpty(): void {
  rows.value = []
}

function onSimulateError(): void {
  listRef.value?.fail?.()
}

function onScrollTop(): void {
  listRef.value?.scrollToTop?.()
}
</script>
```
<!-- demo-snippets:end -->

## 使用要点

- 推荐搭配 `:data` 与 `#item` 插槽，App 端自动复用 `<list-item>` 且零条件编译。
- 在 `load` 回调中调用 `helpers.done(hasMore)` 或 `helpers.fail()` 可防竞态。
- 使用默认插槽自定义列表时，需同步传入 `itemCount` 以便判断空态与首屏骨架。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| pageSize | `number` | `20` | 每页请求条数，作为 `load` 事件第二参数透传 |
| autoLoad | `boolean` | `true` | 挂载后是否自动触发第 `1` 页加载 |
| refresherEnabled | `boolean` | `true` | 是否启用下拉刷新 |
| refresherColor | `string` | `''` | Android 端下拉刷新指示器颜色；留空自动跟随当前品牌主色 |
| itemCount | `number` | `-1` | 当前数据条数（默认插槽模式用于判断空态与首屏骨架；`< 0` 时自动取 `data.length`） |
| data | `any[]` | `[]` | 列表数据源，配合 `#item` 插槽跨端自动包裹 `<list-item>` 或 `<view>` |
| keyField | `string` | `'id'` | `#item` 模式下列表项主键字段名 |
| typeKey | `string` | `''` | `#item` 模式下项复用类型字段名，映射到 App 端 `<list-item :type>` |
| emptyTitle | `string` | `'暂无数据'` | 空态主文案（未自定义时自动本地化） |
| emptyDescription | `string` | `''` | 空态补充说明 |
| errorTitle | `string` | `'加载失败，请重试'` | 首屏错误态主文案（未自定义时自动本地化） |
| moreText | `string` | `'加载更多'` | 底部可点击加载更多提示文案 |
| loadingText | `string` | `'正在加载…'` | 底部加载中文案 |
| finishedText | `string` | `'没有更多了'` | 底部已全部加载文案 |
| errorMoreText | `string` | `'加载失败，点击重试'` | 底部加载更多失败提示文案 |
| lowerThreshold | `number` | `60` | 距底部触发触底加载的阈值（px） |
| showScrollbar | `boolean` | `false` | 是否显示滚动条 |
| scrollWithAnimation | `boolean` | `true` | 回顶滚动是否带平滑过渡（尊重系统减少动效设置） |
| bounces | `boolean \| undefined` | `undefined` | App 端是否开启弹性回弹；未传时跟随 `refresherEnabled` |
| safeAreaInsetBottom | `boolean` | `true` | 是否在底栏下方预留底部安全区 |
| haptic | `boolean` | `true` | 下拉刷新、点击加载更多重试与回顶时是否触发轻触觉 |
| scrollAnchoring | `boolean` | `false` | App 端是否开启顶部追加内容时的滚动锚定 |
| scrollbarDraggable | `boolean` | `false` | Android 端是否允许拖拽滚动条快速定位 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| load | `(page: number, pageSize: number, helpers: { seq: number; done: (hasMore: boolean) => void; fail: () => void })` | 首屏、刷新、触底加载或重试时触发；通过 `helpers.done` / `helpers.fail` 完结并自动防竞态 |
| scroll | `(event: UniScrollEvent)` | 列表滚动时触发（App 端仅在绑定 `@scroll` 时按需监听） |
| scrollend | `(event: UniScrollEvent)` | 滚动停止时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 自定义列表主体（未提供 `#item` 时生效；需配合 `itemCount`） |
| item | 跨端列表项作用域插槽，自动包裹 App `<list-item>` 与其他端 `<view>`，参数 `{ item: any, index: number }` |
| top | 固定在滚动区域上方的头部区域（如搜索框、筛选栏） |
| bottom | 固定在滚动区域下方、安全区上方的底部区域 |
| loading | 首屏加载态自定义骨架内容 |
| empty | 空数据态自定义内容，作用域参数 `{ reload: (force?: boolean) => void }` |
| error | 首屏加载失败自定义内容，作用域参数 `{ reload: (force?: boolean) => void }` |

## 方法

| 方法 | 说明 |
| --- | --- |
| `reload(force?: boolean): void` | 从第 `1` 页重新加载；`force` 默认 `true`，可抢占旧请求并丢弃过期回调 |
| `complete(hasMore: boolean, seq?: number): void` | 标记当前加载成功并结束刷新态；`hasMore` 为 `false` 时切至 `finished` |
| `fail(seq?: number): void` | 标记当前加载失败并展示错误重试态，可选传入 `seq` 防并发竞态 |
| `scrollToTop(): void` | 将列表滚动回到顶部 |
| `getStatus(): 'idle' \| 'loading' \| 'finished' \| 'error'` | 返回当前分页加载状态 |
