---
title: 登录页
demo: pages/scene/form-login
---

# 登录页

移动端常见登录界面，支持密码登录与手机验证码登录切换、协议勾选与提交校验。

## 用到的组件

- [Segmented 分段选择](../components/segmented) · [Input 输入](../components/input) · [Checkbox 多选](../components/checkbox)
- [Button 按钮](../components/button) · [Modal 对话框](../components/modal) · [Icon 图标](../components/icon) · [Animation 动画](../components/animation)

## 核心要点

- 顶部 `ms-segmented` 无缝切换「密码登录 / 验证码登录」，共享同一手机号输入态。
- 密码输入框内置显隐切换与清空按钮；未勾选用户协议时弹 `ms-modal` 引导确认。
- 提交按钮绑定 `loading` 状态防止重复点击，明暗两套主题自动适配。

## 页面骨架

```vue
<template>
  <view :class="pageClass">
    <ms-segmented v-model="mode" :options="modes" block />

    <ms-input v-model="phone" type="number" prefix-icon="call" placeholder="请输入手机号" clearable />
    <ms-input
      v-if="mode == 'pwd'"
      v-model="password"
      type="password"
      prefix-icon="lock-closed"
      placeholder="请输入密码"
    />
    <ms-input v-else v-model="code" type="number" prefix-icon="key" placeholder="请输入验证码" />

    <ms-checkbox v-model="agreed" label="已阅读并同意用户协议与隐私政策" />
    <ms-button block :loading="submitting" @click="onLogin">登录</ms-button>

    <ms-modal
      v-model:visible="showAgreement"
      title="请先同意协议"
      content="继续登录前请阅读并同意用户协议与隐私政策。"
      confirm-text="同意并登录"
      show-cancel
      @confirm="agreeAndLogin"
    />
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui/common/theme'

const pageClass = computed((): string => msThemeClass('login-page'))
const mode = ref('pwd')
const modes: Record<string, any>[] = [
  { label: '密码登录', value: 'pwd' },
  { label: '验证码登录', value: 'sms' },
]
const phone = ref('')
const password = ref('')
const code = ref('')
const agreed = ref(false)
const submitting = ref(false)
const showAgreement = ref(false)

function onLogin(): void {
  if (!agreed.value) {
    showAgreement.value = true
    return
  }
  submitting.value = true
  setTimeout(() => {
    submitting.value = false
    uni.showToast({ title: '登录成功', icon: 'none' })
  }, 600)
}

function agreeAndLogin(): void {
  agreed.value = true
  onLogin()
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```
