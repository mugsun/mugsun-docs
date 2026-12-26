---
title: Loading 加载
demo: pages/demo/basic/loading
---

# Loading 加载

用于表示数据加载中或操作正在处理。

## 基础用法

支持仅图标、横向排列、竖向排列和纯文字四种形式。

```vue
<template>
  <ms-loading text="" />
  <ms-loading layout="horizontal" text="加载中…" />
  <ms-loading layout="vertical" text="加载中…" />
  <ms-loading :indicator="false" text="加载中…" />
</template>
```

## 尺寸

通过 `size` 设置 `sm`、`md`、`lg` 三档尺寸。

```vue
<template>
  <ms-loading size="sm" text="小号" />
  <ms-loading size="md" text="中号" />
  <ms-loading size="lg" text="大号" />
</template>
```

## 颜色与暂停

通过 `tone` 切换色调（`default` / `primary` / `inverse`），`paused` 控制暂停动画。

```vue
<template>
  <ms-loading tone="primary" layout="horizontal" text="主色加载" />
  <ms-loading tone="inverse" layout="horizontal" text="反色加载" />
  <ms-loading :paused="true" layout="horizontal" text="已暂停" />
</template>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| text | `string` | `'加载中…'` | 提示文案，传空串仅显示图标 |
| layout | `'horizontal' \| 'vertical'` | `'vertical'` | 图标与文案排列方向 |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸 |
| tone | `'default' \| 'primary' \| 'inverse'` | `'default'` | 色调 |
| indicator | `boolean` | `true` | 是否显示旋转指示器 |
| paused | `boolean` | `false` | 是否暂停旋转动画 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 自定义提示文字区域，替换 `text` |
