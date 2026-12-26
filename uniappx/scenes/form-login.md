---
title: 登录页
demo: pages/scene/form-login
---

# 登录页

移动端账号登录模板，整合密码与短信验证码双模式切换、协议勾选拦截、验证码倒计时与提交防连点。

## 组件组合

| 组件 | 标签 | 在本页的职责 |
| --- | --- | --- |
| [Segmented 分段](../components/segmented) | `ms-segmented` | 在「密码登录」与「验证码登录」模式之间切换 |
| [Input 输入](../components/input) | `ms-input` | 手机号、密文密码与短信验证码输入，内置清空与显隐切换 |
| [Checkbox 多选](../components/checkbox) | `ms-checkbox` | 用户协议与隐私政策勾选框 |
| [Button 按钮](../components/button) | `ms-button` | 主提交按钮（含 `loading` 与 `throttle`）及获取验证码倒计时按钮 |
| [Modal 对话框](../components/modal) | `ms-modal` | 未勾选协议直接点登录时弹出协议确认并一键同意登录 |
| [Animation 动画](../components/animation) | `ms-animation` | 未勾选协议或校验失败时触发轻量抖动提示 |

## 交互要点

- 密码与验证码模式共享同一 `phone` 状态，切换分段时不丢失已输入的手机号。
- 获取验证码按钮可直接利用 `ms-button` 内置 `:countdown="60"`，无需手写 `setInterval` 定时器。
- 未勾选协议时弹出 `ms-modal` 提供「同意并登录」，减少用户的二次往返点击。

## 页面骨架

```vue
<template>
  <view :class="pageClass">
    <ms-segmented v-model:value="modeIndex" :options="modes" size="lg" block />

    <ms-input
      v-model="phone"
      type="tel"
      prefix-icon="smartphone-line"
      placeholder="请输入手机号"
      clearable
    />

    <ms-input
      v-if="modeIndex == 0"
      v-model="password"
      type="password"
      prefix-icon="lock-2-line"
      placeholder="请输入密码"
    />
    <ms-input
      v-else
      v-model="code"
      type="number"
      prefix-icon="shield-keyhole-line"
      placeholder="请输入验证码"
    >
      <template #suffix>
        <ms-button size="xs" variant="text" :countdown="60" @click="onSendCode">
          获取验证码
        </ms-button>
      </template>
    </ms-input>

    <ms-checkbox v-model="agreed" label="已阅读并同意用户协议与隐私政策" />

    <ms-button block :loading="submitting" :throttle="600" @click="onLogin">登录</ms-button>

    <ms-modal
      v-model:visible="showAgreement"
      title="服务协议及隐私保护"
      content="登录前请阅读并同意用户协议与隐私政策。"
      confirm-text="同意并登录"
      cancel-text="暂不"
      show-cancel
      @confirm="agreeAndLogin"
    />
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui'

const pageClass = computed((): string => msThemeClass('login-page'))
const modeIndex = ref(0)
const modes = ['密码登录', '验证码登录']
const phone = ref('')
const password = ref('')
const code = ref('')
const agreed = ref(false)
const submitting = ref(false)
const showAgreement = ref(false)

function onSendCode(): void {
  uni.showToast({ title: '验证码已发送', icon: 'none' })
}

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

::: details 跨端与定制建议
- 国内应用商店审核要求协议勾选框默认不勾选，请保持 `agreed` 初始值为 `false`，并在点击协议链接时跳转离线或在线全文页。
- 微信一键登录可搭配 `ms-kits` 的 `ms-auth-bar`，或设 `open-type="getPhoneNumber"`。
:::
