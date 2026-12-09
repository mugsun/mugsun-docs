---
title: Empty 空状态
demo: pages/demo/basic/empty
---

# Empty 空状态

用于列表无数据、加载中、加载失败或没有更多时的占位提示。

## 基础用法

不传属性即显示默认图标与「暂无数据」文案，也可自定义图标和描述。

```vue
<template>
  <ms-empty />
  <ms-empty icon="search" description="没有找到匹配内容" />
</template>
```

## 多种状态

通过 `status` 在 `empty`、`loading`、`error`、`more` 四种列表状态间切换。

```vue
<template>
  <ms-empty
    :status="status"
    title="当前没有数据"
    description="可稍后下拉刷新重试"
    error-text="网络异常，请检查连接后重试"
    more-text="没有更多数据了"
    action-text="重新加载"
    @action="onRetry"
  />
</template>

<script setup lang="ts">
type EmptyStatus = 'empty' | 'loading' | 'error' | 'more'

const status = ref('empty' as EmptyStatus)

function onRetry(): void {
  status.value = 'loading'
}
</script>
```

## 插图与操作按钮

传入 `image` 使用插图，传入 `action-text` 渲染底部操作按钮。

```vue
<template>
  <ms-empty
    image="/static/empty-illustration.svg"
    title="暂无记录"
    description="还没有任何内容，去创建第一条吧"
    action-text="立即创建"
    @action="onCreate"
  />
</template>

<script setup lang="ts">
function onCreate(): void {
  uni.showToast({ title: '立即创建', icon: 'none' })
}
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| status | `'empty' \| 'loading' \| 'error' \| 'more'` | `'empty'` | 展示状态 |
| title | `string` | `''` | 主标题（空态/错误态可选） |
| description | `string` | `''` | 描述文案 |
| icon | `string` | `'inbox-line'` | 图标名，传 `'none'` 可隐藏 |
| image | `string` | `''` | 插图路径（优先于图标） |
| actionText | `string` | `''` | 操作按钮文字 |
| emptyText | `string` | `'暂无数据'` | 未传标题与描述时的默认文案 |
| errorText | `string` | `'加载出错了'` | `status="error"` 时的默认文案 |
| moreText | `string` | `'没有更多了'` | `status="more"` 时的默认文案 |
| loadingText | `string` | `'加载中…'` | `status="loading"` 时的文案 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| action | — | 点击操作按钮时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| image | 自定义顶部图标或插图区域 |
| description | 自定义标题与描述文案区域 |
| action | 自定义底部操作区域 |
