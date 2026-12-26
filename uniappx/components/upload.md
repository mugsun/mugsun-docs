---
title: Upload 上传
demo: pages/demo/feedback/upload
---

# Upload 上传

多端图片宫格上传组件，支持纯选图受控模式与内置并发队列上传，自带进度条、失败点击重试、任务中止和对象存储直传钩子。

适合工单凭证、头像相册与多图表单；仅展示单张图片并支持懒加载与占位时请使用 [Image 图片](./image)。

## 基础用法与内置并发上传

传 `action` 启用内置 `uni.uploadFile` 队列，经 `parse-response` 校验业务码并回写地址：

```vue
<template>
  <ms-upload
    v-model="files"
    action="https://api.example.com/upload"
    :headers="headers"
    :max="9"
    :max-concurrency="3"
    :size-limit="5242880"
    :parse-response="parseUpload"
    @oversize="onOversize"
    @fail="onFail"
  />
</template>

<script setup lang="ts">
const files = ref<Record<string, any>[]>([])
const headers = { Authorization: 'Bearer token' }

function parseUpload(res: Record<string, any>): { ok: boolean; url?: string; message?: string } {
  const body = JSON.parse(String(res['data'] ?? '{}')) as Record<string, any>
  return { ok: body['code'] == 0, url: String(body['url'] ?? ''), message: String(body['msg'] ?? '') }
}

function onOversize(): void {
  uni.showToast({ title: '单张图片不能超过 5MB', icon: 'none' })
}

function onFail(detail: Record<string, any>): void {
  uni.showToast({ title: String(detail['errMsg'] ?? '上传失败'), icon: 'none' })
}
</script>
```

## 延迟上传与对象存储直传

设 `:auto-upload="false"` 延迟提交并调 `uploadPending()`；对象存储直传走 `custom-request`：

```vue
<template>
  <ms-upload
    ref="uploadRef"
    v-model="pendingFiles"
    :auto-upload="false"
    :custom-request="uploadToOss"
    :before-remove="confirmRemove"
  />
  <ms-button size="sm" @click="uploadRef?.uploadPending()">开始上传</ms-button>
  <ms-button size="sm" variant="outline" @click="uploadRef?.abort()">全部中止</ms-button>
</template>

<script setup lang="ts">
const pendingFiles = ref<Record<string, any>[]>([])
const uploadRef = ref<MsUploadComponentPublicInstance | null>(null)

function uploadToOss(ctx: any): { abort: () => void } {
  const task = uni.uploadFile({
    url: 'https://oss.example.com/put',
    filePath: ctx.filePath,
    name: ctx.name,
    success: (res) => ctx.onSuccess({ statusCode: res.statusCode, data: res.data }),
    fail: (err) => ctx.onFail(err.errMsg),
  })
  return { abort: () => task.abort() }
}

function confirmRemove(): boolean {
  return true
}
</script>
```

## 状态展示、只读预览与自定义磁贴

不传 `action` 可纯受控展示各态；`disabled` 保留放大预览，支持 `add-pos="before"` 与 `#add`：

```vue
<template>
  <ms-upload :file-list="statusList" :column="3" show-name :addable="false" />
  <ms-upload :file-list="readonlyList" disabled />
</template>

<script setup lang="ts">
const statusList: Record<string, any>[] = [
  { url: '/static/demo-crop.png', name: '进度图.png', status: 'loading', percent: 68 },
  { url: '/static/demo-cover.png', name: '失败图.png', status: 'failed' },
]

const readonlyList: Record<string, any>[] = [
  { url: '/static/demo-cover.png', status: 'done' },
]
</script>
```

