---
title: Search 搜索
demo: pages/demo/form/search
---

# Search 搜索

关键词检索输入框，支持防抖回调、失焦保护的右侧操作钮、居中左滑聚焦动效以及持久化搜索历史词条。

适合列表页顶部过滤与独立搜索页；需要在底部弹层内多选过滤列表时改用 [Picker Selected 搜索选择](./picker-selected)。

## 防抖检索与操作按钮

绑定 `v-model` 并设置 `debounce` 即可在输入时防抖触发 `@search`；`action` 默认在聚焦或有值时平滑展开：

```vue
<template>
  <ms-search
    ref="searchRef"
    v-model="keyword"
    :debounce="250"
    action="取消"
    placeholder="搜索工单编号或标题"
    @search="onLiveSearch"
    @confirm="onSubmit"
    @action="onCancel"
  />
</template>

<script setup lang="ts">
const keyword = ref('')
const searchRef = ref<MsSearchComponentPublicInstance | null>(null)

function onLiveSearch(val: string): void {
  console.log('debounced search:', val)
}

function onSubmit(val: string): void {
  uni.showToast({ title: '搜索 ' + val, icon: 'none' })
}

function onCancel(): void {
  keyword.value = ''
  searchRef.value?.blur()
}
</script>
```

## 持久化搜索历史

传入 `history-key` 自动启用本地存储的最近搜索词条，回车确认时自动去重入栈，支持单条删除与一键清空：

```vue
<template>
  <ms-search
    v-model="query"
    history-key="ms_demo_orders"
    history-show-mode="focus"
    :history-max="8"
    action="搜索"
    action-visibility="always"
    @confirm="onQuery"
    @history-select="onQuery"
  />
</template>

<script setup lang="ts">
const query = ref('')

function onQuery(val: string): void {
  console.log('run query:', val)
}
</script>
```

## 居中滑移、只读入口与插槽

设 `center` 让占位内容未聚焦时居中、聚焦后平滑左移；设 `readonly` 配合 `@click` 可直接作首页跳转搜索框：

```vue
<template>
  <ms-search v-model="a" center placeholder="聚焦自动平滑左移" />
  <ms-search shape="square" readonly placeholder="点击进入搜索页" @click="goSearchPage" />
</template>

<script setup lang="ts">
const a = ref('')

function goSearchPage(): void {
  uni.navigateTo({ url: '/pages/search/index' })
}
</script>
```

::: details 跨端提示与避坑
- 聚焦显隐模式在失焦后保留 `160ms` 窗口，防止右侧操作钮或历史词条点击被失焦吞掉。
- `center` 模式聚焦后走 GPU `translateX` 平滑左移，微信小程序用 `createSelectorQuery` 测宽。
- 设 `debounce > 0` 时 `v-model` 仍即时回写以保障中文输入法体验，`@input` 与 `@search` 按防抖延迟派发。
- Web 按 `Escape` 先清空再失焦；非 Web 调 `blur()` 会同步调用 `uni.hideKeyboard()`。
- 置于 `ms-form` 内自动继承禁用与只读；只读态改用 `<text>` 渲染并派发 `@click`，不会误弹系统软键盘。
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | 绑定关键词（`v-model`） |
| placeholder | `string` | `'搜索'` | 占位提示文字（随语言自动切换） |
| shape | `'round' \| 'square'` | `'round'` | 外形：`round` 胶囊 / `square` 圆角矩形 |
| action | `string` | `''` | 右侧操作按钮文案（空串不显示） |
| actionVisibility | `'focus' \| 'always'` | `'focus'` | 操作按钮显隐时机：聚焦或有值展开 / 常驻 |
| center | `boolean` | `false` | 未聚焦且无值时居中，聚焦后平滑左移 |
| clearable | `boolean` | `true` | 有值时是否显示清空图标 |
| disabled | `boolean` | `false` | 是否禁用输入与操作 |
| readonly | `boolean` | `false` | 是否只读（渲染静态文本，适合配合 `@click` 跳搜索页） |
| maxlength | `number` | `-1` | 最大输入字符数，`-1` 不限 |
| leftIcon | `string` | `'search'` | 左侧图标名，传空串隐藏 |
| confirmType | `'return' \| 'search' \| 'send' \| 'next' \| 'go' \| 'done'` | `'search'` | 键盘右下角确认键样式 |
| confirmHold | `boolean` | `false` | 点击确认键时是否保持键盘不收起 |
| debounce | `number` | `0` | `@input` 与 `@search` 防抖毫秒数（`0` 立即派发） |
| autoFocus | `boolean` | `false` | 挂载后是否自动聚焦 |
| adjustPosition | `boolean` | `true` | 键盘弹起时是否自动上推页面 |
| cursorSpacing | `number` | `16` | 光标与软键盘之间的距离（px） |
| historyKey | `string` | `''` | 本地持久化存储键名，非空即启用最近搜索历史 |
| historyShowMode | `'always' \| 'focus'` | `'always'` | 历史词条显隐时机：常驻或聚焦时展示 |
| historyMax | `number` | `8` | 历史记录最多保留条数（自动大小写去重） |
| historyTitle | `string` | `'最近搜索'` | 历史记录标题文案（随语言自动切换） |
| historyDeletable | `boolean` | `true` | 历史词条是否显示单条删除按钮 |
| haptic | `boolean` | `true` | 清空、操作按钮与历史交互轻触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: string)` | 输入值变化时立即同步 |
| input | `(value: string)` | 输入变化时触发（受 `debounce` 节流） |
| search | `(value: string)` | 与 `input` 同步或点选历史词条时触发 |
| focus | `(event: UniInputFocusEvent)` | 获得焦点时触发 |
| blur | `(event: UniInputBlurEvent)` | 失去焦点时触发 |
| clear | — | 点击清空按钮或调 `clear()` 时触发 |
| confirm | `(value: string)` | 按键盘确认键或点选历史词条时触发（并写入历史） |
| action | `(value: string)` | 点击右侧操作按钮时触发 |
| click | — | 点击搜索框容器时触发（禁用态不触发） |
| keyboardheightchange | `(event: UniInputKeyboardHeightChangeEvent)` | 软键盘高度变化时透传 |
| history-select | `(keyword: string)` | 点击单条搜索历史时触发 |
| history-remove | `(keyword: string)` | 删除单条搜索历史时触发 |
| history-clear | — | 清空全部搜索历史时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| left | 自定义输入框左侧区域（替代 `leftIcon`） |
| right | 输入框内右侧附加区域（位于清空图标后） |
| action | 自定义右侧操作区（替代默认 `action` 按钮） |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `focus()` | 聚焦输入框（禁用或只读时忽略） |
| `blur()` | 失焦并收起软键盘 |
| `clear()` | 清空输入值并触发 `clear` |
| `addHistory(keyword: string)` | 手动追加一条历史记录并持久化 |
| `removeHistory(keyword: string)` | 删除指定历史词条 |
| `clearHistory()` | 清空全部持久化历史记录 |
