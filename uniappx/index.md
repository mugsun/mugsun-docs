# ms-ui（uni-app x）

从零面向 uni-app x 蒸汽模式编写的五端 UI 组件库，采用标准 TypeScript，所有组件标签统一以 `ms-` 开头。

仓库 `v1.1.6` 以 MIT 许可开源 10 个包、9 套整页场景模板与 388 个离线图标，无加密源码，无收费墙。

自 `v1.1.5` 起，`ms-ui` 支持空属性和含空元素的数组，可在[调试面板](/uniappx/components/devtool)查看运行期诊断。

文档收录 151 个公开组件（140 个主组件 + 8 个伴生子组件 + 3 个兼容组件）。H5 演示首页只统计主组件。

## 实时交互体验

点击下方手机切换首页、按钮与图表等演示页，支持亮暗同步或扫码真机体验。

<InlinePhoneDemo />

## 核心能力动态演示

<table>
  <tr>
    <td align="center" width="50%">
      <img src="/readme/demo-theme-studio.gif" alt="实时暗黑切换、4 套品牌预设与工作台场景" width="260" /><br/>
      <sub>实时明暗切换 · 4 套品牌气质 · 工作台场景</sub>
    </td>
    <td align="center" width="50%">
      <img src="/readme/demo-chart-ai.gif" alt="零依赖 2D Canvas 图表、AI 深度思考与流式对话" width="260" /><br/>
      <sub>零依赖 2D Canvas 图表 · AI 深度思考 · 流式对话</sub>
    </td>
  </tr>
</table>

## 为什么选择 ms-ui

| 维度 | 工程落地优势 |
| --- | --- |
| 原生蒸汽 + 标准 TS | 一套源码覆盖 Web、微信小程序、Android、iOS 与鸿蒙 6.0+，告别旧版 H5 样式搬运 |
| 轻量核心 + 合规拆包 | 核心包零相机与网页容器权限，内置隐私前置门禁 `consentGranted`，应用商店过审更省心 |
| 三层表面 + 自适应稳帧 | 亮暗三层语义色、4 套品牌预设与适老化大字；iOS 26 原生液态玻璃，低端机自动降级保帧率 |
| 离线图标 + IDE 友好 | 内置 388 个离线 Remix 图标（零外链 CDN），随包附带完整 TS 类型、`web-types.json` 与 `llms.txt` |

## 从哪里开始

<div class="ms-cards">

