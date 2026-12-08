---
title: Modal 对话框
demo: pages/demo/feedback/modal
---

# Modal 对话框

用于向用户告知重要信息或请求操作确认。

## 基础用法

默认单按钮提示；传入 `show-cancel` 变为确认弹窗。

```vue
<template>
  <ms-button @click="visible = true">确认弹窗</ms-button>
  <ms-modal
    v-model:visible="visible"
    title="确认提交"
    content="提交后将进入审核流程，是否继续？"
    show-cancel
    @confirm="onConfirm"
  />
</template>

<script setup lang="ts">
const visible = ref(false)

function onConfirm(): void {
  uni.showToast({ title: '已确定', icon: 'none' })
}
</script>
```

## 危险操作与按钮竖排

设置 `theme="danger"` 强调高危确认；`button-layout="vertical"` 切换竖排按钮。

```vue
<template>
  <ms-modal
    v-model:visible="visible"
    title="删除这条记录？"
    content="删除后无法恢复，请确认操作。"
    theme="danger"
    confirm-text="删除"
    show-cancel
  />
</template>

<script setup lang="ts">
const visible = ref(false)
</script>
```

## 自定义内容

通过默认插槽在正文区放入输入框或其他自定义节点。

```vue
<template>
  <ms-modal v-model:visible="visible" title="备注说明" show-cancel>
    <ms-input v-model="remark" placeholder="请输入备注内容" />
  </ms-modal>
</template>

<script setup lang="ts">
const visible = ref(false)
const remark = ref('')
</script>
```

## 异步确认

关闭 `close-on-confirm` 并绑定 `confirm-loading`，待异步完成后手动关闭。

```vue
<template>
  <ms-modal
    v-model:visible="visible"
    title="异步提交"
    content="确认后等待请求完成自动关闭。"
    show-cancel
    :close-on-confirm="false"
    :confirm-loading="loading"
    @confirm="onConfirm"
  />
</template>

<script setup lang="ts">
const visible = ref(false)
const loading = ref(false)

function onConfirm(): void {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    visible.value = false
  }, 900)
}
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | 是否显示（支持 `v-model:visible`） |
| title | `string` | `''` | 标题，留空则为无标题弹窗 |
| content | `string` | `''` | 正文文案 |
| confirmText | `string` | `'确定'` | 确认按钮文字 |
| cancelText | `string` | `'取消'` | 取消按钮文字 |
| showCancel | `boolean` | `false` | 是否显示取消按钮 |
| buttonLayout | `'horizontal' \| 'vertical'` | `'horizontal'` | 按钮排布方向 |
| theme | `'default' \| 'danger'` | `'default'` | 确认按钮主题 |
| closeBtn | `boolean` | `false` | 是否显示右上角关闭按钮 |
| closeOnOverlayClick | `boolean` | `false` | 点击遮罩是否关闭 |
| closeOnConfirm | `boolean` | `true` | 点击确认后是否自动关闭 |
| confirmLoading | `boolean` | `false` | 确认按钮加载中 |
| zIndex | `number` | `1000` | 层级 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:visible | `(visible: boolean)` | 显示状态变化 |
| confirm | — | 点击确认按钮时触发 |
| cancel | — | 点击取消按钮时触发 |
| close | — | 关闭时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 正文下方的自定义内容区 |
