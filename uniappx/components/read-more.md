---
title: Read More 展开全文
demo: pages/demo/display/read-more
---

# Read More 展开全文

长文案多行折叠与渐变遮罩容器，点击即可平滑展开或收起。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础展开（自动检测超行） -->
  <ms-read-more :content="baseStory" />
  <!-- 短文本不超行（自动隐藏展开按钮） -->
  <ms-read-more :lines="2" content="不超过两行的短文案不会误显「展开全文」按钮。" />
  <!-- 受控三行折叠与展开状态 -->
  <ms-read-more
    v-model="open"
    :lines="3"
    :content="article"
    expand-text="阅读全部"
    collapse-text="收起正文"
  />
  <!-- 任意内容块按高度折叠 -->
  <ms-read-more :collapsed-height="72" expand-text="展开全部说明" collapse-text="收起说明">
    <view>
      <text>1. 支持预订前 24 小时免费取消，无需额外手续费。</text>
      <text>2. 办理入住时请携带有效身份证件，前台提供 24 小时服务。</text>
      <text>3. 馆内全区域覆盖高速无线网络，并配备自助洗衣与行李寄存。</text>
    </view>
  </ms-read-more>
</template>

<script setup lang="ts">
const rmLocale = ref('zh-CN' as 'zh-CN' | 'en-US')

const article = '本次秋季版本更新全面优化了阅读排版与深色模式层次，正文在多终端屏幕下自动适配字阶与行高。无论是折叠屏展开阅读长文，还是在窄屏单手浏览商品详情，组件都会实时测算内容高度并智能决定是否显示展开按钮。'

const baseStory = computed((): string =>
  rmLocale.value == 'en-US'
    ? 'Morning sea breezes brush past limestone cliffs and whitewashed walls along the coastal trail, leading to a quiet overlook where warm afternoon light invites a slow pour-over coffee.'
    : '清晨的海风掠过礁石与白墙，沿海岸步道前行十余分钟即可抵达观景台。午后光线柔和，适合放慢脚步喝一杯手冲咖啡，记录旅途中的片刻宁静。',
)

const open = ref(false)
</script>
```
<!-- demo-snippets:end -->

## 使用要点

- 内置轻量探针自动测算溢出高度，未超行或未超限高时隐藏按钮，测完后自动卸载探针。
- 窗口宽、字号与语言变更会自动重测；默认插槽若有异步内容加载，完成后调 `remeasure()`。
- `showFade` 在插槽收起且溢出时生效，iOS 与鸿蒙端自动以三层纯色羽化替代透明渐变。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| content | `string` | `''` | 正文内容（未传默认插槽时由内部 `<ms-paragraph>` 渲染） |
| lines | `number` | `2` | 收起时最多展示行数（`> 0` 生效）；插槽未设限高时按行高推导收起高度 |
| maxHeight | `number` | `0` | 默认插槽收起最大高度（px），`0` 时回退到 `collapsedHeight` 或 `lines` 推导值 |
| collapsedHeight | `number` | `0` | `maxHeight` 别名（px），当 `maxHeight` 为 `0` 时生效 |
| modelValue | `boolean \| null` | `null` | 受控展开态，兼容默认 `v-model`（非 `null` 时优先于 `expanded`） |
| expanded | `boolean \| null` | `null` | 受控展开态，兼容 `v-model:expanded` |
| expandText | `string` | `'展开全文'` | 展开按钮文案（随语言自动本地化） |
| collapseText | `string` | `'收起'` | 收起按钮文案（随语言自动本地化） |
| collapsible | `boolean` | `true` | 展开后是否允许再次收起；设 `false` 展开后隐藏操作按钮 |
| showFade | `boolean` | `true` | 默认插槽收起且溢出时是否在底部显示柔和渐变遮罩 |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | 正文字号（未传时继承 `<ms-config-provider>`，透传给 `<ms-paragraph>`） |
| tone | `'default' \| 'primary' \| 'secondary' \| 'tertiary' \| 'success' \| 'warning' \| 'danger'` | `'default'` | 正文色调（透传给 `<ms-paragraph>`） |
| align | `'left' \| 'center' \| 'right'` | `'left'` | 正文对齐方式（透传给 `<ms-paragraph>`） |
| selectable | `boolean` | `false` | 是否允许长按选中纯文本正文 |
| actionAlign | `'left' \| 'center' \| 'right'` | `'left'` | 展开/收起按钮对齐方式 |
| haptic | `boolean` | `true` | 点击切换时是否触发轻触觉反馈 |
| customClass | `string` | `''` | 根节点外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| toggle | `expanded: boolean` | 展开/收起状态变化时触发，参数为最新展开态 |
| update:modelValue | `expanded: boolean` | 展开状态变化时触发，用于默认 `v-model` 同步 |
| update:expanded | `expanded: boolean` | 展开状态变化时触发，用于 `v-model:expanded` 同步 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 自定义任意可折叠内容块，传入后替代 `content` 并按 `maxHeight` / `collapsedHeight` 限高裁切 |

## 方法

| 方法 | 说明 |
| --- | --- |
| `toggle(): void` | 切换展开/收起状态（`collapsible` 为 `false` 且已展开时忽略） |
| `setExpanded(next: boolean): void` | 直接设置展开状态，状态变化时同步派发 `toggle` 与 `v-model` 更新事件 |
| `remeasure(): void` | 立即重新测量内容溢出高度，适合异步内容渲染完成后刷新按钮显隐 |
