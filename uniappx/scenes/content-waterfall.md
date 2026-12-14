---
title: 内容瀑布流
demo: pages/scene/content-waterfall
---

# 内容瀑布流

双列图文发现流模板，支持分类标签切换、下拉刷新、点赞切换、骨架屏与触底加载。

## 用到的组件

- [Tabs 标签页](../components/tabs) · [Pull Refresh 下拉刷新](../components/pull-refresh) · [Skeleton 骨架屏](../components/skeleton)
- [Loading 加载](../components/loading) · [Empty 空状态](../components/empty) · [Icon 图标](../components/icon)

## 核心要点

- 顶部 `ms-tabs` 切换内容频道，切换时先展示骨架屏再渲染双列不等高卡片。
- 卡片点赞图标使用 `heart` / `heart-fill` 线性与实心一对 Remix 图标，点击即时反馈。
- 支持 `ms-pull-refresh` 下拉刷新与底部 `ms-loading` / `ms-empty` 触底续载。

## 页面骨架

```vue
<template>
  <view :class="pageClass">
    <ms-tabs v-model="activeTab" :items="channels" />

    <ms-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <ms-skeleton v-if="loading" :rows="4" />
      <ms-empty v-else-if="items.length == 0" description="暂无推荐内容" />
      <view v-else class="waterfall-cols">
        <view v-for="item in items" :key="item['id']" class="waterfall-card">
          <text class="waterfall-title">{{ item['title'] }}</text>
          <ms-icon
            :name="(item['liked'] as boolean) ? 'heart-fill' : 'heart'"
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
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui/common/theme'

const pageClass = computed((): string => msThemeClass('waterfall-page'))
const activeTab = ref('recommend')
const channels: Record<string, any>[] = [
  { label: '推荐', value: 'recommend' },
  { label: '设计', value: 'design' },
  { label: '技术', value: 'tech' },
]
const refreshing = ref(false)
const loading = ref(false)
const loadingMore = ref(false)
const items = ref<Record<string, any>[]>([
  { id: '1', title: '极简移动组件设计实践', liked: false },
  { id: '2', title: '深色主题色彩与对比度指南', liked: true },
])

function toggleLike(item: Record<string, any>): void {
  item['liked'] = !(item['liked'] as boolean)
}

function onRefresh(): void {
  setTimeout(() => {
    refreshing.value = false
  }, 500)
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```
