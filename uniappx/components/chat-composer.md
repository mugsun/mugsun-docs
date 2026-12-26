---
title: Chat Composer 对话输入栏
demo: pages/demo/media/chat-composer
---

# Chat Composer 对话输入栏

适配 AI 与即时通讯的吸底输入栏，支持语音切换、附件与停止生成。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <ms-chat-composer
    :safe-area-inset-bottom="false"
    :keyboard-avoid="false"
    :bordered="false"
    @send="onSend"
  />
  <ms-chat-composer
    v-model="previewDraft"
    :safe-area-inset-bottom="false"
    :keyboard-avoid="false"
    show-count
    :maxlength="200"
    @send="onPreviewSend"
  >
    <template #toolbar>
      <ms-tag :theme="deepThink ? 'primary' : 'default'" size="sm" checkable :checked="deepThink" @click="toggleDeepThink">深度思考</ms-tag>
    </template>
  </ms-chat-composer>
  <ms-chat-composer
    model-value=""
    placeholder="当前会话已归档，暂不可输入"
    :disabled="true"
    :safe-area-inset-bottom="false"
    :keyboard-avoid="false"
  />
</template>

<script setup lang="ts">
const deepThink = ref(true)

const previewDraft = ref('帮我整理本周发布清单与回归要点')

function onSend(text: string) : void {
  console.log('onSend')
}

function onPreviewSend(text: string) : void {
  console.log('onPreviewSend')
}

function toggleDeepThink(): void {
  deepThink.value = !deepThink.value
}
</script>
```
<!-- demo-snippets:end -->

## 使用要点

- 输入框高度随多行文本自适应增高并在 `120px` 封顶，避免长文撑爆页面。
- 流式输出期间设 `streaming` 会将发送钮切换为停止钮，点击派发 `stop`。
- 桌面 Web 支持 `Enter` 发送与 `Shift+Enter` 换行，自动跳过输入法组字。

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | 输入框双向绑定值（支持 `v-model`） |
| placeholder | `string` | `'问点什么…'` | 占位提示文案（默认文案自动本地化） |
| streaming | `boolean` | `false` | 是否处于流式生成中；为 `true` 时右侧发送按钮切换为停止按钮 |
| disabled | `boolean` | `false` | 是否禁用输入与发送/停止交互 |
| maxlength | `number` | `2000` | 最大可输入字符长度（`<= 0` 时不显示字数统计） |
| showCount | `boolean` | `false` | 是否常驻显示字数统计；为 `false` 时在达到 `maxlength` 的 90% 后自动显现 |
| clearOnSend | `boolean` | `false` | 派发 `send` 后是否自动清空输入框并恢复初始高度 |
| autoFocus | `boolean` | `false` | 挂载后是否自动聚焦输入框 |
| holdKeyboard | `boolean` | `true` | 点击发送或停止时是否保持软键盘不收起（App 与小程序生效） |
| enterToSend | `boolean` | `true` | 桌面 Web 是否启用 `Enter` 发送、`Shift+Enter` 换行 |
| safeAreaInsetBottom | `boolean` | `true` | 软键盘未弹起时是否预留底部安全区高度 |
| keyboardAvoid | `boolean` | `true` | 软键盘弹起时是否自动避让键盘高度（非 Web 端生效） |
| bordered | `boolean` | `true` | 是否显示顶部分割线 |
| haptic | `boolean` | `true` | 发送或停止时是否触发触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: string)` | 输入变化、调用 `clear()` 或 `clearOnSend` 清空时触发，配合 `v-model` 使用 |
| send | `(text: string)` | 点击发送或确认提交且去首尾空白非空时触发，返回 `trim()` 后的发送文本 |
| stop | — | `streaming` 为 `true` 时点击停止按钮触发 |
| focus | `(event: any)` | 原生 `<textarea>` 获得焦点时触发 |
| blur | `(event: any)` | 原生 `<textarea>` 失去焦点时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| top | 位于输入盒正上方的扩展区（常用于挂载 `<ms-attachment-bar>` 或回复引用条） |
| prefix | 位于输入框左侧的内嵌区（如语音切换或更多入口按钮） |
| suffix | 位于输入框右侧、发送按钮左侧的内嵌区（如语音输入图标） |
| toolbar | 位于输入框下方左侧的扩展工具栏（与右侧字数统计同行展示） |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `clear()` | 清空输入文本、恢复默认行高并派发 `update:modelValue('')` |
| `blur()` | 取消输入框聚焦并收起软键盘（Web 端失焦 `<textarea>`，非 Web 端调用 `uni.hideKeyboard()`） |
