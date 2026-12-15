---
title: Upload 上传
demo: pages/demo/feedback/upload
---

# Upload 上传

图片宫格选取与状态展示组件，通过 `v-model:fileList` 受控管理文件列表。

组件仅负责选图、预览与状态展示，请在 `@add` 回调中发起业务上传并更新对应项的 `status` 与 `percent`。

## 基础用法

绑定 `v-model:fileList` 实现添加、删除与点击大图预览；设置 `show-name` 在缩略图下方显示文件名。

```vue
<template>
  <ms-upload v-model:fileList="files" :max="9" @add="onAdd" />
  <ms-upload v-model:fileList="namedFiles" :column="3" show-name />
</template>

<script setup lang="ts">
const files = ref<Record<string, any>[]>([
  { url: '/static/demo-cover.png', status: 'done' },
])

const namedFiles = ref<Record<string, any>[]>([
  { url: '/static/demo-cover.png', name: '合同扫描件.png', status: 'done' },
])

function onAdd(picked: Record<string, any>[]): void {
  // 在此调用 uni.uploadFile 上传 picked 并回写 status / percent
  console.log('新增图片数：', picked.length)
}
</script>
```

## 上传状态与禁用

通过项的 `status` 与 `percent` 展示上传进度和失败态；`disabled` 禁用整体交互。

```vue
<template>
  <ms-upload :file-list="statusList" :addable="false" />
  <ms-upload :file-list="doneList" disabled />
</template>

<script setup lang="ts">
const statusList = [
  { url: '/static/demo-crop.png', status: 'loading', percent: 68 },
  { url: '/static/demo-cover.png', status: 'loading' },
  { url: '/static/demo-crop.png', status: 'failed' },
] as Record<string, any>[]

const doneList = [
  { url: '/static/demo-cover.png', status: 'done' },
] as Record<string, any>[]
</script>
```

## 限制与命令选图

设置 `size-limit`（字节）拦截超限文件并触发 `@oversize`；隐藏默认加号后可通过 `ref.choose()` 手动拉起相册。

```vue
<template>
  <ms-upload
    ref="uploadRef"
    v-model:fileList="list"
    :max="3"
    :size-limit="204800"
    :addable="false"
    @oversize="onOversize"
  />
  <ms-button size="sm" @click="uploadRef?.choose()">选择图片</ms-button>
</template>

<script setup lang="ts">
const list = ref<Record<string, any>[]>([])
const uploadRef = ref<MsUploadComponentPublicInstance | null>(null)

function onOversize(): void {
  uni.showToast({ title: '图片不能超过 200KB', icon: 'none' })
}
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| fileList | `Record<string, any>[]` | `[]` | 文件列表（支持 `v-model:fileList`），项含 `url` / `name` / `status` / `percent` |
| max | `number` | `9` | 最大数量，`0` 表示不限 |
| column | `number` | `4` | 每行列数 |
| source | `'album' \| 'camera' \| 'both'` | `'both'` | 选取来源 |
| showName | `boolean` | `false` | 是否在图片下方显示文件名 |
| addable | `boolean` | `true` | 是否显示添加磁贴 |
| removable | `boolean` | `true` | 是否显示删除按钮（上传中不可删） |
| disabled | `boolean` | `false` | 是否禁用 |
| preview | `boolean` | `true` | 点击缩略图是否调用原生预览 |
| sizeLimit | `number` | `0` | 单文件大小上限（字节），`0` 不限 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:fileList | `(list: Record<string, any>[])` | 增删文件时触发，用于 `v-model:fileList` |
| add | `(picked: Record<string, any>[])` | 新增图片后触发，返回本次选中项 |
| remove | `(index: number)` | 删除图片时触发 |
| click | `(index: number)` | 点击缩略图时触发（禁用态不触发） |
| oversize | — | 文件超过 `sizeLimit` 或达到 `max` 时触发 |

## 方法

通过组件 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `choose()` | 手动触发选图，等同于点击添加磁贴 |
| `getCount(): number` | 获取当前文件总数 |
