---
title: 筛选抽屉面板
demo: pages/scene/drawer-panel
---

# 筛选抽屉面板

多条件复合筛选模板，通过侧滑或底部弹出层承载标签多选、开关条件与重置/应用操作。

## 用到的组件

- [Popup 弹出层](../components/popup) · [Segmented 分段选择](../components/segmented) · [Tag 标签](../components/tag)
- [Switch 开关](../components/switch) · [Button 按钮](../components/button) · [Empty 空状态](../components/empty) · [Icon 图标](../components/icon)

## 核心要点

- 顶部条件栏展示当前生效的筛选条件与排序分段，点选触发右侧或底部 `ms-popup` 面板。
- 面板内用可点选 `ms-tag` 组合多选维度，配合 `ms-switch` 开关布尔过滤条件。
- 底部固定「重置 / 应用」双按钮，支持实时回写已选数量，无匹配时展示 `ms-empty`。

## 页面骨架

```vue
<template>
  <view :class="pageClass">
    <view class="filter-bar">
      <ms-segmented v-model="sort" :options="sorts" />
      <ms-button size="sm" variant="outline" icon="filter" @click="drawerOpen = true">筛选</ms-button>
    </view>

    <ms-empty v-if="resultCount == 0" description="没有符合条件的结果" action-text="重置筛选" @action="onReset" />

    <ms-popup v-model:visible="drawerOpen" placement="right" title="条件筛选" close-btn>
      <view class="drawer-body">
        <ms-tag
          v-for="tag in categories"
          :key="tag"
          checkable
          :checked="selected.includes(tag)"
          @click="toggleTag(tag)"
        >
          {{ tag }}
        </ms-tag>
        <ms-cell title="仅看有货">
          <template #note>
            <ms-switch v-model="inStockOnly" />
          </template>
        </ms-cell>
        <view class="drawer-actions">
          <ms-button theme="default" variant="outline" @click="onReset">重置</ms-button>
          <ms-button @click="onApply">应用</ms-button>
        </view>
      </view>
    </ms-popup>
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui/common/theme'

const pageClass = computed((): string => msThemeClass('drawer-page'))
const drawerOpen = ref(false)
const sort = ref('hot')
const sorts: Record<string, any>[] = [
  { label: '热门', value: 'hot' },
  { label: '最新', value: 'new' },
]
const categories = ['组件库', '后端框架', '移动端', '埋点'] as string[]
const selected = ref(['组件库'] as string[])
const inStockOnly = ref(false)
const resultCount = ref(12)

function toggleTag(tag: string): void {
  if (selected.value.includes(tag)) {
    selected.value = selected.value.filter((t) => t != tag)
  } else {
    selected.value = selected.value.concat([tag])
  }
}

function onReset(): void {
  selected.value = [] as string[]
  inStockOnly.value = false
  resultCount.value = 12
}

function onApply(): void {
  drawerOpen.value = false
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```
