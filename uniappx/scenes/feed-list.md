---
title: 消息信息流
demo: pages/scene/feed-list
---

# 消息信息流

面向通知中心与待办收件箱的消息列表模板，串联实时搜索、未读筛选、互斥左滑操作与限时撤销反馈。

适合消息中心、审批提醒与客服会话列表；右侧手机可直接体验左滑归档、撤销恢复与骨架加载过渡。

## 组件组合

| 组件 | 标签 | 在本页的职责 |
| --- | --- | --- |
| [Navbar 顶栏](../components/navbar) | `ms-navbar` | 展示页面标题与一键全部已读入口 |
| [Search 搜索](../components/search) | `ms-search` | 实时按标题或摘要过滤会话列表 |
| [Segmented 分段](../components/segmented) | `ms-segmented` | 在「全部」与「未读」消息之间快速切换 |
| [Pull Refresh 下拉刷新](../components/pull-refresh) | `ms-pull-refresh` | 承载下拉同步、滚动收起菜单与触底续载 |
| [Swipe Cell 滑动单元格](../components/swipe-cell) | `ms-swipe-cell` | 单行左滑露出删除或已读操作，支持同行互斥 |
| [Badge 徽标](../components/badge) | `ms-badge` | 在行尾展示当前会话的未读条数 |
| [Snackbar 消息条](../components/snackbar) | `ms-snackbar` | 删除后底部弹出限时撤销条，点击无损还原 |
| [Skeleton 骨架屏](../components/skeleton) | `ms-skeleton` | 首次拉取列表时的平滑加载占位 |
| [Empty 空状态](../components/empty) | `ms-empty` | 搜索无命中或未读清零后的空态兜底 |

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
      :duration="4000"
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
const lastRemoved = ref<{ item: Record<string, any>; index: number } | null>(null)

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
  // 替换为真实下拉刷新接口
  setTimeout(() => {
    refreshing.value = false
  }, 500)
}

function onRemove(id: string): void {
  const index = list.value.findIndex((it) => it['id'] == id)
  if (index < 0) return
  lastRemoved.value = { item: list.value[index], index }
  openedId.value = ''
  list.value = list.value.filter((it) => it['id'] != id)
  showUndo.value = true
}

function onUndo(): void {
  if (lastRemoved.value != null) {
    const next = list.value.slice()
    next.splice(lastRemoved.value.index, 0, lastRemoved.value.item)
    list.value = next
    lastRemoved.value = null
  }
  showUndo.value = false
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

## 接入真实接口与状态管理

- 用 `openedId` 绑定每行 `:opened` 保持单行互斥；滚动时清空 `openedId`，自动收起已滑开的菜单行。
- 删除时缓存条目与原下标，在 `ms-snackbar` 超时关闭后再发真实删除请求，或点击撤销时直接原位插回。
- 配合分页接口时监听 `ms-pull-refresh` 的 `@scrolltolower`，用 `loadingMore` 锁防止触底重复请求。
- 从详情页读完消息返回时，在 `onPageShow` 中局部清零对应条目的 `unread`，避免整表闪白重刷。

::: details 跨端提示与避坑
- 长按单行需要「置顶 / 静音 / 标为未读」等多项操作时，搭配 [Action Sheet 动作面板](../components/action-sheet)。
- 历史消息超过 200 条时建议分页拉取，或换用 [Virtual List 虚拟列表](../components/virtual-list) 控制内存占用。
- `ms-pull-refresh` 开 `fill` 后外层须列方向占满高度，确保滚动区占满剩余视口。
:::
