---
title: 工作台主壳
demo: pages/scene/app-shell
---

# 工作台主壳

基于底部导航栏的多页签 App 主壳，集成通知公告、数字指标看板与常用入口列表。

## 用到的组件

- [Tabbar 标签栏](../components/tabbar) · [Notice Bar 通知栏](../components/notice-bar) · [Rolling Number 滚动数字](../components/rolling-number)
- [Cell 单元格](../components/cell) · [Badge 徽标](../components/badge) · [Tag 标签](../components/tag)
- [Config Provider 主题配置](../components/config-provider) · [Icon 图标](../components/icon) · [Animation 动画](../components/animation)

## 核心要点

- 顶部公告栏承接系统通知，数据区用 `ms-rolling-number` 展示动态统计指标。
- 底部 `ms-tabbar` 固定贴底并自带未读红点与安全区适配，切换页签无闪烁。
- 配合 `ms-config-provider` 可在主壳内直接切换局部或全局明暗主题与品牌色。

## 页面骨架

```vue
<template>
  <view :class="pageClass">
    <scroll-view class="shell-body" direction="vertical">
      <ms-notice-bar text="系统升级通知：新版本已发布" />

      <ms-sheet radius="lg" padding="md">
        <ms-rolling-number :value="12840" />
        <ms-tag theme="primary" variant="light">今日访问</ms-tag>
      </ms-sheet>

      <ms-cell-group theme="card">
        <ms-cell icon="notifications" title="待办审批" arrow>
          <template #note>
            <ms-badge :count="5" />
          </template>
        </ms-cell>
        <ms-cell icon="settings" title="系统设置" arrow />
      </ms-cell-group>
    </scroll-view>

    <ms-tabbar v-model="activeTab" :items="tabs" />
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui/common/theme'

const pageClass = computed((): string => msThemeClass('shell-page'))
const activeTab = ref('home')
const tabs: Record<string, any>[] = [
  { value: 'home', label: '工作台', icon: 'home' },
  { value: 'msg', label: '消息', icon: 'chatbubble', badge: 5 },
  { value: 'me', label: '我的', icon: 'person' },
]

onPageShow(() => {
  syncMsNavBar()
})
</script>
```
