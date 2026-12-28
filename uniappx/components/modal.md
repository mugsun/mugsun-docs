---
title: Modal 对话框
demo: pages/demo/feedback/modal
---

# Modal 对话框

居中模态对话框，适合高危删除确认、异步接口提交与轻量化输入弹窗，内置超时解锁与超长正文滚动。

需要列表多选或底部轻量菜单时改用 [Action Sheet 动作面板](./action-sheet)，纯提示消息用 [Toast 轻提示](./toast)。

## 基础确认与危险操作

支持 `v-model` 与 `v-model:visible`；不可逆操作传 `theme="danger"`，文案较长可切竖排按钮：

```vue
<template>
  <ms-button @click="visible = true">确认删除</ms-button>
  <ms-modal
    v-model:visible="visible"
    title="删除这条记录？"
    content="删除后无法恢复，请确认操作。"
    theme="danger"
    confirm-text="删除"
    show-cancel
    @confirm="onDelete"
  />
</template>

<script setup lang="ts">
const visible = ref(false)

function onDelete(): void {
  uni.showToast({ title: '已删除', icon: 'none' })
}
</script>
```

## 异步确认钩子（`beforeConfirm`）

传入返回 `Promise<boolean>` 的 `beforeConfirm`，确认时自动转圈并锁定遮罩与返回键，返回 `true` 才关闭：

```vue
<template>
  <ms-button @click="open = true">异步提交</ms-button>
  <ms-modal
    v-model="open"
    title="提交审批"
    content="确认后将调用接口并等待处理完成。"
    show-cancel
    :before-confirm="handleBeforeConfirm"
    :before-confirm-timeout="10000"
  />
</template>

<script setup lang="ts">
const open = ref(false)

async function handleBeforeConfirm(): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, 800))
  return true
}
</script>
```

## 内置 Prompt 输入模式

开启 `editable` 即可在弹窗内直接收集单行文本，并在 `@confirm` 或 `beforeConfirm` 中拿到最新输入值：

```vue
<template>
  <ms-button variant="outline" @click="promptOpen = true">重命名</ms-button>
  <ms-modal
    v-model:visible="promptOpen"
    v-model:input-value="folderName"
    title="重命名文件夹"
    editable
    input-placeholder="请输入新名称"
    :input-maxlength="24"
    show-cancel
    @confirm="onRename"
  />
</template>

<script setup lang="ts">
const promptOpen = ref(false)
const folderName = ref('')

function onRename(val: string): void {
  uni.showToast({ title: '已改为 ' + val, icon: 'none' })
}
</script>
```

::: details 跨端提示与避坑
- 正文超过 160 字或显式传 `scrollable` 时自动切入定高 `scroll-view`（上限为视口高度 45%），防止底部操作按钮被挤出屏幕。
- 异步确认加载期间自动锁定关闭按钮、遮罩点击、Esc 键与 Android 返回键，防止请求未完成时误关弹窗。
- `beforeConfirmTimeout` 默认 `15000`ms，若接口挂起超时会自动解除加载锁，不会永久卡死界面。
- 零模板弹窗请导入 `showMsModal()`（避免与 `<ms-modal>` 同名遮蔽）。
- App/Web 注册 `ms-feedback-dialog` 可覆盖 tabBar；未注册请挂 `<ms-feedback-host />`。
- 完整注册片段见[接入清单与排障](/uniappx/troubleshooting)。
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| visible / modelValue | `boolean` | `false` | 弹窗显隐，支持 `v-model` 与 `v-model:visible` |
| title | `string` | `''` | 标题，留空为无标题弹窗 |
| content | `string` | `''` | 正文文案 |
| confirmText | `string` | `''` | 确认按钮文字（留空跟随当前语言默认「确定」） |
| cancelText | `string` | `''` | 取消按钮文字（留空跟随当前语言默认「取消」） |
| showCancel | `boolean` | `false` | 是否显示取消按钮 |
| buttonLayout | `'flush' \| 'inset' \| 'horizontal' \| 'vertical'` | `'flush'` | 操作栏排布：`flush` 通栏发丝线（默认，`horizontal` 为兼容别名）/ `inset` 留白按钮 / `vertical` 竖排 |
| theme | `'default' \| 'danger' \| 'error'` | `'default'` | 确认按钮主题 |
| closeBtn | `boolean` | `false` | 是否显示右上角关闭按钮 |
| closeOnOverlayClick | `boolean` | `false` | 点击遮罩是否关闭（亦兼容别名 `closeOnClickOverlay`） |
| closeOnConfirm | `boolean` | `true` | 确认通过后是否自动关闭 |
| confirmLoading | `boolean` | `false` | 外部受控确认按钮加载中 |
| confirmDisabled | `boolean` | `false` | 是否禁用确认按钮 |
| editable | `boolean` | `false` | 开启内置 Prompt 输入模式 |
| inputValue | `string` | `''` | Prompt 输入值，支持 `v-model:input-value` |
| inputPlaceholder | `string` | `''` | Prompt 占位文案 |
| inputMaxlength | `number` | `-1` | Prompt 最大长度 |
| inputType | `'text' \| 'number' \| 'digit' \| 'idcard' \| 'password'` | `'text'` | Prompt 输入类型 |
| beforeConfirm | `((value?: string) => Promise<boolean> \| boolean) \| null` | `null` | 确认前拦截钩子，返回 `false` 阻止关闭 |
| beforeConfirmTimeout | `number` | `15000` | `beforeConfirm` 超时解锁毫秒数（`0` 不限） |
| scrollable | `boolean` | `false` | 强制启用滚动正文区（超过 160 字自动启用） |
| maxContentHeight | `number` | `240` | 滚动正文区最大高度（px） |
| haptic | `boolean` | `true` | 确认、取消与关闭触觉反馈 |
| closeOnBack | `boolean` | `true` | 系统返回键是否允许关闭（加载期间自动锁定） |
| zIndex | `number` | `0` | 层级（`0` 时由弹层栈自动分配） |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:visible / update:modelValue | `(visible: boolean)` | 显隐变化时同步 |
| update:inputValue | `(value: string)` | Prompt 输入变化时同步 |
| confirm | `(value?: string)` | 确认通过后触发；`editable` 为 `true` 时传入输入值 |
| cancel | — | 点击取消按钮时触发 |
| close | — | 弹窗关闭时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 正文与输入框下方的自定义内容区 |
