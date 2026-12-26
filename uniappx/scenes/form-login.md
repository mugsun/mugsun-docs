---
title: 登录页
demo: pages/scene/form-login
---

# 登录页

移动端账号登录模板，整合密码与短信验证码双模式、协议前置拦截、内置 60 秒倒计时与提交防连点。

适用于手机号登录、员工账号认证与小程序快捷登录入口；右侧手机可直接体验协议弹框与双模式切换。

## 组件组合

| 组件 | 标签 | 在本页的职责 |
| --- | --- | --- |
| [Segmented 分段](../components/segmented) | `ms-segmented` | 切换「密码登录」与「验证码登录」模式 |
| [Input 输入](../components/input) | `ms-input` | 手机号、密文密码与验证码录入，自带清空与密文眼 |
| [Checkbox 多选](../components/checkbox) | `ms-checkbox` | 用户协议与隐私政策勾选框（默认不勾选） |
| [Button 按钮](../components/button) | `ms-button` | 主登录按钮（`loading` + `throttle`）与倒计时发码按钮 |
| [Modal 对话框](../components/modal) | `ms-modal` | 未勾协议点登录时一键弹出「同意并登录」 |
| [Animation 动画](../components/animation) | `ms-animation` | 未勾协议或校验失败时提供轻量抖动反馈 |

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
      trim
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
        <ms-button
          ref="smsBtnRef"
          size="xs"
          variant="text"
          :countdown="60"
          @click="onSendCode"
        >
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
const smsBtnRef = ref<MsButtonComponentPublicInstance | null>(null)
const modeIndex = ref(0)
const modes = ['密码登录', '验证码登录']
const phone = ref('')
const password = ref('')
const code = ref('')
const agreed = ref(false)
const submitting = ref(false)
const showAgreement = ref(false)

async function onSendCode(): Promise<void> {
  if (!/^1\d{10}$/.test(phone.value)) {
    smsBtnRef.value?.resetCountdown()
    uni.showToast({ title: '请先输入正确手机号', icon: 'none' })
    return
  }
  // 替换为真实发码接口；失败时调用 smsBtnRef.value?.resetCountdown()
  uni.showToast({ title: '验证码已发送', icon: 'none' })
}

async function onLogin(): Promise<void> {
  if (submitting.value) return
  if (!agreed.value) {
    showAgreement.value = true
    return
  }
  submitting.value = true
  try {
    // 替换为真实登录接口并写入 token
    await new Promise((resolve) => setTimeout(resolve, 600))
    uni.showToast({ title: '登录成功', icon: 'none' })
  } finally {
    submitting.value = false
  }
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

## 接入真实接口与状态管理

- 两种登录模式共享同一 `phone` 状态，切换分段时不清空已输入的手机号，减少重复输入。
- 发码前先校验手机号格式；若格式不对或发码接口报错，调用 `smsBtnRef.value?.resetCountdown()` 立即解锁按钮。
- 登录请求放进 `try / finally` 释放 `submitting`，并配合 `:throttle="600"` 防止弱网下连点重复提交。
- 登录成功后优先通过 `uni.reLaunch` 进入首页或跳回被拦截的原路由，避免按返回键又回到登录页。

::: details 跨端提示与避坑
- 应用商店与小程序合规审核要求协议框默认不勾选，请保持 `agreed` 初始为 `false`，协议正文须可点击查阅。
- iOS 26 蒸汽密文框失焦掩码已由 `ms-input` 内部自动处理，切换回页面时预填密码不会变空白。
- 微信一键登录可搭配 `ms-kits` 的 `ms-auth-bar`，或设 `open-type="getPhoneNumber"`。
- 接入 `mugsun-boot` 时，若开启登录图形验证码，可在提交前先弹出 [Slide Verify 滑块验证](../components/slide-verify)。
:::
