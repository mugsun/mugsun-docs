---
title: Link 链接
demo: pages/demo/basic/link
---

# Link 链接

`ms-link` 是文字链接，默认主色，支持下划线、前后图标与行内混排垂直居中。

设置 `href` 后点击按 `openType` 跳转应用内页面；Web 端外部 `http(s)://` 地址会自动新窗口打开。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 开箱即用 -->
  <ms-link @click="onTap">查看详情</ms-link>
  <ms-link content="属性传入文案" />

  <!-- 主题、下划线与图标 -->
  <ms-link theme="default">默认</ms-link>
  <ms-link theme="success">成功</ms-link>
  <ms-link theme="danger">危险</ms-link>
  <ms-link underline>带下划线</ms-link>
  <ms-link icon="information-line">帮助说明</ms-link>
  <ms-link suffix-icon="chevron-forward" href="/pages/demo/basic/button">跳到按钮页</ms-link>

  <!-- 协议勾选行内混排 -->
  <view style="flex-direction: row; align-items: center;">
    <ms-checkbox v-model="agreed">我已阅读并同意</ms-checkbox>
    <ms-link size="sm" @click="onTap">《用户协议》</ms-link>
  </view>
</template>

<script setup lang="ts">
const agreed = ref(true)

function onTap(): void {
  console.log('link clicked')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| theme | `'default' \| 'primary' \| 'danger' \| 'warning' \| 'success'` | `'primary'` | 主题色 |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸 |
| underline | `boolean` | `false` | 是否显示下划线 |
| disabled | `boolean` | `false` | 是否禁用 |
| href | `string` | `''` | 页面路径或外部链接（Web 端外部 `http(s)://` 自动新窗口打开） |
| openType | `'navigate' \| 'redirect' \| 'switchTab' \| 'reLaunch'` | `'navigate'` | 跳转方式：navigate / redirect / switchTab / reLaunch |
| icon | `string` | `''` | 前缀图标名 |
| suffixIcon | `string` | `''` | 后缀图标名 |
| content | `string` | `''` | 文字内容，没有默认插槽内容时使用 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | — | 点击时触发，禁用时不触发；设置了 `href` 时先触发再跳转 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 链接文字，默认显示 `content` |
