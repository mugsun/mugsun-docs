---
title: 设置页
demo: pages/scene/settings
---

# 设置页

系统设置与偏好管理模板，整合彩色图标分组列表、推送开关、外观与语言实时切换及退出确认弹窗。

适合个人中心设置页与外观偏好页；右侧手机可直接切换深浅模式、中英文语言与大字号并实时预览。

## 组件组合

| 组件 | 标签 | 在本页的职责 |
| --- | --- | --- |
| [Cell Group 单元格组](../components/cell-group) | `ms-cell-group` | 将通知、外观、语言与账户操作归类为圆角卡片组 |
| [Cell 单元格](../components/cell) | `ms-cell` | 承载彩色图标、当前状态回显（`note`）与右箭头 |
| [Switch 开关](../components/switch) | `ms-switch` | 放入 `#note` 插槽控制消息推送与适老化大字开关 |
| [Action Sheet 动作面板](../components/action-sheet) | `ms-action-sheet` | 底部单选外观模式（跟随系统/浅色/深色）与语言 |
| [Modal 对话框](../components/modal) | `ms-modal` | 清除缓存与退出当前账号的高危二次确认 |
| [Progress 进度条](../components/progress) | `ms-progress` | 可选展示本地缓存占用比例 |

## 页面骨架

```vue
<template>
  <view :class="pageClass">
    <ms-navbar title="设置" :fixed="false" />

    <scroll-view class="settings-body" direction="vertical">
      <ms-cell-group theme="card" title="通知与外观">
        <ms-cell icon="notification-3-line" icon-theme="danger" title="消息推送">
          <template #note>
            <ms-switch v-model="pushEnabled" @change="onTogglePush" />
          </template>
        </ms-cell>
        <ms-cell icon="font-size-2" icon-theme="warning" title="适老化大字">
          <template #note>
            <ms-switch :model-value="isLargeFont" @update:model-value="onToggleFont" />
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
      :before-confirm="onConfirmLogout"
    />
  </view>
</template>

<script setup lang="ts">
import {
  msFontScale,
  msThemeClass,
  msThemeMode,
  setMsFontScale,
  setMsLocale,
  setMsTheme,
  syncMsNavBar,
} from '@/uni_modules/ms-ui'

const pageClass = computed((): string => msThemeClass('settings-page'))
const pushEnabled = ref(true)
const langLabel = ref('简体中文')
const showTheme = ref(false)
const showLang = ref(false)
const showLogout = ref(false)

const isLargeFont = computed((): boolean => msFontScale.value == 'lg')

const themeOptions: Record<string, any>[] = [
  { label: '跟随系统', value: 'auto' },
  { label: '浅色模式', value: 'light' },
  { label: '深色模式', value: 'dark' },
]

const themeLabel = computed((): string => {
  const hit = themeOptions.find((item) => item['value'] == msThemeMode.value)
  return hit != null ? (hit['label'] as string) : '跟随系统'
})

const langOptions: Record<string, any>[] = [
  { label: '简体中文', value: 'zh-CN' },
  { label: 'English', value: 'en-US' },
]

function onTogglePush(val: boolean): void {
  // 替换为真实推送偏好接口；失败时回滚 pushEnabled.value = !val
  console.log('pushEnabled:', val)
}

function onToggleFont(val: boolean): void {
  setMsFontScale(val ? 'lg' : 'normal')
}

function onPickTheme(index: number): void {
  setMsTheme(themeOptions[index]['value'] as 'auto' | 'light' | 'dark')
}

function onPickLang(index: number): void {
  const opt = langOptions[index]
  langLabel.value = opt['label'] as string
  setMsLocale(opt['value'] as 'zh-CN' | 'en-US')
}

async function onConfirmLogout(): Promise<boolean> {
  // 调用登出接口、清理本地 token 与账号缓存后 reLaunch 到登录页
  await new Promise((resolve) => setTimeout(resolve, 400))
  uni.showToast({ title: '已退出登录', icon: 'none' })
  return true
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

## 接入真实接口与状态管理

- 外观模式、语言与大字号直接读取 `msThemeMode` / `msFontScale` 并调用对应 `setMs*` 方法，全站组件即时同步并自动持久化。
- 退出登录接入 `ms-modal` 的 `before-confirm` 异步钩子，先吊销服务端会话再清空本地登录态与敏感缓存。
- 远程偏好开关（如消息推送）建议先切开关再异步提交，接口失败时提示并回滚 `pushEnabled`。
- 需要品牌预设切换时，在同一分组增加入口调用 `setMsBrandPreset()`（支持四套内置预设）。

::: details 跨端提示与避坑
- 切外观时 `setMsTheme()` 刷新当前顶栏；返回他页由 `onPageShow` 的 `syncMsNavBar()` 同步。
- 国内应用商店审核通常要求在设置页提供「隐私权限管理」与「永久注销账号」入口，可在账户分组内扩展跳转。
- 切语言时除调用 `setMsLocale()` 外，如应用自身使用 `uni.setLocale()` 建议双向同步保持原生系统弹窗语言一致。
:::
