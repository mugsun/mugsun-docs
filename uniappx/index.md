# ms-ui（uni-app x）

ms-ui 是面向 uni-app x 蒸汽模式的五端组件库，采用标准 TypeScript 编写，标签统一以 `ms-` 开头。

仓库 `v1.0.1` 共收录 151 个组件、9 套场景模板与 388 个离线图标，全部以 MIT 许可开源，无收费墙。

文档站提供 120 篇交互组件文档与 8 套场景说明，内置手机预览实时运行最新 H5 演示工程。

## 实时交互体验

直接点击下方手机切换首页、按钮、表单、图表与设置页，也可同步切换亮暗主题或扫码在真机体验。

<InlinePhoneDemo />

## 从哪里开始

<div class="ms-cards">

- [Button 按钮](/uniappx/components/button) 常用操作按钮，内置软填充样式、防连点节流与倒计时。
- [Form 表单](/uniappx/components/form) 支持集中 `model`、并发异步校验与自动滚动到首个错误项。
- [Config Provider 主题配置](/uniappx/components/config-provider) 局部覆盖明暗模式、品牌色、大字号、语言与性能档位。
- [Chart 图表](/uniappx/components/chart) 可选扩展包，App 与小程序走原生 Canvas，Web 支持 ECharts 6。
- [场景模板](/uniappx/scenes/) 八套可复制的完整业务页面骨架，打开即可在右侧手机体验。

</div>

## 三步快速接入

<div class="ms-steps">

### 1. 安装组件并开启蒸汽模式

