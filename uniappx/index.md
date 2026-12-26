# ms-ui（uni-app x）

ms-ui 是 mugsun 的 uni-app x 组件库，面向 App、小程序和 H5，以蒸汽模式和 TypeScript 编写，标签以 `ms-` 开头。

核心库有 111 个组件，另有 8 个可选插件。每个组件一页，列出属性、事件、插槽和方法。

![演示工程的四个页面](/readme/uniappx-demo.png)

上图从左到右是演示工程的首页、按钮、图表和设置页，首页用的是深色主题。

## 从哪里开始

<div class="ms-cards">

- [Button 按钮](/uniappx/components/button) 从最常用的组件看起，演示就在页面右侧的手机框里。
- [Form 表单](/uniappx/components/form) 表单容器，和 `ms-form-item` 一起使用。
- [Config Provider 主题配置](/uniappx/components/config-provider) 让一整块区域换一套主题，比如切换为暗色。
- [Chart 图表](/uniappx/components/chart) 可选插件，用 canvas 画折线图、柱状图和饼图等八种图表。

</div>

## 查看演示

带演示的组件页可以直接操作。宽屏时演示在页面右侧的手机框里，窄屏时点击底栏的「打开 H5 演示」。

组件页「基础用法」里的代码取自演示页的模板，和手机框里运行的是同一个页面。

也可以在新标签页里打开<a href="/demo/index.html" target="_blank">完整的演示工程</a>，首页按分组列出所有演示页。

## 在工程里使用

组件放在工程的 `uni_modules/ms-ui` 目录下。easycom 会自动注册，页面里直接写标签，不需要 import：

```vue
<template>
  <ms-button theme="primary" @click="save">保存</ms-button>
  <ms-button variant="outline" size="sm">取消</ms-button>
</template>

<script setup lang="ts">
function save(): void {
  console.log('save')
}
</script>
```

在 `App.uvue` 里引入主题和图标字体。微信小程序的图标样式按条件编译引入：

```scss
@import '@/uni_modules/ms-ui/styles/theme.scss';
/* #ifdef MP-WEIXIN */
@import '@/uni_modules/ms-ui/styles/ms-icons-mp-face.scss';
/* #endif */
```

App 和 Web 在 `App.uvue` 的 `onLaunch` 里加载字体文件，否则图标不显示：

```ts
// #ifdef APP || WEB
let iconFont = "url('/uni_modules/ms-ui/static/web/fonts/ms-icons.woff2')"
// #ifdef APP
iconFont = "url('/uni_modules/ms-ui/static/app/fonts/ms-icons.ttf')"
// #endif
uni.loadFontFace({ global: true, family: 'ms-icons', source: iconFont })
// #endif
```

核心组件的目录是 `uni_modules/ms-ui/components/ms-<名称>`。

可选插件各自是一个独立的模块，目录是 `uni_modules/ms-<名称>`。用到哪个，就把哪个放进工程。

::: info 开源仓库
ms-ui 以 MIT 许可开源在 [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui)（`v1.0.0`），克隆后将 `uni_modules/` 引入工程即可。
:::

### 调用组件的方法 {#methods}

有些组件页有「方法」一节。先用 `ref` 拿到组件实例，再调用方法：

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

实例的类型名由标签名得来：把 `ms-countdown` 写成大驼峰，再加上 `ComponentPublicInstance`。

### 内置文案

组件自带的文案默认是中文，比如按钮上的「确定」和「取消」。做其他语言的界面时，用 `confirmText` 这类属性传入自己的文案。

### 主题 {#theme}

组件只读 CSS 变量，默认配色按 iOS 系统色。底色分三层，页面根节点用 `--ms-color-bg-page`。

卡片和栏用 `--ms-color-bg`，搜索框和默认按钮这类控件填充用 `--ms-color-bg-muted`。

App 端有两条限制：变量不能引用另一个变量，同一变量的明暗值要用同一种颜色格式。

#### 只跟随系统

只跟着系统亮暗走时，把 `theme.scss` 换成 `theme-auto.scss`，页面不用加类名：

```scss
@import '@/uni_modules/ms-ui/styles/theme-auto.scss';
```

App 端在 `onLaunch` 里调 `uni.setAppTheme({ theme: 'auto' })`。不要与手动切换混用。

#### 跟随系统和手动切换

