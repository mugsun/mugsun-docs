---
title: 工作台主壳
demo: pages/scene/app-shell
---

# 工作台主壳

基于底部标签栏的多页签工作台主壳，把沉浸顶栏、公告滚动与翻滚指标卡组合成可直接落地的 App 首页骨架。

适用于企业工作台、移动 OA 与多入口工具首页；右侧手机可直接切换页签、体验顶栏渐变与暗色模式。

## 组件组合

| 组件 | 标签 | 在本页的职责 |
| --- | --- | --- |
| [Navbar 顶栏](../components/navbar) | `ms-navbar` | 随页面滚动从透明切换为实底并显现底部分割线 |
| [Notice Bar 通知栏](../components/notice-bar) | `ms-notice-bar` | 顶部横向滚动播报系统公告或维护提醒 |
| [Rolling Number 翻滚数字](../components/rolling-number) | `ms-rolling-number` | 指标卡片平滑翻滚呈现当日统计数据 |
| [Cell 单元格](../components/cell) | `ms-cell` | 待办入口与常用功能列表，配合徽标与右箭头 |
| [Badge 徽标](../components/badge) | `ms-badge` | 展示未读消息数或待审批计数 |
| [Tag 标签](../components/tag) | `ms-tag` | 标注指标维度、角色身份与条目状态 |
| [Config Provider 主题配置](../components/config-provider) | `ms-config-provider` | 为重点看板卡片局部覆盖品牌主色 |
| [Modal 对话框](../components/modal) | `ms-modal` | 快捷处理待办时的二次确认弹窗 |
| [Tabbar 底栏](../components/tabbar) | `ms-tabbar` | 底部多页签切换，自带未读红点与底部安全区 |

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
            <ms-badge :count="pendingCount" />
          </template>
        </ms-cell>
        <ms-cell icon="settings-3-line" title="系统设置" arrow @click="openSettings" />
      </ms-cell-group>
    </scroll-view>

    <ms-tabbar v-model:value="activeTab" :items="tabs" :fixed="false" />

    <ms-modal
      v-model:visible="todoOpen"
      title="处理待办审批"
      content="确认将当前审批单标记为已完成？"
      confirm-text="标记已完成"
      show-cancel
      :before-confirm="onConfirmTodo"
    />
  </view>
</template>

<script setup lang="ts">
import { handleMsBackPress, msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui'

const pageClass = computed((): string => msThemeClass('shell-page'))
const scrolled = ref(false)
const visits = ref(12840)
const pendingCount = ref(5)
const activeTab = ref(0)
const todoOpen = ref(false)

const tabs = computed((): Record<string, any>[] => [
  { label: '工作台', icon: 'home-3-line', activeIcon: 'home-3-fill' },
  { label: '消息', icon: 'message-3-line', activeIcon: 'message-3-fill', badge: pendingCount.value },
  { label: '我的', icon: 'user-3-line', activeIcon: 'user-3-fill' },
])

function onBodyScroll(e: UniScrollEvent): void {
  scrolled.value = e.detail.scrollTop > 12
}

async function onConfirmTodo(): Promise<boolean> {
  // 替换为真实审批提交接口
  await new Promise((resolve) => setTimeout(resolve, 400))
  pendingCount.value = Math.max(0, pendingCount.value - 1)
  return true
}

function openSettings(): void {
  uni.navigateTo({ url: '/pages/scene/settings' })
}

onPageShow(() => {
  syncMsNavBar()
})

onBackPress((): boolean => handleMsBackPress())
</script>
```

## 接入真实接口与暗色主题

- 在 `onPageShow` 中同步拉取首页统计接口，更新 `visits` 与 `pendingCount` 后翻滚数字与底栏红点自动联动。
- 顶栏绑定滚动偏移控制 `transparent` 与 `border`，首屏保持通透，向下滑过 `12px` 后切为实底。
- 审批确认直接接入 `ms-modal` 的 `before-confirm` 异步钩子，请求期间自动锁闭弹窗与返回键。
- 根节点绑定 `msThemeClass()` 并在 `onPageShow` 调 `syncMsNavBar()`，切完主题返回主壳不闪烁。

::: details 跨端提示与避坑
- 单页主壳外层设列方向占满，滚动区设 `flex: 1; min-height: 0`，底栏设 `:fixed="false"`。
- 自定义顶栏须在 `pages.json` 设 `"navigationStyle": "custom"`，避免与原生导航栏重叠。
- 如采用微信小程序原生 `tabBar` 多页结构，只需保留页面内容区并去掉底部的 `<ms-tabbar>`。
- App 端绑定 `onBackPress(() => handleMsBackPress())`，按物理返回键会先关闭弹窗再退出应用。
:::
