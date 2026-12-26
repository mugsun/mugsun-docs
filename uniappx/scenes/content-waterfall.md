---
title: 内容瀑布流
demo: pages/scene/content-waterfall
---

# 内容瀑布流

双列图文发现流模板，整合可横向居中滚动的频道标签、下拉刷新、乐观点赞与触底分页加载。

适合资讯发现页、商品推荐流与社区内容广场；右侧手机可直接切换频道、下拉刷新与点选红心点赞。

## 组件组合

| 组件 | 标签 | 在本页的职责 |
| --- | --- | --- |
| [Tabs 选项卡](../components/tabs) | `ms-tabs` | 顶部可横向滚动并自动居中的频道栏 |
| [Pull Refresh 下拉刷新](../components/pull-refresh) | `ms-pull-refresh` | 撑满剩余视口高度，统一承接下拉刷新与触底续载 |
| [Skeleton 骨架屏](../components/skeleton) | `ms-skeleton` | 首次进入或切换频道拉取数据时的占位过渡 |
| [Empty 空状态](../components/empty) | `ms-empty` | 当前频道暂无推荐内容时的空态提示 |
| [Loading 加载](../components/loading) | `ms-loading` | 列表底部触底分页时的加载状态条 |
| [Icon 图标](../components/icon) | `ms-icon` | 卡片点赞图标在空心与实心之间即时反馈 |

## 页面骨架

```vue
<template>
  <view :class="pageClass">
    <ms-tabs
      v-model:value="activeTab"
      :items="channels"
      :space-evenly="false"
      @change="onChannelChange"
    />

    <ms-pull-refresh
      v-model="refreshing"
      fill
      @refresh="onRefresh"
      @scrolltolower="onLoadMore"
    >
      <ms-skeleton v-if="loading" :rows="4" />
      <ms-empty v-else-if="items.length == 0" description="暂无推荐内容" />
      <view v-else class="waterfall-cols">
        <view v-for="item in items" :key="item['id']" class="waterfall-card">
          <text class="waterfall-title">{{ item['title'] }}</text>
          <ms-icon
            :name="(item['liked'] as boolean) ? 'heart-3-fill' : 'heart-3-line'"
            :tone="(item['liked'] as boolean) ? 'danger' : 'secondary'"
            size="sm"
            @click="toggleLike(item)"
          />
        </view>
      </view>
      <ms-loading v-if="loadingMore" layout="horizontal" text="加载更多…" />
    </ms-pull-refresh>
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui'

const pageClass = computed((): string => msThemeClass('waterfall-page'))
const activeTab = ref(0)
const channels: Record<string, any>[] = [
  { label: '推荐' },
  { label: '设计' },
  { label: '工程' },
  { label: '移动端' },
  { label: '性能' },
]
const refreshing = ref(false)
const loading = ref(false)
const loadingMore = ref(false)
const finished = ref(false)
let fetchSeq = 0

const items = ref<Record<string, any>[]>([
  { id: '1', title: '跨端移动组件设计实践', liked: false },
  { id: '2', title: '暗色主题表面层次与对比度', liked: true },
])

function toggleLike(item: Record<string, any>): void {
  const prev = item['liked'] as boolean
  item['liked'] = !prev
  // 调用点赞接口；若失败回滚 item['liked'] = prev
}

function onChannelChange(): void {
  const seq = ++fetchSeq
  loading.value = true
  finished.value = false
  setTimeout(() => {
    if (seq != fetchSeq) return
    loading.value = false
  }, 300)
}

function onRefresh(): void {
  finished.value = false
  setTimeout(() => {
    refreshing.value = false
  }, 500)
}

function onLoadMore(): void {
  if (loadingMore.value || finished.value) return
  loadingMore.value = true
  setTimeout(() => {
    loadingMore.value = false
  }, 500)
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

## 接入真实接口与状态管理

- 快速连切多个频道时用单调序号 `fetchSeq` 丢弃过期的旧频道返回，防止旧数据覆盖新频道。
- 点赞交互先做本地乐观更新（切换 `heart-3-line` / `heart-3-fill`），仅在接口返回异常时回滚原态。
- 触底加载同时检查 `loadingMore` 与 `finished`，最后一页无更多数据时置 `finished = true` 停止请求。
- 页面切换暗色主题后由根节点 `msThemeClass()` 与 `syncMsNavBar()` 自动同步卡片与顶栏表面色。

::: details 跨端提示与避坑
- 单频道超过 100 张不等高图文卡时，建议换用 [Waterfall 瀑布流](../components/waterfall) 组件，App 蒸汽端会自动直通原生 `<waterflow>` 回收渲染。
- 列表接口建议预先下发图片宽高比并固定封面容器高度，防止图片加载完成后引起整列卡片跳动。
- `ms-tabs` 超过四个频道务必设 `:space-evenly="false"`，切换时才会自动将选中项滚动居中。
:::
