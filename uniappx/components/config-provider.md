---
title: Config Provider 主题配置
demo: pages/demo/basic/config-provider
---

# Config Provider 主题配置

局部主题与运行时上下文容器，可按子树覆盖明暗模式、品牌色与字号，或单独指定语言和性能分级。

适合在亮色页里嵌入深色预览卡、按多租户动态换肤，或对重型子树单独开启低配降级。

容器不裁切子元素，阴影与角标照常显示；需要圆角时在外层 `view` 加圆角与溢出裁切。

## 基础用法

右侧手机演示涵盖默认继承、多品牌色切换、嵌套覆盖与 `primary` 快捷属性：

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 换品牌色 -->
  <ms-config-provider>
    <ms-text variant="secondary" size="sm">默认透传容器，继承当前页面主题</ms-text>
  </ms-config-provider>
  <ms-config-provider :theme-vars="brandVars" @change="onChange">
    <ms-button block>主要按钮</ms-button>
    <view>
      <view>
        <ms-button theme="light" size="sm">浅色按钮</ms-button>
      </view>
      <view>
        <ms-button variant="outline" size="sm">描边按钮</ms-button>
      </view>
      <view>
        <ms-button size="sm" disabled>禁用</ms-button>
      </view>
    </view>
    <view>
      <view>
        <ms-tag theme="primary" variant="solid">实心标签</ms-tag>
      </view>
      <view>
        <ms-tag theme="primary">浅色标签</ms-tag>
      </view>
      <view>
        <ms-tag theme="primary" variant="outline">描边标签</ms-tag>
      </view>
    </view>
    <view>
      <ms-alert :closable="false">提示条与按钮同步响应局部品牌色</ms-alert>
    </view>
  </ms-config-provider>
  <!-- 覆盖单个变量与嵌套 -->
  <ms-config-provider :theme-vars="heroVars">
    <ms-text bold size="lg">MS-UI</ms-text>
    <ms-text variant="secondary" size="sm">仅覆盖文字变量，适配深色背景块</ms-text>
  </ms-config-provider>
  <ms-config-provider :theme-vars="outerVars">
    <view>
      <ms-button block>外层品牌色</ms-button>
    </view>
    <ms-config-provider :theme-vars="innerVars">
      <ms-button block>内层覆盖外层</ms-button>
    </ms-config-provider>
  </ms-config-provider>
  <ms-config-provider primary="#0f766e" :block="false">
    <ms-tag theme="primary" variant="solid">青绿主色</ms-tag>
  </ms-config-provider>
</template>

<script setup lang="ts">
type BrandOption = {
  label: string
  light: string
  dark: string
}

const brandIndex = ref(0)

function brandOf(light: string, dark: string): Record<string, any> {
  return msThemeDark.value ? msBrandVars({ primary: dark }, true) : msBrandVars({ primary: light })
}

const brands: BrandOption[] = [
  { label: '默认蓝', light: '#006ee6', dark: '#3b9eff' },
  { label: '靛蓝', light: '#5856d6', dark: '#7c7aff' },
  { label: '粉红', light: '#d61f45', dark: '#fb4d6e' },
  { label: '青绿', light: '#0f766e', dark: '#2dd4bf' },
]

const brandVars = computed((): Record<string, any> => {
  const brand = brands[brandIndex.value]
  return brandOf(brand.light, brand.dark)
})

const heroVars: Record<string, any> = { 'color-text': '#ffffff', 'color-text-secondary': '#ffffff' }

const innerVars = computed((): Record<string, any> => brandOf('#d61f45', '#d61f45'))

const outerVars = computed((): Record<string, any> => brandOf('#5856d6', '#5e5ce6'))

function onChange(payload: Record<string, any>) : void {
  console.log('onChange')
}
</script>
```
<!-- demo-snippets:end -->

## 换品牌色与子树隔离 {#brand}

最简用法是直接传 `primary`、`danger`、`success` 或 `warning`，组件按当前亮暗自动派生浅底与前景色。

动态换肤也可先用 `msBrandVars()` 生成变量表再传给 `:theme-vars`，或直接绑到页面根节点 `:style`：

```vue
<template>
  <!-- 快捷属性：自动感知亮暗上下文并派生完整色阶 -->
  <ms-config-provider primary="#5856d6">
    <ms-button block>主要按钮</ms-button>
    <ms-tag theme="primary">浅色标签</ms-tag>
  </ms-config-provider>

  <!-- 显式隔离：亮页嵌暗卡 + 局部英文 + 低配降级 -->
  <ms-config-provider theme="dark" locale="en-US" scale="lg" perf-tier="low">
    <ms-button block>Dark Card Preview</ms-button>
  </ms-config-provider>
</template>
```

::: details 跨端提示与避坑
- 默认 `theme="inherit"` 继承页面明暗；显式设 `light`/`dark` 支持亮暗嵌套卡片。
- App 蒸汽禁变量嵌套，`themeVars` 含 `var(` 或 `null` 的项会自动过滤防失效。
- App 文字色不继承给原生 `<text>`，局部变色请用 `ms-text` 或 `var(--ms-color-text)`。
- 仅需透传变量而不铺容器背景色时（例如压在渐变图上），配合 `transparent` 使用。
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| themeVars | `Record<string, any> \| null` | `null` | 自定义 CSS 变量表；自动补全 `--ms-` 前缀，含 `var(` 或 `null` 自动跳过 |
| primary / danger / success / warning | `string` | `''` | 快捷替换四类语义品牌色（`#rgb` / `#rrggbb`），自动派生浅底与前景色 |
| theme | `'inherit' \| 'light' \| 'dark'` | `'inherit'` | 亮暗模式：`inherit` 跟随外层，`light`/`dark` 显式注入完整变量集 |
| transparent | `boolean` | `false` | 显式 `light`/`dark` 时是否保持背景透明仅透传变量 |
| block | `boolean` | `true` | 是否撑满父容器宽度，放横排行内可设 `false` |
| scale | `'' \| 'default' \| 'lg'` | `''` | 局部字号缩放（`'lg'` 启用适老化大字模式） |
| size | `string` | `''` | 向下透传给子组件的默认尺寸档位 |
| haptic | `boolean \| null` | `null` | 向下透传的触觉开关（`null` 继承父级） |
| locale | `string` | `''` | 向下透传的语言代码（如 `'zh-CN'` / `'en-US'`） |
| zIndexBase | `number \| null` | `null` | 向下透传的弹层起始 `z-index` |
| reducedMotion | `boolean \| null` | `null` | 局部减弱动态效果覆盖（`null` 继承全局） |
| perfTier | `'inherit' \| 'auto' \| 'high' \| 'balanced' \| 'low'` | `'inherit'` | 局部性能分级隔离（如子树强制 `'low'` 关闭毛玻璃与阴影） |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| change | `payload: { count, theme, isDark, locale, scale, reducedMotion, perfTier }` | 主题、变量或上下文配置实际变更后触发（按排序键指纹去重） |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `getConfig(): MsConfigContext` | 返回当前子树生效的完整合并配置对象 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 配置与主题生效的子树内容 |