通过 [DCloud 插件市场](https://ext.dcloud.net.cn/plugin?name=ms-ui) 在 HBuilderX 中一键导入 `ms-ui`，扩展包会自动解析核心依赖。

也可以克隆 [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui) 仓库，将 `uni_modules/ms-ui` 及所需扩展包复制到工程目录。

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

在 `App.uvue` 引入总样式入口，一行同时载入亮暗变量、四套品牌预设、大字号与小程序图标字体：

```scss
/* App.uvue <style lang="scss"> */
@import './uni_modules/ms-ui/styles/index.scss';
```

在 `App.uvue` 的 `onLaunch` 调用 `setupMsUI()`（可选），自动完成主题恢复、语言与 388 个离线图标字体加载：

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

`uni_modules` 下的组件由 easycom 自动按需注册，页面中直接写标签，无需手动 `import`：

```vue
<template>
  <ms-config-provider primary="#5050d0">
    <ms-button theme="primary" @click="save">保存</ms-button>
    <ms-button variant="outline" size="sm">取消</ms-button>
  </ms-config-provider>
</template>

<script setup lang="ts">
function save(): void {
  uni.showToast({ title: '已保存', icon: 'none' })
}
</script>
```

</div>

::: tip 隐私授权前置门禁
隐私弹窗同意前需禁止读取设备主题或硬件档位时，传 `consentGranted: false`。

用户点击同意后再调用 `grantMsConsent()` 激活主题与分级监听。
:::

::: details 手动分项引入样式与图标字体（高级用法）
无需预设或大字模式时，可只引 `theme.scss`（小程序另引 `ms-icons-mp-face.scss`）。

不调用 `setupMsUI()` 时，`<ms-icon>` 首次渲染也会自动调用 `ensureMsIconFontLoaded()` 懒加载内置字体。
:::

## 调用组件的方法 {#methods}

带「方法」一节的组件需先用 `ref` 获取实例再调用，实例类型名为标签大驼峰加 `ComponentPublicInstance`：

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

### 内置多语言文案

组件内置中文与英文文案，用 `setMsLocale('en-US')` 或 `setupMsUI` 切换。

也可用 `registerMsMessages()` 扩展其他语种，或在单个组件上传入 `confirmText`、`emptyText` 等属性覆盖。

## 主题与暗色模式 {#theme}

组件由 CSS 变量驱动，默认分三层表面：页底、卡片底与控件填充。

分别对应 `--ms-color-bg-page`、`--ms-color-bg` 与 `--ms-color-bg-muted`。

App 蒸汽端有两条限制：CSS 变量不能嵌套引用另一个 `var()`，同一变量的明暗值须保持同一种颜色格式。

### 全局明暗切换与导航栏同步

引入 `common/theme.ts`，根节点绑 `msThemeClass()`，在 `onPageShow` 调 `syncMsNavBar()`：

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

| 导出 | 说明 |
| --- | --- |
| `setupMsUI(options)` | 一站式初始化主题、品牌预设、字号缩放、语言、隐私门禁与性能分级 |
| `setupMsTheme(options)` | 仅配置主题存储键、默认模式与原生导航栏亮暗底色 |
| `setMsTheme(mode)` | 切换为 `'auto'`、`'light'` 或 `'dark'` 并持久化 |
| `toggleMsTheme()` | 在亮色与暗色间取反切换并锁定为手动模式 |
| `setMsBrandPreset(preset)` | 切换品牌预设：`'default'`、`'obsidian'`、`'wechat'`、`'indigo'` |
| `setMsFontScale(scale)` | 切换字号档位：`'normal'`（标准）或 `'lg'`（适老化大字） |
| `msThemeClass(base)` | 组合页面根节点类名（暗色、品牌预设、大字、性能档位与减弱动效） |
| `syncMsNavBar()` | 同步原生导航栏底色与状态栏文字颜色 |
| `msThemeMode` / `msThemeDark` | 只读响应式状态，分别表示选中模式与当前实际暗色状态 |

::: details 仅跟随系统与定制品牌色说明
- 仅跟随系统时改引 `theme-auto.scss`，App 端调用 `uni.setAppTheme({ theme: 'auto' })`。
- 微信小程序与 Web 须在 `manifest.json` 开启 `darkmode: true`，并配 `theme.json` 防闪白。
- 局部换色与运行时算色见 [Config Provider 换品牌色](/uniappx/components/config-provider#brand)。
- 全局静态换色可覆写 `--ms-color-primary`，或调用 `ms-brand-light` / `ms-brand-dark`。
:::

## 平台与版本兼容矩阵

需使用 HBuilderX `5.38` 或更高版本，推荐 `5.39+` 以获得 iOS 26 原生液态玻璃与最新蒸汽特性支持。

| 目标平台 | 最低要求 | 渲染与特性说明 |
| --- | --- | --- |
| Web（H5） | 现代桌面与移动浏览器 | 同套源码运行，`ms-chart` 支持完整 Apache ECharts 6 `:option` |
| 微信小程序 | 支持 uni-app x 的基础库 | 同套源码运行，离线图标经条件编译内联，核心包保持轻量 |
| Android | Android 6.0+ | 蒸汽模式原生渲染，支持自适应性能分级与低端机视效降级 |
| iOS | iOS 15.0+ | 蒸汽模式原生渲染；iOS 26+ 支持 `ms-blur` 原生 `<glass-effect-view>` 液态玻璃 |
| HarmonyOS | HarmonyOS 6.0+ | 蒸汽模式原生渲染，内置 ArkUI 按钮稳宽与长列表渐进渲染适配 |

## 仓库组成与扩展包总览

仓库内 `ms-ui` 核心含 137 组件、`ms-kits` 含 6 组件，另配 8 个扩展包，共 151 组件。

核心包不申请相机或网页容器等敏感权限，重型与合规组件按需引入即可，导入任意扩展包时 HBuilderX 会自动安装 `ms-ui`。

| 模块 | 版本 | 组件数 | 定位与覆盖范围 |
| --- | --- | --- | --- |
| `ms-ui`（核心包） | `2.1.0` | 137 | 基础、表单、导航、展示、反馈、AI 对话套件与页面壳（文档已收录 112 篇，另有 25 个新组件见下表） |
| `ms-kits`（业务合规） | `2.0.0` | 6 | 隐私合规弹窗、Android 权限用途浮层、国内证件与车牌输入、收银台、登录协议栏、分享海报 |
| `ms-blur` | `2.0.0` | 1 | [Blur 磨砂](/uniappx/components/blur) · iOS 26+ 原生液态玻璃，Web 与小程序 `backdrop-filter`，其余端自动降级 |
| `ms-camera` | `2.0.0` | 1 | [Camera 相机](/uniappx/components/camera) · 封装原生 `<camera>` 取景、拍照、录像与实时扫码 |
| `ms-chart` | `2.0.0` | 1 | [Chart 图表](/uniappx/components/chart) · 8 种常用图表简写，App/小程序原生 2D Canvas，Web 完整 ECharts 6 |
| `ms-editor` | `2.0.0` | 1 | [Editor 编辑器](/uniappx/components/editor) · 带格式工具条、字数统计与实时预览的 Markdown 编辑器 |
| `ms-graph` | `2.0.0` | 1 | [Graph 关系图](/uniappx/components/graph) · 原生 2D Canvas 树状、力导向与分层 DAG 关系图画布 |
| `ms-markdown` | `2.0.0` | 1 | [Markdown](/uniappx/components/markdown) · 免 `<web-view>` 原生渲染，支持 AI 流式光标与长文档快速模式 |
| `ms-svg` | `2.0.0` | 1 | [Svg 矢量](/uniappx/components/svg) · 支持本地路径与内联源码动态着色，内置鸿蒙解码缓存 |
| `ms-webview` | `2.0.0` | 1 | [Webview 网页](/uniappx/components/webview) · 带导航工具条、加载态与默认拒绝主机白名单的安全容器 |

::: details 仓库新增的 25 个 ms-ui 2.1.0 核心组件与 6 个 ms-kits 合规组件
下列组件已随 `mugsun-uniappx-ui` 仓库发布并在[在线 H5 演示](/demo/index.html)中可直接体验，独立组件文档页持续补齐中：

| 分组 | 组件标签 |
| --- | --- |
| 页面与布局壳（8） | `ms-page`、`ms-list-page`、`ms-action-bar`、`ms-footer-bar`、`ms-floating-panel`、`ms-feedback-host`、`ms-safe-area`、`ms-space` |
| AI 对话与媒体（9） | `ms-chat-composer`、`ms-thinking`、`ms-prompts`、`ms-citation`、`ms-ai-toolbar`、`ms-attachment-bar`、`ms-voice-input`、`ms-audio`、`ms-cropper` |
| 数据与输入增强（8） | `ms-descriptions`、`ms-timeline`、`ms-html`、`ms-copy`、`ms-read-more`、`ms-otp-input`、`ms-verify-code`、`ms-between-time` |
| `ms-kits` 合规套件（6） | `ms-privacy-modal`、`ms-permission-banner`、`ms-china-input`、`ms-pay-sheet`、`ms-auth-bar`、`ms-share-sheet` |
:::

## 参考应用骨架 `mugsun-app`（开发中）

若希望从完整跨端项目结构起步，可参考配套的 [mugsun-app](https://github.com/mugsun/mugsun-app) 骨架仓库，基于 uni-app x 蒸汽模式与标准 TypeScript 构建。

默认集成 `ms-ui`、`ms-kits` 与 `ms-markdown`，含 4 个主包页与 13 个分包页。

内部包含离线优先乐观队列、`mock` / 通用 REST / `mugsun-boot` 三态后端适配器、合规分包页与 9 工具本地 MCP 自省服务。

::: warning 开发中状态说明
`mugsun-app` 目前处于 `[Unreleased]` 开发阶段，尚未发布正式版，目录结构与内部接口可能继续调整，鸿蒙真机实测尚未完成。
:::

## 文档已收录组件索引（120 篇）

下表列出 120 篇交互文档，也可打开<a href="/demo/index.html" target="_blank">完整演示</a>。

### 基础（16）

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

### 表单（27）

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

### 导航布局（18）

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

### 展示（28）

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

### 反馈（16）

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

### 媒体与高级交互（7）

| 组件 | 标签 |
| --- | --- |
| [Barrage 弹幕](/uniappx/components/barrage) | `ms-barrage` |
| [Chat 对话](/uniappx/components/chat) | `ms-chat` |
| [Devtool 调试](/uniappx/components/devtool) | `ms-devtool` |
| [Drag 拖拽](/uniappx/components/drag) | `ms-drag` |
| [Drag Item 拖拽项](/uniappx/components/drag-item) | `ms-drag-item` |
| [Finger 手势](/uniappx/components/finger) | `ms-finger` |
| [View To Full 全屏](/uniappx/components/view-tofull) | `ms-view-tofull` |

### 可选扩展包（8）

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
