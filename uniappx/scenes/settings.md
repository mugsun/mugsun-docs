---
title: 设置页
demo: pages/scene/settings
---

# 设置页

系统设置页模板，包含彩色图标分组列表、开关偏好、外观切换动作面板与退出确认弹窗。

## 用到的组件

- [Navbar 导航栏](../components/navbar) · [Cell 单元格](../components/cell) · [Switch 开关](../components/switch)
- [Action Sheet 动作面板](../components/action-sheet) · [Modal 对话框](../components/modal) · [Icon 图标](../components/icon) · [Animation 动画](../components/animation)

## 核心要点

- 列表采用 `ms-cell-group theme="card"` 分组，搭配 `ms-cell` 的 `icon-theme` 呈现系统设置页质感。
- 外观模式、语言等单选偏好通过底部 `ms-action-sheet` 选择并即时回显当前值。
- 「退出登录」与「清除缓存」等高危项通过 `ms-modal theme="danger"` 二次确认。

## 页面骨架

```vue
<template>
  <view :class="pageClass">
    <ms-navbar title="设置" />

    <scroll-view class="settings-body" direction="vertical">
      <ms-cell-group theme="card" title="通知与外观">
        <ms-cell icon="notifications" icon-theme="danger" title="消息推送">
          <template #note>
            <ms-switch v-model="pushEnabled" />
          </template>
        </ms-cell>
        <ms-cell icon="contrast" icon-theme="primary" title="外观模式" :note="themeLabel" arrow @click="showTheme = true" />
      </ms-cell-group>

      <ms-cell-group theme="card" title="账户">
        <ms-cell title="退出登录" clickable @click="showLogout = true" />
      </ms-cell-group>
    </scroll-view>

    <ms-action-sheet v-model:visible="showTheme" :items="themeOptions" description="选择外观模式" @select="onPickTheme" />
    <ms-modal
      v-model:visible="showLogout"
      title="退出当前账号？"
      content="退出后需要重新登录才能同步云端数据。"
      theme="danger"
      confirm-text="退出"
      show-cancel
      @confirm="onLogout"
    />
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, setMsTheme, syncMsNavBar } from '@/uni_modules/ms-ui/common/theme'

const pageClass = computed((): string => msThemeClass('settings-page'))
const pushEnabled = ref(true)
const themeLabel = ref('跟随系统')
const showTheme = ref(false)
const showLogout = ref(false)

const themeOptions: Record<string, any>[] = [
  { label: '跟随系统', value: 'auto' },
  { label: '浅色模式', value: 'light' },
  { label: '深色模式', value: 'dark' },
]

function onPickTheme(index: number): void {
  const opt = themeOptions[index]
  themeLabel.value = opt['label'] as string
  setMsTheme(opt['value'] as 'auto' | 'light' | 'dark')
}

function onLogout(): void {
  uni.showToast({ title: '已退出登录', icon: 'none' })
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```
