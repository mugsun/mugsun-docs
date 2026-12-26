---
title: Picker Selected 搜索选择
demo: pages/demo/form/picker-selected
---

# Picker Selected 搜索选择

弹层式可搜索选择器，支持本地筛选与远程防抖分页、单多选切换、上限拦截与已选胶囊预览条。

适合客户、部门、标签等中大型选项集；选项固定且少于二十项时可用 [Picker 选择器](./picker)。

## 基础用法

右侧手机演示多选上限校验、禁用选项与禁用态触发行：

<!-- demo-snippets:start -->
```vue
<template>
  <ms-picker-selected
    v-model:value="maxValue"
    :options="companies"
    :max="2"
    field-label="最多选 2 家"
    field-placeholder="请选择合作公司"
    title="最多选 2 家公司"
    @confirm="onMaxConfirm"
    @overlimit="onMaxOverlimit"
  />
  <ms-picker-selected
    :value="['1']"
    :options="companies"
    disabled
    field-label="禁用状态"
    field-placeholder="不可打开"
    :bordered="false"
    title="禁用选择"
  />
</template>

<script setup lang="ts">
const companies = [
  { id: '1', name: '示例科技（华南）有限公司' },
  { id: '2', name: '示例设计工作室' },
  { id: '3', name: '示例实业发展有限公司' },
  { id: '4', name: '星辰云算科技有限公司' },
  { id: '5', name: '示例供应链集团（暂停合作）', disabled: true },
  { id: '6', name: '云舟网络科技有限公司' },
  { id: '7', name: '清风贸易示例公司' },
  { id: '8', name: '晨光精密仪器示例厂' },
  { id: '9', name: '北辰电子科技示例公司' },
  { id: '10', name: '青禾文创示例工作室' },
] as Record<string, any>[]

const maxValue = ref(['1'] as string[])

function onMaxConfirm(ids: string[], _labels: string[]) : void {
  console.log('onMaxConfirm')
}

function onMaxOverlimit(limit: number) : void {
  console.log('onMaxOverlimit')
}
</script>
```
<!-- demo-snippets:end -->

## 远程搜索、分页加载与已选胶囊条

设 `:local-search="false"` 交由 `@search` 防抖查询，结合 `@loadmore` 与 `#item` 槽实现分页：

```vue
<template>
  <ms-picker-selected
    v-model="selectedIds"
    :options="remoteList"
    :local-search="false"
    :debounce="300"
    :loading="loading"
    :finished="finished"
    show-selected-bar
    field-label="审批抄送人"
    title="选择抄送人"
    @search="onRemoteSearch"
    @loadmore="onLoadMore"
  >
    <template #item="{ item, label }">
      <view>
        <text>{{ label }}</text>
        <text> · {{ item['dept'] }}</text>
      </view>
    </template>
  </ms-picker-selected>
</template>

<script setup lang="ts">
const selectedIds = ref<string[]>([])
const remoteList = ref<Record<string, any>[]>([])
const loading = ref(false)
const finished = ref(false)

function onRemoteSearch(keyword: string): void {
  loading.value = true
  setTimeout(() => {
    remoteList.value = [
      { id: 'u1', name: keyword ? keyword + '·张敏' : '张敏', dept: '研发部' },
      { id: 'u2', name: keyword ? keyword + '·周航' : '周航', dept: '产品部' },
    ]
    loading.value = false
    finished.value = true
  }, 200)
}

function onLoadMore(): void {
  if (loading.value || finished.value) return
  loading.value = true
  setTimeout(() => {
    loading.value = false
    finished.value = true
  }, 200)
}
</script>
```

