---
title: 工作台主壳
demo: pages/scene/app-shell
---

# 工作台主壳

基于底部标签栏的多页签工作台主壳，整合沉浸顶栏、公告滚动、翻滚指标卡、待办确认与局部主题配置。

## 组件组合

| 组件 | 标签 | 在本页的职责 |
| --- | --- | --- |
| [Navbar 顶栏](../components/navbar) | `ms-navbar` | 随页面滚动从透明切换为实底并显示分割线 |
| [Notice Bar 通知栏](../components/notice-bar) | `ms-notice-bar` | 顶部横向滚动播报系统公告或维护提醒 |
| [Rolling Number 翻滚数字](../components/rolling-number) | `ms-rolling-number` | 指标卡片动态翻滚呈现统计数据 |
| [Cell 单元格](../components/cell) | `ms-cell` | 待办入口与常用功能列表，配合徽标与箭头 |
| [Badge 徽标](../components/badge) | `ms-badge` | 展示未读数或待审批计数 |
| [Tag 标签](../components/tag) | `ms-tag` | 标注卡片状态、角色身份与指标说明 |
| [Config Provider 主题配置](../components/config-provider) | `ms-config-provider` | 局部覆盖品牌色或深色区块 |
| [Modal 对话框](../components/modal) | `ms-modal` | 待办快捷处理二次确认弹窗 |
| [Tabbar 底栏](../components/tabbar) | `ms-tabbar` | 底部多页签切换，自带未读徽标与安全区适配 |

## 交互要点

- 顶栏绑定滚动偏移，首屏保持通透，向下滚动后自动显现底色与底部细线。
- 数据看板区使用 `ms-rolling-number` 渲染指标，切换统计周期时平滑过渡数字变化。
- 底部 `ms-tabbar` 负责页签切换，结合 `ms-config-provider` 可为单个卡片局部切换品牌色。

## 页面骨架

```vue
<template>
  <view :class="pageClass">
    <ms-navbar
      title="工作台"
      :fixed="false"
      :transparent="!scrolled"
      :border="scrolled"
    />

    <scroll-view class="shell-body" direction="vertical" @scroll="onBodyScroll">
      <ms-notice-bar
        scrollable
        content="系统升级完成，全部核心模块已就绪。"
      />

      <ms-config-provider primary="#5050d0">
        <ms-sheet radius="lg" padding="md">
          <ms-rolling-number :value="visits" />
          <ms-tag theme="primary" variant="light">今日访问</ms-tag>
        </ms-sheet>
      </ms-config-provider>

      <ms-cell-group theme="card">
        <ms-cell icon="notification-3-line" title="待办审批" arrow @click="todoOpen = true">
          <template #note>
            <ms-badge :count="5" />
          </template>
        </ms-cell>
        <ms-cell icon="settings-3-line" title="系统设置" arrow />
      </ms-cell-group>
    </scroll-view>

    <ms-tabbar v-model:value="activeTab" :items="tabs" :fixed="false" />

    <ms-modal
      v-model:visible="todoOpen"
      title="处理待办审批"
      content="确认将当前审批单标记为已完成？"
      confirm-text="标记已完成"
      show-cancel
      @confirm="onDoneTodo"
    />
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui'

const pageClass = computed((): string => msThemeClass('shell-page'))
const scrolled = ref(false)
const visits = ref(12840)
const activeTab = ref(0)
const todoOpen = ref(false)

const tabs: Record<string, any>[] = [
  { label: '工作台', icon: 'home-3-line', activeIcon: 'home-3-fill' },
  { label: '消息', icon: 'message-3-line', activeIcon: 'message-3-fill', badge: 5 },
  { label: '我的', icon: 'user-3-line', activeIcon: 'user-3-fill' },
]

function onBodyScroll(e: UniScrollEvent): void {
  scrolled.value = e.detail.scrollTop > 12
}

function onDoneTodo(): void {
  uni.showToast({ title: '已标记完成', icon: 'none' })
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

::: details 跨端与定制建议
- 单页主壳外层设列方向占满，滚动区设 `flex: 1; min-height: 0`，底栏设 `:fixed="false"`。
- 自定义顶栏须在 `pages.json` 设 `"navigationStyle": "custom"`，切页调用 `syncMsNavBar()`。
:::