需要跟随系统、亮色和暗色三档切换时，引入 `common/theme.ts`，在 `onLaunch` 里调 `setupMsTheme()`：

```vue
<template>
  <view :class="rootClass">
    <ms-button theme="primary" @click="toggleMsTheme">切换亮暗</ms-button>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { msThemeClass, syncMsNavBar, toggleMsTheme } from '@/uni_modules/ms-ui/common/theme'

const rootClass = computed((): string => msThemeClass('page'))

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

| 导出 | 作用 |
| --- | --- |
| `setupMsTheme(options)` | 改默认配置并读出上次的选择，不传参数用默认值 |
| `setMsTheme(mode)` | 切到 `'auto'`、`'light'` 或 `'dark'` 并记住 |
| `toggleMsTheme()` | 在亮暗之间切换，切完固定在当前模式 |
| `msThemeClass(base)` | 返回页面根节点类名，暗色时追加 `ms-theme-dark` |
| `syncMsNavBar()` | 同步原生导航栏和状态栏文字颜色 |
| `msThemeMode` | 只读，当前选中的模式 |
| `msThemeDark` | 只读，当前是否显示为暗色 |
| `msSystemDark` | 只读，系统当前是否为暗色 |

`setupMsTheme` 支持以下可选参数：

| 选项 | 默认值 | 说明 |
| --- | --- | --- |
| `storageKey` | `'ms-theme-mode'` | 记住选择用的存储键，传空串表示不记录 |
| `defaultMode` | `'auto'` | 用户未选过时采用的默认模式 |
| `navBgLight` | `'#f2f2f7'` | 亮色时原生导航栏底色 |
| `navBgDark` | `'#000000'` | 暗色时原生导航栏底色 |

- 微信小程序要在 `manifest.json` 的 `mp-weixin` 里设 `"darkmode": true`，微信才会同步主题。
- 原生导航栏初始色建议在 `pages.json` 引用 `theme.json` 变量，Web 端同步开 `"darkmode": true`。
- 局部换品牌色见 [Config Provider](/uniappx/components/config-provider#brand)。
- 全局静态换色可用 `theme-vars.scss` 的 `ms-brand-light` 和 `ms-brand-dark`。

## 平台和版本

| 项目 | 说明 |
| --- | --- |
| HBuilderX | 5.33 或更高，建议 5.34 以上 |
| 运行模式 | uni-app x 蒸汽模式 |
| 已验证的平台 | Web、微信小程序和 iOS |
| 还没验证的平台 | Android 和鸿蒙 |

下面按分组列出全部组件。

## 基础

| 组件 | 说明 |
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

## 表单

| 组件 | 说明 |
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

## 导航布局

| 组件 | 说明 |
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

## 展示

| 组件 | 说明 |
| --- | --- |
| [Avatar 头像](/uniappx/components/avatar) | `ms-avatar` |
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

## 反馈

| 组件 | 说明 |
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

## 媒体与高级功能

| 组件 | 说明 |
| --- | --- |
| [Barrage 弹幕](/uniappx/components/barrage) | `ms-barrage` |
| [Chat 对话](/uniappx/components/chat) | `ms-chat` |
| [Devtool 调试](/uniappx/components/devtool) | `ms-devtool` |
| [Drag 拖拽](/uniappx/components/drag) | `ms-drag` |
| [Drag Item 拖拽项](/uniappx/components/drag-item) | `ms-drag-item` |
| [Finger 手势](/uniappx/components/finger) | `ms-finger` |
| [View To Full 全屏](/uniappx/components/view-tofull) | `ms-view-tofull` |

## 可选插件

| 组件 | 说明 |
| --- | --- |
| [Blur 磨砂](/uniappx/components/blur) | `ms-blur` · 可选插件 |
| [Camera 相机](/uniappx/components/camera) | `ms-camera` · 可选插件 |
| [Chart 图表](/uniappx/components/chart) | `ms-chart` · 可选插件 |
| [Editor Markdown 编辑器](/uniappx/components/editor) | `ms-editor` · 可选插件 |
| [Graph 关系图](/uniappx/components/graph) | `ms-graph` · 可选插件 |
| [Markdown](/uniappx/components/markdown) | `ms-markdown` · 可选插件 |
| [Svg 矢量](/uniappx/components/svg) | `ms-svg` · 可选插件 |
| [Webview 网页](/uniappx/components/webview) | `ms-webview` · 可选插件 |

