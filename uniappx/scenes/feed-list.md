---
title: 消息信息流
demo: pages/scene/feed-list
---

# 消息信息流

面向通知中心与会话收件箱的消息列表模板，串联关键词搜索、未读筛选、下拉刷新、单行互斥左滑与撤销反馈。

## 组件组合

| 组件 | 标签 | 在本页的职责 |
| --- | --- | --- |
| [Navbar 顶栏](../components/navbar) | `ms-navbar` | 展示页面标题与一键全部已读入口 |
| [Search 搜索](../components/search) | `ms-search` | 实时按标题或摘要过滤会话 |
| [Segmented 分段](../components/segmented) | `ms-segmented` | 在「全部」与「未读」消息之间快速切换 |
| [Pull Refresh 下拉刷新](../components/pull-refresh) | `ms-pull-refresh` | 承载列表下拉同步与触底加载 |
| [Swipe Cell 滑动单元格](../components/swipe-cell) | `ms-swipe-cell` | 单行左滑露出归档或删除操作，支持同行互斥 |
| [Badge 徽标](../components/badge) | `ms-badge` | 在行尾展示当前会话未读条数 |
| [Snackbar 消息条](../components/snackbar) | `ms-snackbar` | 删除或归档后在底部提供限时撤销按钮 |
| [Skeleton 骨架屏](../components/skeleton) | `ms-skeleton` | 首次拉取列表时的加载占位 |
| [Empty 空状态](../components/empty) | `ms-empty` | 搜索无命中或未读清空后的空态提示 |

## 交互要点

- 用 `openedId` 绑定每行 `ms-swipe-cell` 的 `:opened`，打开新行时自动合拢上一行，避免多行同时展开。
- 删除消息前保留被删条目快照与原下标，配合 `ms-snackbar` 的撤销动作可无损恢复。
- 开始滚动列表时清空 `openedId`，收起已滑开的菜单行以保持列表整洁。

## 页面骨架

```vue
<template>
  <view :class="pageClass">
    <ms-navbar title="消息列表" :fixed="false" />
    <ms-search v-model="keyword" placeholder="搜索消息" />
    <ms-segmented v-model:value="filterIndex" :options="filters" block />

    <ms-pull-refresh
      v-model="refreshing"
      fill
      @refresh="onRefresh"
      @scroll="openedId = ''"
    >
      <ms-skeleton v-if="loading" :rows="4" />
      <ms-empty v-else-if="filtered.length == 0" description="暂无匹配消息" />
      <view v-else>
        <ms-swipe-cell
          v-for="item in filtered"
          :key="item['id']"
          :opened="openedId == item['id']"
          @open="openedId = item['id'] as string"
        >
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

    <ms-snackbar
      v-model:visible="showUndo"
      content="已删除消息"
      placement="bottom"
      action-text="撤销"
      @action="onUndo"
    />
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui'

const pageClass = computed((): string => msThemeClass('feed-page'))
const keyword = ref('')
const filterIndex = ref(0)
const filters = ['全部', '未读']
const loading = ref(false)
const refreshing = ref(false)
const openedId = ref('')
const showUndo = ref(false)
const lastRemoved = ref<Record<string, any> | null>(null)

const list = ref<Record<string, any>[]>([
  { id: '1', title: '系统通知', desc: '1.0.0 版本发布完成', unread: 2 },
  { id: '2', title: '审批提醒', desc: '有一条待处理的报销单', unread: 0 },
])

const filtered = computed((): Record<string, any>[] => {
  return list.value.filter((item) => {
    if (filterIndex.value == 1 && (item['unread'] as number) == 0) return false
    return keyword.value.length == 0 || (item['title'] as string).includes(keyword.value)
  })
})

function onRefresh(): void {
  setTimeout(() => {
    refreshing.value = false
  }, 500)
}

function onRemove(id: string): void {
  const found = list.value.find((it) => it['id'] == id) ?? null
  lastRemoved.value = found
  openedId.value = ''
  list.value = list.value.filter((it) => it['id'] != id)
  showUndo.value = true
}

function onUndo(): void {
  if (lastRemoved.value != null) {
    list.value = [lastRemoved.value].concat(list.value)
    lastRemoved.value = null
  }
  showUndo.value = false
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

::: details 跨端与定制建议
- 长按单行需要展开「置顶 / 标为已读 / 删除」等多项操作时，可搭配 [Action Sheet 动作面板](../components/action-sheet)。
- 列表超过 200 条会话时，建议改为分页拉取或结合 [Virtual List 虚拟列表](../components/virtual-list) 控制节点数。
:::