::: details 跨端提示与避坑
- App 端使用原生 `<list-view>` 回收复用选项行，Web 与微信小程序端使用 `<scroll-view>`。
- iOS 与小程序软键盘覆盖层自动由 `useKeyboard()` 垫高，Android 随窗口缩高不重复扣减。
- 清空搜索框不销毁输入框节点，避免键盘收起；关闭 `local-search` 时默认开启 `250ms` 防抖。
- 内置 500 条跨页标签缓存，远程切换关键词或翻页后已选项回显与胶囊条仍保持原名称。
- 置于 `ms-form` 内自动继承表单禁用与只读；开启 `required` 会拦截空提交与清空末项。
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| options | `Record<string, any>[]` | `[]` | 选项列表，项支持 `disabled: true` 与自定义字段 |
| modelValue / value | `string[]` | `[]` | 选中值数组，支持 `v-model` 与 `v-model:value` |
| visible | `boolean` | `false` | 弹层显隐，支持 `v-model:visible` |
| title | `string` | `'请选择'` | 顶部栏标题（随语言自动切换） |
| cancelText | `string` | `'取消'` | 取消按钮文案（随语言自动切换） |
| confirmText | `string` | `'确定'` | 确认按钮文案（随语言自动切换） |
| showSearch | `boolean` | `true` | 是否显示顶部搜索框 |
| placeholder | `string` | `'搜索'` | 搜索框占位文案（随语言自动切换） |
| emptyText | `string` | `'暂无数据'` | 无匹配项时的空态文案（随语言自动切换） |
| valueKey | `string` | `'id'` | 选项值字段名 |
| labelKey | `string` | `'name'` | 选项显示文案字段名 |
| filterKey | `string` | `''` | 本地搜索额外匹配字段名，留空用 `labelKey` |
| localSearch | `boolean` | `true` | 是否在本地过滤；`false` 时通过 `@search` 自行查询并更新 `options` |
| debounce | `number` | `-1` | 搜索防抖毫秒数（`< 0` 时本地 `0ms`、远程默认 `250ms`） |
| finished | `boolean` | `false` | 列表是否已加载全部（为 `true` 时触底停发 `loadmore`） |
| finishedText | `string` | `'没有更多了'` | 全部加载完毕提示文案（随语言自动切换） |
| multiple | `boolean` | `true` | 是否多选 |
| autoConfirm | `boolean` | `false` | 单选模式下点选后是否立即确认并关闭 |
| max | `number` | `-1` | 多选上限（`<= 0` 不限） |
| showFooter | `boolean` | `true` | 是否显示底部计数、「仅看已选」与快捷操作栏 |
| showSelectedBar | `boolean` | `false` | 多选时顶部是否显示可移除的已选胶囊条 |
| required | `boolean` | `false` | 是否必填（阻止确定空集与清空最后一项） |
| disabled | `boolean` | `false` | 是否禁用打开与交互 |
| fieldLabel | `string` | `''` | 传非空串且无默认插槽时渲染内置 `ms-cell` 触发行 |
| fieldPlaceholder | `string` | `'请选择'` | 内置触发行未选占位文案（随语言自动切换） |
| bordered | `boolean` | `true` | 内置触发行是否显示底部分割线 |
| separator | `string` | `'、'` | 内置触发行多选回显拼接分隔符 |
| loading | `boolean` | `false` | 远程搜索或分页加载中状态 |
| zIndex | `number` | `0` | 弹层层级（`0` 由弹层栈自动分配） |
| haptic | `boolean` | `true` | 选择与操作轻触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:visible | `(value: boolean)` | 弹层显隐变化 |
| update:modelValue / update:value | `(ids: string[])` | 确认选择后回写选中值数组 |
| search | `(keyword: string)` | 搜索词变更（受 `debounce` 节流）或清空时触发 |
| change | `(ids: string[], labels: string[])` | 面板内勾选变化时触发（尚未确认） |
| confirm | `(ids: string[], labels: string[])` | 点击确定或单选 `autoConfirm` 时触发 |
| cancel | — | 点击取消并恢复已确认值时触发 |
| open | — | 弹层打开时触发 |
| close | — | 弹层关闭时触发 |
| overlimit | `(limit: number)` | 多选达到 `max` 上限时触发 |
| required-empty | — | `required` 为 `true` 时尝试清空或空提交触发 |
| loadmore | — | 滚到底部且非 `loading` / `finished` 时触发 |

## 插槽

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | `{ labels, label, value, disabled }` | 自定义触发区域 |
| item | `{ item, label, selected }` | 自定义单个选项行内容 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `getLabels(): string[]` | 返回面板当前选中项的标签数组 |
| `open()` | 打开面板（禁用时忽略） |
| `close()` | 关闭面板并丢弃未确认修改 |
| `clearAll()` | 清空当前勾选（`required` 为 `true` 时拦截） |
| `selectAll()` | 全选当前可见可用项（受 `max` 限制） |
| `clearSearch()` | 清空搜索词并立即触发 `search('')` |
