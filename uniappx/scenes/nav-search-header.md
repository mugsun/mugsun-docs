---
title: 搜索页
demo: pages/scene/nav-search-header
---

# 搜索页

吸顶搜索头与结果页模板，整合历史搜索记录、热门标签、结果排序分段、骨架过渡与清空历史确认。

## 组件组合

| 组件 | 标签 | 在本页的职责 |
| --- | --- | --- |
| [Navbar 顶栏](../components/navbar) | `ms-navbar` | 顶部返回箭头与页面标题 |
| [Search 搜索](../components/search) | `ms-search` | 关键词输入、软键盘搜索确认与右侧操作按钮 |
| [Tag 标签](../components/tag) | `ms-tag` | 展示历史搜索胶囊与热门关键词推荐 |
| [Segmented 分段](../components/segmented) | `ms-segmented` | 搜索结果页切换综合、最新或分类排序 |
| [Skeleton 骨架屏](../components/skeleton) | `ms-skeleton` | 提交检索后的短暂加载骨架占位 |
| [Empty 空状态](../components/empty) | `ms-empty` | 无匹配结果时引导更换关键词 |
| [Modal 对话框](../components/modal) | `ms-modal` | 清空全部搜索历史前的危险操作二次确认 |

## 交互要点

- 监听 `ms-search` 的 `@confirm` 与 `@action` 共用同一搜索方法，同时支持软键盘确认键与点击「搜索」按钮。
- 提交关键词后去重并前置写入历史列表（建议截断保留最近 10 条），点选任意历史或热词自动回填并触发检索。
- 清空关键词时自动退回历史与热词发现态，避免停留在空白结果列表。

## 页面骨架

```vue
<template>
  <view :class="pageClass">
    <ms-navbar title="搜索" left-arrow :fixed="false" />
    <ms-search
      v-model="keyword"
      action="搜索"
      placeholder="搜索笔记、作者"
      @confirm="onSubmit"
      @action="onSubmit"
      @clear="searched = false"
    />

    <view v-if="!searched" class="search-discover">
      <view class="search-head">
        <text>搜索历史</text>
        <ms-button v-if="history.length > 0" size="xs" variant="text" @click="clearOpen = true">
          清空
        </ms-button>
      </view>
      <view class="search-tags">
        <ms-tag v-for="word in history" :key="word" variant="light" @click="pickWord(word)">
          {{ word }}
        </ms-tag>
      </view>
    </view>

    <view v-else class="search-result">
      <ms-segmented v-model:value="sortIndex" :options="sorts" block size="sm" />
      <ms-skeleton v-if="loading" :rows="3" />
      <ms-empty v-else-if="results.length == 0" icon="search-line" description="未找到相关内容" />
    </view>

    <ms-modal
      v-model:visible="clearOpen"
      title="清空搜索历史？"
      content="清空以后不能恢复。"
      theme="danger"
      confirm-text="清空"
      show-cancel
      @confirm="clearHistory"
    />
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui'

const pageClass = computed((): string => msThemeClass('search-page'))
const keyword = ref('')
const searched = ref(false)
const loading = ref(false)
const clearOpen = ref(false)
const sortIndex = ref(0)
const sorts = ['综合', '最新', '热门']
const history = ref<string[]>(['uni-app x', '暗色主题', '表单校验'])
const results = ref<Record<string, any>[]>([])

function onSubmit(): void {
  const q = keyword.value.trim()
  if (q.length == 0) return
  history.value = [q].concat(history.value.filter((item) => item != q)).slice(0, 10)
  searched.value = true
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 350)
}

function pickWord(word: string): void {
  keyword.value = word
  onSubmit()
}

function clearHistory(): void {
  history.value = []
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

::: details 跨端与定制建议
- 搜索历史建议通过 `uni.setStorageSync` 持久化，多账号登录应用需按用户 ID 分隔存储键防止串号。
- 关键词联想建议加 200–300ms 防抖并记录请求序号，丢弃过期返回以防结果闪烁。
:::