::: details 跨端提示与避坑
- 微信小程序用 `uni.chooseMedia`，其他端用 `uni.chooseImage`；取消静默，权限拒绝报 `fail`。
- `maxConcurrency` 默认 `3` 且上限钳位至 `8`，规避微信小程序 10 并发上传限制引发的请求报错。
- 内部维护原子状态副本与 `_msUid`，多图并发回写不丢进度，组件卸载时自动 `abort()` 所有在途任务。
- 设为 `disabled` 或置于只读 `ms-form` 内会拦截增删与重试，但仍允许点击缩略图放大预览。
- 窄屏（`< 360px`）自动收敛到最多 3 列，平板与折叠屏宽屏自动加列并等比计算方格高度。
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue / fileList | `Record<string, any>[] \| null` | `null` | 文件列表，支持 `v-model` 与 `v-model:fileList`；项含 `url` / `name` / `status` / `percent` |
| max | `number` | `9` | 最大数量，`0` 表示不限 |
| column | `number` | `4` | 每行列数（`0` 按 4 列基准，窄宽屏自动微调） |
| source | `'album' \| 'camera' \| 'both'` | `'both'` | 选取来源 |
| sizeType | `string[]` | `['original', 'compressed']` | 选图尺寸类型 |
| showName | `boolean` | `false` | 是否在缩略图下方显示文件名 |
| showCount | `boolean` | `true` | 是否在右下角显示数量统计 |
| addable | `boolean` | `true` | 是否显示添加磁贴 |
| addPos | `'after' \| 'before'` | `'after'` | 添加磁贴位置：末尾或首位 |
| removable | `boolean` | `true` | 是否显示删除按钮（上传中点击将中止任务） |
| disabled | `boolean` | `false` | 禁用增删与重试（仍保留点击放大预览） |
| preview | `boolean` | `true` | 点击已完成缩略图是否调用 `uni.previewImage` |
| sizeLimit | `number` | `0` | 单文件大小上限（字节），`0` 不限 |
| action | `string` | `''` | 上传接口地址；非空时启用内置并发上传链路 |
| maxConcurrency | `number` | `3` | 最大并发上传数（自动钳位到 `1–8`） |
| name | `string` | `'file'` | `uni.uploadFile` 文件字段名 |
| headers | `Record<string, string>` | `{}` | 上传请求头 |
| formData | `Record<string, any>` | `{}` | 附加表单数据 |
| autoUpload | `boolean` | `true` | 配置上传器时选图后是否立即自动上传 |
| customRequest | `((ctx: MsUploadRequestContext) => MsUploadRequestHandle \| void) \| null` | `null` | 自定义上传执行器（适合对象存储直传，可返回 `{ abort }`） |
| beforeUpload | `((file: Record<string, any>) => boolean \| Promise<boolean>) \| null` | `null` | 上传前校验钩子，返回 `false` 标记失败并拦截 |
| parseResponse | `((res: Record<string, any>) => ParseUploadResponseResult) \| null` | `null` | 响应解析钩子，返回 `{ ok, url?, message? }` 回写远端地址 |
| beforeRemove | `((item: Record<string, any>, index: number) => boolean \| Promise<boolean>) \| null` | `null` | 删除前确认钩子，返回 `false` 阻止删除 |
| tileHeight | `string` | `''` | 自定义磁贴高度（留空按列宽自动等比正方形） |
| haptic | `boolean` | `true` | 添加、删除、重试与超限触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue / update:fileList | `(list: Record<string, any>[])` | 增删或上传状态变更时同步列表 |
| add | `(picked: Record<string, any>[])` | 新增图片入列后触发 |
| remove | `(index: number)` | 删除某项后触发 |
| click | `(index: number)` | 点击任意图片磁贴时触发 |
| oversize | `(detail: Record<string, any>)` | 文件超 `sizeLimit` 或达到 `max` 上限时触发 |
| retry | `(index: number)` | 点击失败磁贴或调 `retry()` 时触发 |
| progress | `(detail: Record<string, any>)` | 单图上传进度变更（含 `index` / `percent` / `url`） |
| success | `(detail: Record<string, any>)` | 单图上传成功（含 `index` / `response` / `statusCode` / `url`） |
| fail | `(detail: Record<string, any>)` | 上传失败或选图权限失败时触发 |

## 插槽

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| item | `{ item, index }` | 自定义单个已选图片磁贴 |
| add | — | 自定义添加磁贴内容 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `choose()` | 手动调起相册或相机选图 |
| `getCount(): number` | 获取当前文件总数 |
| `retry(index: number)` | 重试指定下标的失败或待上传项 |
| `abort(index?: number)` | 中止指定下标或全部在途与排队任务 |
| `uploadPending()` | 手动批量上传全部 `pending` 与 `failed` 项 |
