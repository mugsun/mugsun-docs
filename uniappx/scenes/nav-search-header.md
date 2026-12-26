---
title: 搜索页
demo: pages/scene/nav-search-header
---

# 搜索页

吸顶搜索头与结果检索模板，串联关键词输入、本地历史胶囊、热门词推荐与清空确认弹窗。

适合全站搜索、知识库检索与商品查询页；右侧手机可直接输入关键词、点选历史胶囊与体验清空确认。

## 组件组合

| 组件 | 标签 | 在本页的职责 |
| --- | --- | --- |
| [Navbar 顶栏](../components/navbar) | `ms-navbar` | 顶部返回箭头与页面标题 |
| [Search 搜索](../components/search) | `ms-search` | 关键词录入、软键盘搜索确认与右侧操作按钮 |
| [Tag 标签](../components/tag) | `ms-tag` | 展示历史搜索记录胶囊与热门关键词 |
| [Segmented 分段](../components/segmented) | `ms-segmented` | 搜索结果页切换综合、最新与热门排序 |
| [Skeleton 骨架屏](../components/skeleton) | `ms-skeleton` | 提交检索后的短暂加载骨架占位 |
| [Empty 空状态](../components/empty) | `ms-empty` | 无匹配结果时引导更换搜索词 |
| [Modal 对话框](../components/modal) | `ms-modal` | 清空全部历史记录前的危险二次确认 |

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
      @clear="onClearKeyword"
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
      <ms-segmented v-model:value="sortIndex" :options="sorts" block size="sm" @change="onSubmit" />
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

const HISTORY_KEY = 'ms_search_history'
const pageClass = computed((): string => msThemeClass('search-page'))
const keyword = ref('')
const searched = ref(false)
const loading = ref(false)
const clearOpen = ref(false)
const sortIndex = ref(0)
const sorts = ['综合', '最新', '热门']
const history = ref<string[]>(['uni-app x', '暗色主题', '表单校验'])
const results = ref<Record<string, any>[]>([])
let searchSeq = 0

function saveHistory(list: string[]): void {
  history.value = list
  uni.setStorageSync(HISTORY_KEY, list)
}

function onSubmit(): void {
  const q = keyword.value.trim()
  if (q.length == 0) return
  saveHistory([q].concat(history.value.filter((item) => item != q)).slice(0, 10))
  const seq = ++searchSeq
  searched.value = true
  loading.value = true
  // 替换为真实搜索接口，用 searchSeq 拦截过期返回
  setTimeout(() => {
    if (seq != searchSeq) return
    loading.value = false
  }, 350)
}

function pickWord(word: string): void {
  keyword.value = word
  onSubmit()
}

function onClearKeyword(): void {
  searchSeq++
  searched.value = false
  loading.value = false
}

function clearHistory(): void {
  saveHistory([])
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

## 接入真实接口与状态管理

- `@confirm` 与 `@action` 绑定同一检索方法，软键盘搜索键与右侧「搜索」按钮行为完全一致。
- 用单调递增的 `searchSeq` 标记每次查询，切换排序或快速重搜时自动忽略晚到的旧结果。
- 历史记录自动去重、前置并截断保留 10 条，清空关键词时立即切回历史与热词发现态。
- 如接入实时输入联想，在 `@update:modelValue` 上做 250ms 防抖并复用 `searchSeq` 防乱序。

::: details 跨端提示与避坑
- 多账号应用请将 `HISTORY_KEY` 按用户 ID 拼接（如 `ms_search_history_${userId}`），退出登录时清理防止串号。
- 使用 `ms-navbar` 替代原生导航栏时，在 `pages.json` 设 `"navigationStyle": "custom"`。
- 关键词联想列表与结果列表均建议在滚动开始时调 `uni.hideKeyboard()` 收起软键盘，扩大可视区。
:::
