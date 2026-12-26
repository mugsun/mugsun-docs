---
title: 搜索页
demo: pages/scene/nav-search-header
---

# 搜索页

吸顶搜索头模板，包含历史搜索记录、热门标签推荐、结果分类过滤与一键清空确认。

## 用到的组件

- [Navbar 导航栏](../components/navbar) · [Search 搜索](../components/search) · [Segmented 分段选择](../components/segmented)
- [Tag 标签](../components/tag) · [Skeleton 骨架屏](../components/skeleton) · [Empty 空状态](../components/empty) · [Modal 对话框](../components/modal) · [Icon 图标](../components/icon)

## 核心要点

- 顶部 `ms-search` 配右侧「取消」操作按钮，提交关键词自动写入历史记录并切入结果态。
- 历史记录与热门搜索用 `ms-tag` 胶囊排列，点击「清空历史」弹 `ms-modal` 二次确认。
- 搜索结果区支持 `ms-segmented` 分类筛选、加载骨架屏与无结果 `ms-empty` 占位。

## 页面骨架

```vue
<template>
  <view :class="pageClass">
    <ms-navbar title="搜索" />
    <ms-search
      v-model="keyword"
      action="取消"
      placeholder="输入关键词搜索"
      @confirm="onSearch"
      @action="onCancel"
    />

    <view v-if="!searched">
      <ms-tag v-for="word in history" :key="word" variant="light" @click="pickWord(word)">
        {{ word }}
      </ms-tag>
    </view>
    <view v-else>
      <ms-segmented v-model="scope" :options="scopes" />
      <ms-skeleton v-if="loading" :rows="3" />
      <ms-empty v-else-if="results.length == 0" icon="search" description="未找到相关内容" />
    </view>

    <ms-modal
      v-model:visible="showClear"
      title="清空历史记录？"
      content="清空后无法恢复。"
      theme="danger"
      show-cancel
      @confirm="clearHistory"
    />
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui/common/theme'

const pageClass = computed((): string => msThemeClass('search-page'))
const keyword = ref('')
const searched = ref(false)
const loading = ref(false)
const showClear = ref(false)
const scope = ref('all')
const scopes: Record<string, any>[] = [
  { label: '综合', value: 'all' },
  { label: '文章', value: 'post' },
]
const history = ref(['uni-app x', '深色主题', '表单校验'] as string[])
const results = ref([] as Record<string, any>[])

function onSearch(val: string): void {
  if (val.trim().length == 0) return
  searched.value = true
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 400)
}

function pickWord(word: string): void {
  keyword.value = word
  onSearch(word)
}

function onCancel(): void {
  keyword.value = ''
  searched.value = false
}

function clearHistory(): void {
  history.value = [] as string[]
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```
