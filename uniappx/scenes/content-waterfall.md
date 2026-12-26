---
title: 内容瀑布流
demo: pages/scene/content-waterfall
---

# 内容瀑布流

双列图文发现流模板，适合资讯、社区与商品推荐页，集成频道标签切换、下拉刷新、点赞反馈与触底加载。

## 组件组合

| 组件 | 标签 | 在本页的职责 |
| --- | --- | --- |
| [Tabs 选项卡](../components/tabs) | `ms-tabs` | 顶部可横向滚动的频道分类栏 |
| [Pull Refresh 下拉刷新](../components/pull-refresh) | `ms-pull-refresh` | 包裹主滚动区，同时承接下拉刷新与触底加载 |
| [Skeleton 骨架屏](../components/skeleton) | `ms-skeleton` | 频道切换或首次请求时的占位过渡 |
| [Empty 空状态](../components/empty) | `ms-empty` | 当前频道暂无内容时的兜底引导 |
| [Loading 加载](../components/loading) | `ms-loading` | 列表底部触底续载提示 |
| [Icon 图标](../components/icon) | `ms-icon` | 卡片点赞图标在空心与实心之间即时切换 |

## 交互要点

- 频道多于四个时给 `ms-tabs` 设 `:space-evenly="false"`，切换频道自动将当前项滚动居中。
- 使用 `ms-pull-refresh` 的 `fill` 属性撑满剩余视口高度，直接监听 `@scrolltolower` 触发分页续载。
- 点赞交互优先本地乐观更新并切换 `heart-3-line` / `heart-3-fill`，接口失败再回滚。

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
const items = ref<Record<string, any>[]>([
  { id: '1', title: '跨端移动组件设计实践', liked: false },
  { id: '2', title: '暗色主题表面层次与对比度', liked: true },
])

function toggleLike(item: Record<string, any>): void {
  item['liked'] = !(item['liked'] as boolean)
}

function onChannelChange(): void {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 300)
}

function onRefresh(): void {
  setTimeout(() => {
    refreshing.value = false
  }, 500)
}

function onLoadMore(): void {
  if (loadingMore.value) return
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

::: details 跨端与定制建议
- 双列不等高超长列表（超过 100 张卡片）可直接改用 [Waterfall 瀑布流](../components/waterfall) 组件，App 蒸汽端会自动直通原生 `<waterflow>` 回收渲染。
- 图片封面建议预先在接口中返回宽高比并固定封面高度，避免首屏加载时卡片跳动。
:::
