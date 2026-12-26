---
title: 消息信息流
demo: pages/scene/feed-list
---

# 消息信息流

完整消息列表页模板，集成搜索过滤、分段筛选、下拉刷新、左滑操作与骨架空态。

## 用到的组件

- 顶部导航：[Navbar 导航栏](../components/navbar) · [Search 搜索](../components/search) · [Segmented 分段选择](../components/segmented)
- 列表交互：[Pull Refresh 下拉刷新](../components/pull-refresh) · [Swipe Cell 滑动单元格](../components/swipe-cell) · [Badge 徽标](../components/badge)
- 反馈与状态：[Action Sheet 动作面板](../components/action-sheet) · [Snackbar 消息条](../components/snackbar) · [Skeleton 骨架屏](../components/skeleton) · [Empty 空状态](../components/empty) · [Loading 加载](../components/loading)

## 核心要点

- 顶部组合 `ms-navbar` + `ms-search` + `ms-segmented`，支持实时关键词过滤与「全部 / 未读」切换。
- 列表行包裹 `ms-swipe-cell` 实现左滑已读/删除，删除后通过 `ms-snackbar` 提供撤销操作。
- 首次加载展示 `ms-skeleton`，筛选无结果时平滑切换为 `ms-empty`。

## 页面骨架

```vue
<template>
  <view :class="pageClass">
    <ms-navbar title="消息列表" />
    <ms-search v-model="keyword" placeholder="搜索消息" />
    <ms-segmented v-model="filter" :options="filters" />

    <ms-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <ms-skeleton v-if="loading" :rows="4" />
      <ms-empty v-else-if="filtered.length == 0" description="暂无匹配消息" />
      <view v-else>
        <ms-swipe-cell v-for="item in filtered" :key="item['id']">
          <ms-cell :title="item['title']" :description="item['desc']">
            <template #note>
              <ms-badge v-if="(item['unread'] as number) > 0" :count="item['unread']" />
            </template>
          </ms-cell>
          <template #actions>
            <ms-button theme="danger" @click="onRemove(item['id'] as string)">删除</ms-button>
          </template>
        </ms-swipe-cell>
      </view>
    </ms-pull-refresh>

    <ms-snackbar v-model:visible="showUndo" content="已删除消息" action-text="撤销" @action="onUndo" />
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui/common/theme'

const pageClass = computed((): string => msThemeClass('feed-page'))
const keyword = ref('')
const filter = ref('all')
const filters: Record<string, any>[] = [
  { label: '全部', value: 'all' },
  { label: '未读', value: 'unread' },
]
const loading = ref(false)
const refreshing = ref(false)
const showUndo = ref(false)
const list = ref<Record<string, any>[]>([
  { id: '1', title: '系统通知', desc: '版本发布完成', unread: 2 },
  { id: '2', title: '审批提醒', desc: '有一条待处理申请', unread: 0 },
])

const filtered = computed((): Record<string, any>[] => {
  return list.value.filter((item) => {
    if (filter.value == 'unread' && (item['unread'] as number) == 0) return false
    return keyword.value.length == 0 || (item['title'] as string).includes(keyword.value)
  })
})

function onRefresh(): void {
  setTimeout(() => {
    refreshing.value = false
  }, 500)
}

function onRemove(id: string): void {
  list.value = list.value.filter((it) => it['id'] != id)
  showUndo.value = true
}

function onUndo(): void {
  showUndo.value = false
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```
