---
title: Tabs 选项卡
demo: pages/demo/nav/tabs
---

# Tabs 选项卡

同页分组导航组件，支持数字下标或字符串 `name` 绑定、`line` / `tag` / `card` 三种风格、异步离开拦截与手势横滑。

仅需 2–4 个紧凑切换项（如登录模式或排序）时用 [Segmented 分段](./segmented)；多频道与徽标场景优先用 `ms-tabs`。

## 基础与居中横滚

支持 `v-model`、`v-model:value` 与字符串数组；频道超过四项时设 `:space-evenly="false"` 开启横滚并自动居中：

```vue
<template>
  <ms-tabs v-model="active" :items="['推荐', '最新', '热门']" />
  <ms-tabs
    v-model="channel"
    :items="channels"
    :space-evenly="false"
    @change="onChannelChange"
  />
</template>

<script setup lang="ts">
const active = ref(0)
const channel = ref('design')

const channels: Record<string, any>[] = [
  { label: '推荐', name: 'feed' },
  { label: '设计', name: 'design' },
  { label: '前端', name: 'fe' },
  { label: '移动端', name: 'mobile' },
  { label: '架构', name: 'arch' },
  { label: '性能', name: 'perf' },
]

function onChannelChange(name: string | number): void {
  console.log('active channel:', name)
}
</script>
```

## 图标、徽标、异步拦截与手势横滑

支持 `activeIcon`、红点与数字徽标；草稿未保存时用 `before-change` 拦截，配 `swipeable` 滑页：

```vue
<template>
  <ms-tabs
    v-model="tab"
    :items="richItems"
    show-content
    swipeable
    :before-change="guardLeave"
  />
</template>

<script setup lang="ts">
const tab = ref('home')
const hasUnsavedDraft = ref(false)

const richItems: Record<string, any>[] = [
  { label: '首页', name: 'home', icon: 'home-3-line', activeIcon: 'home-3-fill', content: '首页内容' },
  { label: '消息', name: 'msg', dot: true, content: '未读消息列表' },
  { label: '审批', name: 'todo', count: 8, content: '待处理审批' },
]

async function guardLeave(_next: number | string): Promise<boolean> {
  if (!hasUnsavedDraft.value) return true
  uni.showToast({ title: '请先保存草稿', icon: 'none' })
  return false
}
</script>
```

## 主题风格与自定义标签槽

支持 `tag` 与 `card` 风格、`line-full` 等宽滑块以及 `#tab` 作用域插槽自定义每个标签外观。

```vue
<template>
  <ms-tabs v-model="styleIdx" :items="['全部', '进行中', '已完成']" theme="tag" />
  <ms-tabs v-model="cardIdx" :items="['概览', '明细', '日志']" theme="card" size="lg" />
</template>

<script setup lang="ts">
const styleIdx = ref(0)
const cardIdx = ref(0)
</script>
```

::: details 跨端提示与避坑
- 初始藏在弹层或 `v-show="false"` 内时，显示后调 `tabsRef.value?.resize()` 校准滑块。
- 联动外部 `<swiper>` 时，在 `@transition` 调 `setProgress(floatIndex)` 驱动指示条。
- Web 端内置方向键及 `Home` / `End` 键盘导航，会自动跳过 `disabled` 标签。
- 放在圆角卡片底部时可设 `:bordered="false"` 隐藏底部分割线，避免贴合圆角边。
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue / value | `number \| string \| null` | `null` | 当前选中下标或项 `name`，未传时非受控运行 |
| items | `(string \| Record<string, any>)[]` | `[]` | 支持字符串或 `{ label, name?, icon?, activeIcon?, count?, badge?, dot?, disabled?, content? }` |
| theme | `'line' \| 'tag' \| 'card'` | `'line'` | 外观风格 |
| size | `'md' \| 'lg'` | `'md'` | 尺寸（未传时继承外层 `ms-config-provider`） |
| spaceEvenly | `boolean` | `true` | `true` 等分宽度；`false` 按内容宽横向居中滚动 |
| bordered | `boolean` | `true` | `line` 风格是否显示底部分割线 |
| showLine | `boolean` | `true` | `line` 风格是否显示底部激活滑块 |
| lineFull | `boolean` | `false` | `line` 风格激活滑块是否与当前标签等宽 |
| showContent | `boolean` | `false` | 是否渲染下方内容面板 |
| swipeable | `boolean` | `false` | 开启内容区左右手势滑动切换标签 |
| beforeChange | `((next: number \| string, item: Record<string, any>) => boolean \| Promise<boolean>) \| null` | `null` | 切换前拦截钩子，返回 `false` 阻止并回弹滑块 |
| haptic | `boolean` | `true` | 切换时轻触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue / update:value | `(val: number \| string)` | 选中项变化时同步 |
| change | `(val: number \| string)` | 选中项切换通过后触发 |
| click | `(val: number \| string)` | 点击任意未禁用项时触发 |

## 插槽

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | — | 自定义内容区（`showContent` 为 `true` 时生效） |
| tab | `{ item, index, active }` | 自定义单个标签项渲染 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `resize()` | 重新测量导航条宽度并校准下划线位置 |
| `setProgress(floatIndex: number)` | 外部滑动进度联动（如 `<swiper>` 拖动时传入浮点下标） |
