---
title: 设置页
demo: pages/scene/settings
---

# 设置页

系统设置与偏好管理模板，包含彩色图标分组列表、推送开关、外观与语言动作面板、缓存清理及退出确认弹窗。

## 组件组合

| 组件 | 标签 | 在本页的职责 |
| --- | --- | --- |
| [Cell Group 单元格组](../components/cell-group) | `ms-cell-group` | 将通知、外观、语言与账户操作归类为圆角卡片分组 |
| [Cell 单元格](../components/cell) | `ms-cell` | 承载彩色图标、当前状态回显（`note`）与右侧箭头 |
| [Switch 开关](../components/switch) | `ms-switch` | 放入 `#note` 插槽控制推送与通知偏好 |
| [Action Sheet 动作面板](../components/action-sheet) | `ms-action-sheet` | 底部单选外观模式（跟随系统/浅色/深色）与语言 |
| [Modal 对话框](../components/modal) | `ms-modal` | 清除缓存与退出账号等高危操作的二次确认 |
| [Progress 进度条](../components/progress) | `ms-progress` | 可选展示本地缓存占用比例 |

## 交互要点

- 外观切换直接调用 `setMsTheme()`，语言切换调用 `setMsLocale()`，全站所有 `ms-ui` 组件文案与主题即时联动。
- 使用 `ms-cell-group theme="card"` 配合 `ms-cell` 的 `icon-theme`，快速呈现贴近系统设置页的视觉层次。
- 退出登录等不可逆操作统一加 `theme="danger"` 与 `show-cancel`，避免误触直接登出。

## 页面骨架

```vue
<template>
  <view :class="pageClass">
    <ms-navbar title="设置" :fixed="false" />

    <scroll-view class="settings-body" direction="vertical">
      <ms-cell-group theme="card" title="通知与外观">
        <ms-cell icon="notification-3-line" icon-theme="danger" title="消息推送">
          <template #note>
            <ms-switch v-model="pushEnabled" />
          </template>
        </ms-cell>
        <ms-cell
          icon="contrast-2-line"
          icon-theme="primary"
          title="外观模式"
          :note="themeLabel"
          arrow
          @click="showTheme = true"
        />
        <ms-cell
          icon="translate-2"
          icon-theme="success"
          title="界面语言"
          :note="langLabel"
          arrow
          @click="showLang = true"
        />
      </ms-cell-group>

      <ms-cell-group theme="card" title="账户">
        <ms-cell title="退出登录" clickable @click="showLogout = true" />
      </ms-cell-group>
    </scroll-view>

    <ms-action-sheet
      v-model:visible="showTheme"
      :items="themeOptions"
      description="选择外观模式"
      @select="onPickTheme"
    />
    <ms-action-sheet
      v-model:visible="showLang"
      :items="langOptions"
      description="选择界面语言"
      @select="onPickLang"
    />
    <ms-modal
      v-model:visible="showLogout"
      title="退出当前账号？"
      content="退出后需要重新登录才能同步数据。"
      theme="danger"
      confirm-text="退出"
      show-cancel
      @confirm="onLogout"
    />
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, setMsLocale, setMsTheme, syncMsNavBar } from '@/uni_modules/ms-ui'

const pageClass = computed((): string => msThemeClass('settings-page'))
const pushEnabled = ref(true)
const themeLabel = ref('跟随系统')
const langLabel = ref('简体中文')
const showTheme = ref(false)
const showLang = ref(false)
const showLogout = ref(false)

const themeOptions: Record<string, any>[] = [
  { label: '跟随系统', value: 'auto' },
  { label: '浅色模式', value: 'light' },
  { label: '深色模式', value: 'dark' },
]

const langOptions: Record<string, any>[] = [
  { label: '简体中文', value: 'zh-CN' },
  { label: 'English', value: 'en-US' },
]

function onPickTheme(index: number): void {
  const opt = themeOptions[index]
  themeLabel.value = opt['label'] as string
  setMsTheme(opt['value'] as 'auto' | 'light' | 'dark')
}

function onPickLang(index: number): void {
  const opt = langOptions[index]
  langLabel.value = opt['label'] as string
  setMsLocale(opt['value'] as 'zh-CN' | 'en-US')
}

function onLogout(): void {
  uni.showToast({ title: '已退出登录', icon: 'none' })
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

::: details 跨端与定制建议
- 若还支持四套品牌预设或适老化大字模式，可在同一分组中新增入口调用 `setMsBrandPreset()` 与 `setMsFontScale()`。
- 切外观时 `setMsTheme()` 会同步当前顶栏，返回他页由 `onPageShow` 的 `syncMsNavBar()` 刷新。
:::
