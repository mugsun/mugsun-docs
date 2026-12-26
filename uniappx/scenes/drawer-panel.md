---
title: 筛选抽屉面板
demo: pages/scene/drawer-panel
---

# 筛选抽屉面板

多条件复合筛选模板，通过底部或侧滑弹层承载草稿条件编辑、标签多选、布尔开关与结果一键重置。

## 组件组合

| 组件 | 标签 | 在本页的职责 |
| --- | --- | --- |
| [Segmented 分段](../components/segmented) | `ms-segmented` | 切换排序维度或时间周期条件 |
| [Popup 弹层](../components/popup) | `ms-popup` | 从底部或右侧滑出筛选面板并管理遮罩与返回键关闭 |
| [Tag 标签](../components/tag) | `ms-tag` | 承载可点选多选分类标签与已选条件回显 |
| [Switch 开关](../components/switch) | `ms-switch` | 切换「仅看有货」等布尔筛选开关 |
| [Button 按钮](../components/button) | `ms-button` | 面板底部「重置」与「应用」双操作按钮 |
| [Empty 空状态](../components/empty) | `ms-empty` | 过滤结果为空时提供一键重置入口 |

## 交互要点

- 面板内编辑采用独立草稿态（`draft*`），仅在点击「应用」时写回生效条件，误关弹层不污染列表。
- 筛选面板内含滚动区时给 `ms-popup` 设 `:body-swipe-to-close="false"`，防止上下滚动误触发下拉关闭。
- 结果列表为空时在 `ms-empty` 上直接绑定重置按钮，缩短用户重新筛选的路径。

## 页面骨架

```vue
<template>
  <view :class="pageClass">
    <view class="filter-bar">
      <ms-segmented v-model:value="sortIndex" :options="sorts" size="sm" />
      <ms-button size="sm" variant="outline" icon="filter-3-line" @click="openPanel">筛选</ms-button>
    </view>

    <ms-empty
      v-if="resultCount == 0"
      description="没有符合条件的结果"
      action-text="重置筛选"
      @action="onReset"
    />

    <ms-popup
      v-model:visible="panelOpen"
      placement="bottom"
      title="条件筛选"
      close-btn
      :body-swipe-to-close="false"
    >
      <view class="drawer-body">
        <ms-segmented v-model:value="draftPeriod" :options="periods" block size="sm" />
        <view class="drawer-tags">
          <ms-tag
            v-for="tag in categories"
            :key="tag"
            checkable
            :checked="draftSelected.includes(tag)"
            @click="toggleTag(tag)"
          >
            {{ tag }}
          </ms-tag>
        </view>
        <ms-cell title="仅看有货">
          <template #note>
            <ms-switch v-model="draftInStock" />
          </template>
        </ms-cell>
        <view class="drawer-actions">
          <ms-button theme="default" variant="outline" @click="onResetDraft">重置</ms-button>
          <ms-button @click="onApply">应用</ms-button>
        </view>
      </view>
    </ms-popup>
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui'

const pageClass = computed((): string => msThemeClass('drawer-page'))
const panelOpen = ref(false)
const sortIndex = ref(0)
const sorts = ['热门', '最新']
const periods = ['全部', '近 7 天', '近 30 天']
const categories = ['组件库', '后端', '移动端', '埋点']

const period = ref(0)
const selected = ref<string[]>(['组件库'])
const inStockOnly = ref(false)
const draftPeriod = ref(0)
const draftSelected = ref<string[]>(['组件库'])
const draftInStock = ref(false)
const resultCount = ref(12)

function openPanel(): void {
  draftPeriod.value = period.value
  draftSelected.value = selected.value.slice()
  draftInStock.value = inStockOnly.value
  panelOpen.value = true
}

function toggleTag(tag: string): void {
  if (draftSelected.value.includes(tag)) {
    draftSelected.value = draftSelected.value.filter((t) => t != tag)
  } else {
    draftSelected.value = draftSelected.value.concat([tag])
  }
}

function onResetDraft(): void {
  draftPeriod.value = 0
  draftSelected.value = []
  draftInStock.value = false
}

function onReset(): void {
  onResetDraft()
  onApply()
}

function onApply(): void {
  period.value = draftPeriod.value
  selected.value = draftSelected.value.slice()
  inStockOnly.value = draftInStock.value
  resultCount.value = selected.value.length == 0 ? 12 : selected.value.length * 3
  panelOpen.value = false
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

::: details 跨端与定制建议
- 只需单侧滑出时将 `ms-popup` 的 `placement` 改为 `"right"`，或改用 [Drawer 抽屉](../components/drawer) 组件。
- App 端绑定 `onBackPress(() => handleMsBackPress())` 后，返回键优先关闭筛选弹层。
:::
