---
title: Link 链接
demo: pages/demo/basic/link
---

# Link 链接

文字跳转链接，支持主题色、下划线与图标。

## 链接类型

```vue
<template>
  <ms-link>主要</ms-link>
  <ms-link theme="default">默认</ms-link>
  <ms-link theme="success">成功</ms-link>
  <ms-link theme="warning">警告</ms-link>
  <ms-link theme="danger">危险</ms-link>
</template>
```

## 尺寸与下划线

```vue
<template>
  <ms-link size="sm" underline>小号链接</ms-link>
  <ms-link size="md" underline>中号链接</ms-link>
  <ms-link size="lg" underline>大号链接</ms-link>
</template>
```

## 图标与禁用

```vue
<template>
  <ms-link icon="information-circle">帮助说明</ms-link>
  <ms-link suffix-icon="chevron-forward">查看更多</ms-link>
  <ms-link disabled>禁用链接</ms-link>
</template>
```

## 页面跳转

```vue
<template>
  <ms-link href="/pages/demo/basic/button" suffix-icon="chevron-forward">按钮页</ms-link>
  <ms-link href="https://docs.mugsun.com" underline>官方文档</ms-link>
</template>
```

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| theme | `'default' \| 'primary' \| 'danger' \| 'warning' \| 'success'` | `'primary'` | 主题色 |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸 |
| underline | `boolean` | `false` | 是否显示下划线 |
| disabled | `boolean` | `false` | 是否禁用 |
| href | `string` | `''` | 应用内路径或外部链接（Web 端外部 `http(s)://` 自动新窗口打开） |
| openType | `'navigate' \| 'redirect' \| 'switchTab' \| 'reLaunch'` | `'navigate'` | 跳转方式：navigate / redirect / switchTab / reLaunch |
| icon | `string` | `''` | 前缀图标名 |
| suffixIcon | `string` | `''` | 后缀图标名 |
| content | `string` | `''` | 文字内容，无默认插槽时使用 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | — | 点击时触发，禁用时不触发；设了 `href` 时先触发再跳转 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 链接文字，默认显示 `content` |
