---
title: Button 按钮
demo: pages/demo/basic/button
---

# Button 按钮

`ms-button` 是语义按钮，提供形态、主题、尺寸、加载、图标、表单提交与微信开放能力。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 开箱即用（零属性默认主按钮） -->
  <ms-button @click="onTap('确认提交')">确认提交</ms-button>

  <!-- 形态 -->
  <ms-button variant="solid">填充</ms-button>
  <ms-button variant="outline">描边</ms-button>
  <ms-button variant="dashed">虚框</ms-button>
  <ms-button variant="text">文本</ms-button>

  <!-- 主题与通栏 -->
  <ms-button theme="primary">主色</ms-button>
  <ms-button theme="success">成功</ms-button>
  <ms-button theme="warning">警告</ms-button>
  <ms-button theme="danger">危险</ms-button>
  <ms-button block>立即保存</ms-button>

  <!-- 图标与加载 -->
  <ms-button icon="add-circle">新建项目</ms-button>
  <ms-button :loading="submitting" loading-text="提交中…" @click="onSubmit">点我提交</ms-button>

  <!-- 微信小程序开放能力 -->
  <ms-button open-type="getPhoneNumber" @getphonenumber="onPhone">一键获取手机号</ms-button>
</template>

<script setup lang="ts">
const submitting = ref(false)

function onTap(label: string): void {
  console.log(label)
}

function onSubmit(): void {
  submitting.value = true
}

function onPhone(e: any): void {
  console.log(e)
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| theme | `'default' \| 'primary' \| 'danger' \| 'success' \| 'warning' \| 'light'` | `'primary'` | 主题色 |
| variant | `'solid' \| 'outline' \| 'dashed' \| 'text'` | `'solid'` | 样式：solid / outline / dashed / text |
| size | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸：xs / sm / md / lg |
| shape | `'round' \| 'rectangle' \| 'square' \| 'circle'` | `'round'` | 外形：round 胶囊 / rectangle 圆角矩形 / square 小圆角 / circle 圆形 |
| block | `boolean` | `false` | 是否通栏宽度 |
| ghost | `boolean` | `false` | 幽灵按钮（透明底描边） |
| disabled | `boolean` | `false` | 是否禁用 |
| loading | `boolean` | `false` | 是否加载中 |
| loadingText | `string` | `'加载中…'` | 加载态文案；空串则只显示居中转圈 |
| icon | `string` | `''` | 左侧图标名；与文案并存 |
| iconOnly | `boolean` | `false` | 仅图标（正方形触控区） |
| formType | `'' \| 'submit' \| 'reset'` | `''` | 原生表单类型：submit / reset；空为普通按钮 |
| openType | `string` | `''` | 微信开放能力：share / contact / getPhoneNumber / chooseAvatar / openSetting 等（小程序有效） |
| haptic | `boolean` | `true` | 点击时短震动，在 App 和小程序上生效 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | `e: UniPointerEvent` | 点击按钮时触发，禁用时不触发 |
| getphonenumber | `e: any` | 微信小程序 `open-type="getPhoneNumber"` 回调 |
| chooseavatar | `e: any` | 微信小程序 `open-type="chooseAvatar"` 回调 |
| contact | `e: any` | 微信小程序 `open-type="contact"` 回调 |
| opensetting | `e: any` | 微信小程序 `open-type="openSetting"` 回调 |
| error | `e: any` | 微信小程序开放能力发生错误时回调 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 按钮文字 |
