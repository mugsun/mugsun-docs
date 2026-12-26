---
title: Upload
demo: pages/demo/feedback/upload
---

# Upload

Cross-platform image grid picker and uploader supporting controlled or uncontrolled lists, concurrency-limited upload queues, inline progress bars, tap-to-retry, task abort, and custom direct-upload hooks.

Use `ms-upload` for receipts, attachments, and multi-photo forms; for standalone image display with lazy loading, use [Image](./image).

## Basic usage and built-in upload

Provide `action` to enable the built-in `uni.uploadFile` concurrency queue, and use `parse-response` to validate business status codes and store the remote URL:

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
  uni.showToast({ title: 'Image exceeds 5MB limit', icon: 'none' })
}

function onFail(detail: Record<string, any>): void {
  uni.showToast({ title: String(detail['errMsg'] ?? 'Upload failed'), icon: 'none' })
}
</script>
```

## Deferred upload and custom request

Set `:auto-upload="false"` to queue picked files in `pending` state until `uploadPending()` is invoked, or pass `custom-request` for OSS/S3 direct uploads with abort support:

```vue
<template>
  <ms-upload
    ref="uploadRef"
    v-model="pendingFiles"
    :auto-upload="false"
    :custom-request="uploadToOss"
    :before-remove="confirmRemove"
  />
  <ms-button size="sm" @click="uploadRef?.uploadPending()">Start Upload</ms-button>
  <ms-button size="sm" variant="outline" @click="uploadRef?.abort()">Abort All</ms-button>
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

## Disabled preview, status overlays, and custom slots

Omit `action` to render controlled `loading`, `failed`, or `done` states manually; `disabled` still permits fullscreen preview, and `add-pos="before"` or `#add` customizes placement:

```vue
<template>
  <ms-upload :file-list="statusList" :column="3" show-name :addable="false" />
  <ms-upload :file-list="readonlyList" disabled />
</template>

<script setup lang="ts">
const statusList: Record<string, any>[] = [
  { url: '/static/demo-crop.png', name: 'uploading.png', status: 'loading', percent: 68 },
  { url: '/static/demo-cover.png', name: 'retry.png', status: 'failed' },
]

const readonlyList: Record<string, any>[] = [
  { url: '/static/demo-cover.png', status: 'done' },
]
</script>
```

::: details Cross-platform tips and gotchas
- WeChat Mini Program picks images via `uni.chooseMedia` while other targets use `uni.chooseImage`; user cancellation is silenced while permission denials emit `fail`.
- `maxConcurrency` defaults to `3` and clamps to `8` to stay safely below WeChat Mini Program's 10 concurrent upload connection limit.
- Internal atomic state tracking with `_msUid` prevents dropped progress updates during parallel uploads and aborts all in-flight tasks automatically on unmount.
- When `disabled` (or inside a read-only `ms-form`), adding, removing, and retrying are locked while tapping thumbnails still opens `uni.previewImage`.
- Narrow screens (`< 360px`) clamp to at most 3 columns, whereas wide tablets expand column count and compute square tile heights automatically.
:::

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue / fileList | `Record<string, any>[] \| null` | `null` | File list (`v-model` / `v-model:fileList`); items hold `url`, `name`, `status`, `percent` |
| max | `number` | `9` | Maximum item count (`0` for unlimited) |
| column | `number` | `4` | Grid columns per row (`0` defaults to 4 and adapts to viewport width) |
| source | `'album' \| 'camera' \| 'both'` | `'both'` | Picker media source |
| sizeType | `string[]` | `['original', 'compressed']` | Image compression options |
| showName | `boolean` | `false` | Shows filename below each tile |
| showCount | `boolean` | `true` | Shows total count indicator at bottom-right |
| addable | `boolean` | `true` | Shows the add tile |
| addPos | `'after' \| 'before'` | `'after'` | Positions the add tile at the end or start |
| removable | `boolean` | `true` | Shows remove button (also aborts active uploads) |
| disabled | `boolean` | `false` | Blocks add, remove, and retry while preserving fullscreen preview |
| preview | `boolean` | `true` | Opens `uni.previewImage` when tapping completed tiles |
| sizeLimit | `number` | `0` | Per-file max size in bytes (`0` for unlimited) |
| action | `string` | `''` | Upload endpoint URL; non-empty enables the built-in queue |
| maxConcurrency | `number` | `3` | Concurrent upload limit (clamped to `1–8`) |
| name | `string` | `'file'` | Multipart file field name for `uni.uploadFile` |
| headers | `Record<string, string>` | `{}` | Extra HTTP headers for upload requests |
| formData | `Record<string, any>` | `{}` | Additional form fields sent with each file |
| autoUpload | `boolean` | `true` | Uploads picked files automatically when an uploader is configured |
| customRequest | `((ctx: MsUploadRequestContext) => MsUploadRequestHandle \| void) \| null` | `null` | Custom upload runner (for OSS/S3 direct upload; return `{ abort }` to support cancellation) |
| beforeUpload | `((file: Record<string, any>) => boolean \| Promise<boolean>) \| null` | `null` | Async pre-upload guard; return `false` to fail and skip |
| parseResponse | `((res: Record<string, any>) => ParseUploadResponseResult) \| null` | `null` | Parses server response into `{ ok, url?, message? }` |
| beforeRemove | `((item: Record<string, any>, index: number) => boolean \| Promise<boolean>) \| null` | `null` | Async confirmation hook before removal; return `false` to cancel |
| tileHeight | `string` | `''` | Custom tile height (auto-computed square height when empty) |
| haptic | `boolean` | `true` | Semantic haptic feedback on add, remove, retry, and limit errors |
| customClass | `string` | `''` | Extra root CSS class |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:modelValue / update:fileList | `(list: Record<string, any>[])` | Syncs file list on add, remove, or status updates |
| add | `(picked: Record<string, any>[])` | Fires with newly added file items |
| remove | `(index: number)` | Fires after removing an item |
| click | `(index: number)` | Fires when tapping any image tile |
| oversize | `(detail: Record<string, any>)` | Fires when a file exceeds `sizeLimit` or reaches `max` |
| retry | `(index: number)` | Fires when tapping a failed tile or calling `retry()` |
| progress | `(detail: Record<string, any>)` | Upload progress update (`index`, `percent`, `url`) |
| success | `(detail: Record<string, any>)` | Upload succeeded (`index`, `response`, `statusCode`, `url`) |
| fail | `(detail: Record<string, any>)` | Fires on upload failure or picker permission error |

## Slots

| Slot | Scope | Description |
| --- | --- | --- |
| item | `{ item, index }` | Custom renderer for each uploaded tile |
| add | — | Custom content inside the add tile |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `choose()` | Opens the system image picker programmatically |
| `getCount(): number` | Returns current file count |
| `retry(index: number)` | Retries a failed or pending item at `index` |
| `abort(index?: number)` | Aborts a specific in-flight/queued item or all active uploads |
| `uploadPending()` | Starts uploading all `pending` and `failed` items in batch |