- [接入清单与排障](/uniappx/troubleshooting) 一次配齐暗黑、弹窗页、小程序 `usingComponents` 与体检脚本。
- [Button 按钮](/uniappx/components/button) 高频操作按钮，内置无抖动加载、防连点节流与验证码倒计时。
- [Form 表单](/uniappx/components/form) 支持集中 `model`、并发异步校验与校验失败自动滚动定位。
- [Config Provider 主题配置](/uniappx/components/config-provider) 局部覆盖明暗主题、品牌色、字号缩放与性能分级。
- [Chart 图表](/uniappx/components/chart) 八种跨端图表，五端内置 2D Canvas 零依赖直出，Web 可选接入 ECharts 6。
- [场景模板](/uniappx/scenes/) 九套可整页复制的生产场景模板，打开右侧手机即可直接交互。
- [AI 助手与技能](https://github.com/mugsun/mugsun-skills/blob/main/skills/mugsun-ui/SKILL.md) 装入 `mugsun-ui` 技能与 [uniappx/llms.txt](/uniappx/llms.txt)，规范生成蒸汽代码。

</div>

## 三步快速接入

<div class="ms-steps">

### 1. 安装组件并确认蒸汽模式

新建业务工程可直接克隆已预配好的 [mugsun-app](/app/) 应用基座，省去手动拼装配置。

已有工程可在 HBuilderX 通过 [DCloud 插件市场](https://ext.dcloud.net.cn/plugin?name=ms-ui) 一键导入 `ms-ui`；扩展包会自动拉入核心依赖。

也可以克隆 [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui) 仓库，将 `uni_modules/ms-ui` 及所需扩展包复制到项目目录。

确认根目录 `manifest.json` 已开启蒸汽模式与标准 TypeScript：

```json
{
  "uni-app-x": {
    "vapor": true,
    "styleIsolationVersion": "2",
    "vapor-default-script-lang": "ts"
  }
}
```

### 2. 引入总样式并初始化运行时

在 `App.uvue` 引入总样式入口，一行载入亮暗变量、4 套品牌预设、大字号缩放与微信小程序图标字体：

```scss
/* App.uvue <style lang="scss"> */
@import './uni_modules/ms-ui/styles/index.scss';
```

在 `App.uvue` 的 `onLaunch` 调用 `setupMsUI()`（可选），统一初始化主题持久态、语言与 388 个离线图标字体：

```ts
// App.uvue <script setup lang="ts">
import { setupMsUI } from '@/uni_modules/ms-ui'

onLaunch(() => {
  setupMsUI({
    themeMode: 'auto', // 'auto' | 'light' | 'dark'
    preset: 'default', // 'default' | 'obsidian' | 'wechat' | 'indigo'
    scale: 'normal',   // 'normal' | 'lg'
    locale: 'zh-CN',   // 'zh-CN' | 'en-US'
  })
})
```

### 3. 直接在页面写组件标签

`uni_modules` 组件由 easycom 自动按需注册，无需手动 `import`。

用 `<ms-page>` 包裹页面即可默认开启暗黑、品牌预设与适老化大字：

::: details 查看完整页面示例

```vue
<template>
  <ms-page title="首页">
    <ms-button theme="primary" @click="save">保存</ms-button>
    <ms-button variant="outline" size="sm">取消</ms-button>
    <template #overlay>
      <ms-feedback-host />
    </template>
  </ms-page>
</template>

<script setup lang="ts">
import { showMsToast, syncMsNavBar } from '@/uni_modules/ms-ui'

onPageShow(() => {
  syncMsNavBar()
})

function save(): void {
  showMsToast({ message: '已保存', type: 'success' })
}
</script>
```

:::

未使用 `<ms-page>` 时，请在页面根 `<view>` 绑定 `:class="msThemeClass('page')"`。

装完可运行 `ms-ui-doctor.mjs . --print-snippets` 获取完整配置片段。

完整 `theme.json`、`ms-feedback-dialog` 与小程序 `usingComponents` 见 [接入清单与排障](/uniappx/troubleshooting)。

</div>

::: tip 隐私授权前置门禁
隐私弹窗同意前需禁止读取设备主题或硬件档位时，传 `consentGranted: false`。

用户点击同意后再调用 `grantMsConsent()` 激活主题监听与性能分级。
:::

::: details 手动分项引入样式与图标字体（高级用法）
不需要品牌预设或适老化大字时，可只引 `theme.scss`（小程序端另引 `ms-icons-mp-face.scss`）。

即使不调用 `setupMsUI()`，`<ms-icon>` 首次渲染也会自动调用 `ensureMsIconFontLoaded()`，图标不会空白。
:::

## 调用组件的方法 {#methods}

::: details 组件调用示例与中英双语设置

带「方法」一节的组件通过 `ref` 调用实例方法，实例类型名为标签大驼峰加 `ComponentPublicInstance`：

```vue
<template>
  <ms-countdown ref="timer" :time="60000" :auto-start="false" />
  <ms-button @click="onStart">开始</ms-button>
</template>

<script setup lang="ts">
const timer = ref<MsCountdownComponentPublicInstance | null>(null)

function onStart(): void {
  timer.value?.start()
}
</script>
```

### 内置中英双语

组件内置简体中文与英文两套默认文案，通过 `setMsLocale('en-US')` 或 `setupMsUI` 即可一键切换。

如需接入更多语种可调用 `registerMsMessages()`，单个组件也支持通过 `confirmText`、`emptyText` 等属性覆盖。

:::

## 主题与暗色模式 {#theme}

组件全部由 CSS 变量驱动，按页底、卡片表面与控件填充划分三层视觉层次。

三层底色分别对应 `--ms-color-bg-page`、`--ms-color-bg` 与 `--ms-color-bg-muted`。

`v1.1.0` 新增 `--ms-color-control-border` 与 `--ms-color-placeholder` 令牌，亮暗灰阶保持单调。

主题令牌包含 `--ms-color-primary-text`，`ms-page` 会自动同步主题。

同时新增 `--ms-color-danger/success/warning-text` 语义文本色，全库分割线默认使用 `0.5px` 光学发丝线。

App 蒸汽端有两条约束：CSS 变量不可嵌套引用另一条 `var()`，同一变量的明暗取值须保持相同颜色格式。

::: details 全局明暗切换与导航栏同步

在 `App.uvue` 调 `setupMsUI()`，根节点绑 `msThemeClass()`，并在 `onPageShow` 同步顶栏：

```vue
<template>
  <view :class="rootClass">
    <ms-button theme="primary" @click="toggleMsTheme">切换亮暗</ms-button>
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar, toggleMsTheme } from '@/uni_modules/ms-ui'

const rootClass = computed((): string => msThemeClass('page'))

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

若要全局替换品牌主色，只需在 `App.uvue` 覆盖两条 CSS 变量即可同步更新全站组件：

```scss
page { --ms-color-primary: #5050d0; }
.ms-theme-dark { --ms-color-primary: #6d7cff; }
```

| 导出 | 说明 |
| --- | --- |
| `setupMsUI(options)` | 一站式初始化主题、品牌预设、字号缩放、语言、隐私门禁与性能分级 |
| `setupMsTheme(options)` | 单独配置主题存储键、默认模式与原生导航栏亮暗底色 |
| `setMsTheme(mode)` | 切换为 `'auto'`、`'light'` 或 `'dark'` 并持久化到本地存储 |
| `toggleMsTheme()` | 在亮色与暗色间取反切换并锁定为手动模式 |
| `setMsBrandPreset(preset)` | 切换品牌预设：`'default'`、`'obsidian'`、`'wechat'`、`'indigo'` |
| `setMsFontScale(scale)` | 切换字号档位：`'normal'`（标准）或 `'lg'`（适老化大字） |
| `msThemeClass(base)` | 拼装页面根节点类名（暗色、品牌预设、大字、性能档位与减弱动效） |
| `syncMsNavBar()` | 同步原生导航栏底色与状态栏文字颜色 |
| `msThemeMode` / `msThemeDark` | 只读响应式状态，分别表示选中模式与当前实际暗色态 |

:::

::: details 仅跟随系统与局部动态换色说明
- 仅跟随系统亮暗时，改引 `theme-auto.scss`，App 端调用 `uni.setAppTheme({ theme: 'auto' })`。
- 微信小程序与 Web 须在 `manifest.json` 开启 `darkmode: true`，并配 `theme.json` 防冷启闪白。
- 局部区块换色或运行时动态算色，见 [Config Provider 换品牌色](/uniappx/components/config-provider#brand)。
- 编译期批量派生品牌浅底与禁用色，可调用 `theme-vars.scss` 的 `ms-brand-light` / `ms-brand-dark`。
:::

## 平台与版本兼容矩阵

需使用 HBuilderX `5.38` 或更高版本，推荐 `5.39+` 以解锁 iOS 26 原生液态玻璃与最新蒸汽编译优化。

::: details 展开各平台支持范围与最低版本

| 目标平台 | 最低要求 | 渲染与平台特性 |
| --- | --- | --- |
| Web（H5） | 现代桌面与移动浏览器 | 同套源码直接运行，`ms-chart` 支持完整 Apache ECharts 6 `:option` |
| 微信小程序 | 支持 uni-app x 的基础库 | 同套源码运行，离线图标经条件编译内联，主包体积轻量 |
| Android | Android 6.0+ | 蒸汽模式原生渲染，支持硬件分级评分与低端机自动视效降级 |
| iOS | iOS 15.0+ | 蒸汽模式原生渲染；iOS 26+ 支持 `ms-blur` 原生 `<glass-effect-view>` 液态玻璃 |
| HarmonyOS | HarmonyOS 6.0+ | 蒸汽模式原生渲染，内置 ArkUI 按钮稳宽与长列表渐进加载适配 |

:::

## 仓库组成与扩展包总览

按包划分，`v1.1.6` 的 151 个公开组件分布在核心包 `ms-ui`（137）、`ms-kits`（6）和 8 个扩展包（各 1）。

核心包不引入相机、网页容器等敏感权限；按需导入任意扩展包时，HBuilderX 会自动安装 `ms-ui`。

::: details 展开 10 个包的版本与用途对照表

| 模块 | 版本 | 组件数 | 定位与覆盖范围 |
| --- | --- | --- | --- |
| `ms-ui`（核心包） | `1.1.6` | 137 | 基础、表单、导航、展示、反馈、AI 对话套件与页面壳（本站已全量收录 137 篇） |
| `ms-kits`（业务合规） | `1.1.6` | 6 | 隐私合规弹窗、Android 权限用途浮层、国内证件与车牌输入、收银台、登录协议栏、分享海报 |
| `ms-blur` | `1.1.6` | 1 | [Blur 磨砂](/uniappx/components/blur) · iOS 26+ 原生液态玻璃，Web 与小程序 `backdrop-filter`，其余端自动降级 |
| `ms-camera` | `1.1.6` | 1 | [Camera 相机](/uniappx/components/camera) · 封装原生 `<camera>` 取景、拍照、录像与实时扫码 |
| `ms-chart` | `1.1.6` | 1 | [Chart 图表](/uniappx/components/chart) · 8 种常用图表简写，五端零依赖原生 2D Canvas，Web 可选 ECharts 6 |
| `ms-editor` | `1.1.6` | 1 | [Editor 编辑器](/uniappx/components/editor) · 带格式工具条、字数统计与实时预览的 Markdown 编辑器 |
| `ms-graph` | `1.1.6` | 1 | [Graph 关系图](/uniappx/components/graph) · 原生 2D Canvas 树状、力导向与分层 DAG 关系图画布 |
| `ms-markdown` | `1.1.6` | 1 | [Markdown](/uniappx/components/markdown) · 免 `<web-view>` 原生渲染，支持 AI 流式光标与长文档快速模式 |
| `ms-svg` | `1.1.6` | 1 | [Svg 矢量](/uniappx/components/svg) · 支持本地路径与内联源码动态着色，内置鸿蒙解码缓存 |
| `ms-webview` | `1.1.6` | 1 | [Webview 网页](/uniappx/components/webview) · 带导航工具条、加载态与默认拒绝主机白名单的安全容器 |

:::

## 全部组件索引（151 篇）

下表收录全部 151 篇组件文档，也可打开<a href="/demo/index.html" target="_blank">完整演示</a>。

::: details 基础（19）

| 组件 | 标签 |
| --- | --- |
| [Badge 徽标](/uniappx/components/badge) | `ms-badge` |
| [Button 按钮](/uniappx/components/button) | `ms-button` |
| [Cell 单元格](/uniappx/components/cell) | `ms-cell` |
| [Cell Group 单元格组](/uniappx/components/cell-group) | `ms-cell-group` |
| [Config Provider 主题配置](/uniappx/components/config-provider) | `ms-config-provider` |
| [Divider 分割线](/uniappx/components/divider) | `ms-divider` |
| [Empty 空状态](/uniappx/components/empty) | `ms-empty` |
| [Icon 图标](/uniappx/components/icon) | `ms-icon` |
| [Image 图片](/uniappx/components/image) | `ms-image` |
| [Link 链接](/uniappx/components/link) | `ms-link` |
| [Loading 加载](/uniappx/components/loading) | `ms-loading` |
| [Overlay 遮罩](/uniappx/components/overlay) | `ms-overlay` |
| [Sheet 容器](/uniappx/components/sheet) | `ms-sheet` |
| [Tag 标签](/uniappx/components/tag) | `ms-tag` |
| [Text 文本](/uniappx/components/text) | `ms-text` |
| [Transition 过渡](/uniappx/components/transition) | `ms-transition` |
| [Copy 复制](/uniappx/components/copy) | `ms-copy` |
| [Safe Area 安全区](/uniappx/components/safe-area) | `ms-safe-area` |
| [Space 间距](/uniappx/components/space) | `ms-space` |

::: details 表单（30）

| 组件 | 标签 |
| --- | --- |
| [Calendar 日历](/uniappx/components/calendar) | `ms-calendar` |
| [Cascader 级联](/uniappx/components/cascader) | `ms-cascader` |
| [Checkbox 多选](/uniappx/components/checkbox) | `ms-checkbox` |
| [Checkbox Group 多选组](/uniappx/components/checkbox-group) | `ms-checkbox-group` |
| [Code Input 验证码](/uniappx/components/code-input) | `ms-code-input` |
| [Color Picker 颜色选择](/uniappx/components/color-picker) | `ms-color-picker` |
| [Form 表单](/uniappx/components/form) | `ms-form` |
| [Form Item 表单项](/uniappx/components/form-item) | `ms-form-item` |
| [Input 输入](/uniappx/components/input) | `ms-input` |
| [Input Tag 标签输入](/uniappx/components/input-tag) | `ms-input-tag` |
| [Keyboard 键盘](/uniappx/components/keyboard) | `ms-keyboard` |
| [Mention 提及](/uniappx/components/mention) | `ms-mention` |
| [Picker 选择器](/uniappx/components/picker) | `ms-picker` |
| [Picker City 城市](/uniappx/components/picker-city) | `ms-picker-city` |
| [Picker Date 日期](/uniappx/components/picker-date) | `ms-picker-date` |
| [Picker Selected 搜索选择](/uniappx/components/picker-selected) | `ms-picker-selected` |
| [Radio 单选](/uniappx/components/radio) | `ms-radio` |
| [Radio Group 单选组](/uniappx/components/radio-group) | `ms-radio-group` |
| [Rate 评分](/uniappx/components/rate) | `ms-rate` |
| [Search 搜索](/uniappx/components/search) | `ms-search` |
| [Sign Board 签名](/uniappx/components/sign-board) | `ms-sign-board` |
| [Slide Verify 滑块验证](/uniappx/components/slide-verify) | `ms-slide-verify` |
| [Slider 滑块](/uniappx/components/slider) | `ms-slider` |
| [Stepper 步进](/uniappx/components/stepper) | `ms-stepper` |
| [Switch 开关](/uniappx/components/switch) | `ms-switch` |
| [Textarea 多行输入](/uniappx/components/textarea) | `ms-textarea` |
| [Weekbar 周选择条](/uniappx/components/weekbar) | `ms-weekbar` |
| [Between Time 时段选择](/uniappx/components/between-time) | `ms-between-time` |
| [OTP Input 分格验证码](/uniappx/components/otp-input) | `ms-otp-input` |
| [Verify Code 获取验证码](/uniappx/components/verify-code) | `ms-verify-code` |

::: details 导航布局（21）

| 组件 | 标签 |
| --- | --- |
| [Backtop 返回顶部](/uniappx/components/backtop) | `ms-backtop` |
| [Col 栅格列](/uniappx/components/col) | `ms-col` |
| [Dropdown 下拉](/uniappx/components/dropdown) | `ms-dropdown` |
| [Footer 页脚](/uniappx/components/footer) | `ms-footer` |
| [Grid 宫格](/uniappx/components/grid) | `ms-grid` |
| [Grid Item 宫格项](/uniappx/components/grid-item) | `ms-grid-item` |
| [Indexbar 索引](/uniappx/components/indexbar) | `ms-indexbar` |
| [More 更多](/uniappx/components/more) | `ms-more` |
| [Navbar 顶栏](/uniappx/components/navbar) | `ms-navbar` |
| [Pagination 翻页](/uniappx/components/pagination) | `ms-pagination` |
| [Row 栅格行](/uniappx/components/row) | `ms-row` |
| [Segmented 分段](/uniappx/components/segmented) | `ms-segmented` |
| [Sidebar 侧栏](/uniappx/components/sidebar) | `ms-sidebar` |
| [Steps 步骤](/uniappx/components/steps) | `ms-steps` |
| [Sticky 吸顶](/uniappx/components/sticky) | `ms-sticky` |
| [Tabbar 底栏](/uniappx/components/tabbar) | `ms-tabbar` |
| [Tabs 选项卡](/uniappx/components/tabs) | `ms-tabs` |
| [Title 标题](/uniappx/components/title) | `ms-title` |
| [Action Bar 底部操作栏](/uniappx/components/action-bar) | `ms-action-bar` |
| [Footer Bar 吸底栏](/uniappx/components/footer-bar) | `ms-footer-bar` |
| [Page 页面容器](/uniappx/components/page) | `ms-page` |

::: details 展示（34）

| 组件 | 标签 |
| --- | --- |
| [Avatar 头像](/uniappx/components/avatar) | `ms-avatar` |
| [Avatar Group 头像组](/uniappx/components/avatar-group) | `ms-avatar-group` |
| [Barcode 条码](/uniappx/components/barcode) | `ms-barcode` |
| [Card 卡片](/uniappx/components/card) | `ms-card` |
| [Collapse 折叠](/uniappx/components/collapse) | `ms-collapse` |
| [Countdown 倒计时](/uniappx/components/countdown) | `ms-countdown` |
| [Image Group 图集](/uniappx/components/image-group) | `ms-image-group` |
| [Image Resizer 图片裁剪](/uniappx/components/image-resizer) | `ms-image-resizer` |
| [Image Viewer 预览](/uniappx/components/image-viewer) | `ms-image-viewer` |
| [Money 金额](/uniappx/components/money) | `ms-money` |
| [Paragraph 段落](/uniappx/components/paragraph) | `ms-paragraph` |
| [Progress 进度](/uniappx/components/progress) | `ms-progress` |
| [Qrcode 二维码](/uniappx/components/qrcode) | `ms-qrcode` |
| [Result 结果](/uniappx/components/result) | `ms-result` |
| [Rolling Number 翻滚数字](/uniappx/components/rolling-number) | `ms-rolling-number` |
| [Scroll X 横向滚动](/uniappx/components/scroll-x) | `ms-scroll-x` |
| [Scroll X Item 横向滚动项](/uniappx/components/scroll-x-item) | `ms-scroll-x-item` |
| [Skeleton 骨架](/uniappx/components/skeleton) | `ms-skeleton` |
| [Swiper 轮播](/uniappx/components/swiper) | `ms-swiper` |
| [Swiper Fx 动效轮播](/uniappx/components/swiper-fx) | `ms-swiper-fx` |
| [Table 表格](/uniappx/components/table) | `ms-table` |
| [Text Cloud 词云](/uniappx/components/text-cloud) | `ms-text-cloud` |
| [Tree 树](/uniappx/components/tree) | `ms-tree` |
| [Tree Flat 思维导图](/uniappx/components/tree-flat) | `ms-tree-flat` |
| [Tree Select 树选择](/uniappx/components/tree-select) | `ms-tree-select` |
| [Virtual List 虚拟列表](/uniappx/components/virtual-list) | `ms-virtual-list` |
| [Waterfall 瀑布流](/uniappx/components/waterfall) | `ms-waterfall` |
| [Watermark 水印](/uniappx/components/watermark) | `ms-watermark` |
| [Cropper 图片裁剪](/uniappx/components/cropper) | `ms-cropper` |
| [Descriptions 描述列表](/uniappx/components/descriptions) | `ms-descriptions` |
| [Html 富文本](/uniappx/components/html) | `ms-html` |
| [List Page 分页列表](/uniappx/components/list-page) | `ms-list-page` |
| [Read More 展开全文](/uniappx/components/read-more) | `ms-read-more` |
| [Timeline 时间轴](/uniappx/components/timeline) | `ms-timeline` |

::: details 反馈（18）

| 组件 | 标签 |
| --- | --- |
| [Action Sheet 动作面板](/uniappx/components/action-sheet) | `ms-action-sheet` |
| [Alert 警告条](/uniappx/components/alert) | `ms-alert` |
| [Animation 动画](/uniappx/components/animation) | `ms-animation` |
| [Drawer 抽屉](/uniappx/components/drawer) | `ms-drawer` |
| [Fab 悬浮球](/uniappx/components/fab) | `ms-fab` |
| [Guide 引导](/uniappx/components/guide) | `ms-guide` |
| [Modal 对话框](/uniappx/components/modal) | `ms-modal` |
| [Modal Page 整页模态](/uniappx/components/modal-page) | `ms-modal-page` |
| [Notice Bar 通知栏](/uniappx/components/notice-bar) | `ms-notice-bar` |
| [Popover 气泡](/uniappx/components/popover) | `ms-popover` |
| [Popup 弹层](/uniappx/components/popup) | `ms-popup` |
| [Pull Refresh 下拉刷新](/uniappx/components/pull-refresh) | `ms-pull-refresh` |
| [Snackbar 消息条](/uniappx/components/snackbar) | `ms-snackbar` |
| [Swipe Cell 滑动单元格](/uniappx/components/swipe-cell) | `ms-swipe-cell` |
| [Toast 轻提示](/uniappx/components/toast) | `ms-toast` |
| [Upload 上传](/uniappx/components/upload) | `ms-upload` |
| [Feedback Host 反馈宿主](/uniappx/components/feedback-host) | `ms-feedback-host` |
| [Floating Panel 浮动面板](/uniappx/components/floating-panel) | `ms-floating-panel` |

::: details 媒体与高级交互（15）

| 组件 | 标签 |
| --- | --- |
| [Barrage 弹幕](/uniappx/components/barrage) | `ms-barrage` |
| [Chat 对话](/uniappx/components/chat) | `ms-chat` |
| [Devtool 调试](/uniappx/components/devtool) | `ms-devtool` |
| [Drag 拖拽](/uniappx/components/drag) | `ms-drag` |
| [Drag Item 拖拽项](/uniappx/components/drag-item) | `ms-drag-item` |
| [Finger 手势](/uniappx/components/finger) | `ms-finger` |
| [View To Full 全屏](/uniappx/components/view-tofull) | `ms-view-tofull` |
| [AI Toolbar AI 工具栏](/uniappx/components/ai-toolbar) | `ms-ai-toolbar` |
| [Attachment Bar 附件栏](/uniappx/components/attachment-bar) | `ms-attachment-bar` |
| [Audio 音频播放](/uniappx/components/audio) | `ms-audio` |
| [Chat Composer 对话输入栏](/uniappx/components/chat-composer) | `ms-chat-composer` |
| [Citation 引用角标](/uniappx/components/citation) | `ms-citation` |
| [Prompts 提示词胶囊](/uniappx/components/prompts) | `ms-prompts` |
| [Thinking 深度思考](/uniappx/components/thinking) | `ms-thinking` |
| [Voice Input 语音输入](/uniappx/components/voice-input) | `ms-voice-input` |

::: details 业务合规套件（6）

| 组件 | 标签 |
| --- | --- |
| [Auth Bar 登录协议栏](/uniappx/components/auth-bar) | `ms-auth-bar` · ms-kits |
| [China Input 证件车牌输入](/uniappx/components/china-input) | `ms-china-input` · ms-kits |
| [Pay Sheet 收银台](/uniappx/components/pay-sheet) | `ms-pay-sheet` · ms-kits |
| [Permission Banner 权限说明浮层](/uniappx/components/permission-banner) | `ms-permission-banner` · ms-kits |
| [Privacy Modal 隐私弹窗](/uniappx/components/privacy-modal) | `ms-privacy-modal` · ms-kits |
| [Share Sheet 分享海报面板](/uniappx/components/share-sheet) | `ms-share-sheet` · ms-kits |

::: details 可选扩展包（8）

| 组件 | 标签 |
| --- | --- |
| [Blur 磨砂](/uniappx/components/blur) | `ms-blur` · 可选扩展包 |
| [Camera 相机](/uniappx/components/camera) | `ms-camera` · 可选扩展包 |
| [Chart 图表](/uniappx/components/chart) | `ms-chart` · 可选扩展包 |
| [Editor Markdown 编辑器](/uniappx/components/editor) | `ms-editor` · 可选扩展包 |
| [Graph 关系图](/uniappx/components/graph) | `ms-graph` · 可选扩展包 |
| [Markdown](/uniappx/components/markdown) | `ms-markdown` · 可选扩展包 |
| [Svg 矢量](/uniappx/components/svg) | `ms-svg` · 可选扩展包 |
| [Webview 网页](/uniappx/components/webview) | `ms-webview` · 可选扩展包 |

:::

:::

:::

:::

:::

:::

:::

:::
