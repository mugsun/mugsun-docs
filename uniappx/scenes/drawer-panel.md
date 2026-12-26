---
title: 筛选抽屉面板
demo: pages/scene/drawer-panel
---

# 筛选抽屉面板

多条件复合筛选模板，通过底部或侧滑弹层隔离草稿编辑态，组合标签多选、布尔开关与结果一键重置。

适合商品检索、工单列表与订单查询页的复合过滤；右侧手机可直接测试草稿编辑、关闭回滚与应用刷新。

## 组件组合

| 组件 | 标签 | 在本页的职责 |
| --- | --- | --- |
| [Segmented 分段](../components/segmented) | `ms-segmented` | 切换列表排序维度或面板内时间范围 |
| [Popup 弹层](../components/popup) | `ms-popup` | 从底部或右侧滑出筛选面板并管理遮罩与返回键 |
| [Tag 标签](../components/tag) | `ms-tag` | 承载可点选多选分类标签与生效条件回显 |
| [Switch 开关](../components/switch) | `ms-switch` | 切换「仅看有货」等布尔筛选开关 |
| [Button 按钮](../components/button) | `ms-button` | 面板底部「重置」与「应用」双操作按钮 |
| [Empty 空状态](../components/empty) | `ms-empty` | 无匹配结果时直接提供一键重置筛选按钮 |

## 页面骨架

```vue
<template>
  <view :class="pageClass">
    <view class="filter-bar">
      <ms-segmented v-model:value="sortIndex" :options="sorts" size="sm" @change="fetchList" />
      <ms-button size="sm" variant="outline" icon="filter-3-line" @click="openPanel">
        {{ activeFilterCount > 0 ? '筛选 (' + activeFilterCount + ')' : '筛选' }}
      </ms-button>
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
import { handleMsBackPress, msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui'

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

const activeFilterCount = computed((): number => {
  return (period.value > 0 ? 1 : 0) + selected.value.length + (inStockOnly.value ? 1 : 0)
})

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

function fetchList(): void {
  // 携带 sortIndex / period / selected / inStockOnly 请求列表接口并重置页码为 1
  resultCount.value = selected.value.length == 0 ? 12 : selected.value.length * 3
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
  panelOpen.value = false
  fetchList()
}

onPageShow(() => {
  syncMsNavBar()
})

onBackPress((): boolean => handleMsBackPress())
</script>
```

## 接入真实接口与状态管理

- 打开面板时把生效条件深拷贝到 `draft*` 草稿态，点击遮罩关闭直接丢弃草稿，避免误改列表查询条件。
- 用 `activeFilterCount` 在筛选按钮上回显已生效条件数，用户无需打开弹层即可知道当前处于过滤态。
- 点击「应用」或切换顶部排序时统一重置分页 `page = 1` 再重新请求列表，避免翻页错位。
- 无匹配结果时由 `ms-empty` 按钮直接调用 `onReset()` 一键清空筛选并拉回默认数据。

::: details 跨端提示与避坑
- 面板内含纵向滚动列表时给 `ms-popup` 设 `:body-swipe-to-close="false"`，防止上下滑条件误触发下拉关闭。
- 需要右侧抽屉样式时将 `placement` 改为 `"right"`，或改用 [Drawer 抽屉](../components/drawer) 组件。
- App 端绑定 `onBackPress(() => handleMsBackPress())` 后，系统返回键会优先收起筛选弹层。
:::
