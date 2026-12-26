---
title: 场景模板
---

# 场景模板

不必从零拼装十几个基础组件：`mugsun-uniappx-ui` 仓库内置 9 套整页场景模板，已处理好暗色主题、安全区、空态加载与返回键栈。

本站已完整收录全部 9 套场景模板，点进任意页面即可在右侧手机直接体验交互，并复制精简骨架落入工程。

## 业务场景目录

<div class="ms-cards">

- [工作台主壳](./app-shell) 沉浸顶栏、公告条与翻滚指标卡组成的多页签工作台。
- [登录页](./form-login) 密码与短信双模式登录、协议拦截、倒计时与防连点。
- [复杂创建表单](./form-create) 卡片分组承载 38 类控件，覆盖校验、选择与电子签名。
- [消息信息流](./feed-list) 搜索过滤、未读分段、下拉刷新、互斥左滑与撤销条。
- [内容瀑布流](./content-waterfall) 可滚频道标签、双列图文发现流、乐观点赞与触底分页加载。
- [搜索页](./nav-search-header) 吸顶搜索栏、历史记录胶囊、热词推荐与清空确认弹窗。
- [筛选抽屉面板](./drawer-panel) 草稿态复合筛选弹层、标签多选、布尔开关与结果一键重置。
- [设置页](./settings) 彩色图标分组单元格、开关偏好、外观语言面板与退出确认。
- [性能压测实验室](./perf-lab) 实时 FPS 监测、低端机视效降级、4K 列表与长文档压测。

</div>

## 场景模板与核心组件对照

| 模板 | 适用页面 | 核心组合组件 | 源码位置 |
| --- | --- | --- | --- |
| [工作台主壳](./app-shell) | App 首页与多 Tab 工作台 | `ms-tabbar`、`ms-notice-bar`、`ms-rolling-number`、`ms-config-provider` | `pages/scene/app-shell.uvue` |
| [登录页](./form-login) | 账号密码与验证码登录 | `ms-segmented`、`ms-input`、`ms-checkbox`、`ms-button`、`ms-modal` | `pages/scene/form-login.uvue` |
| [复杂创建表单](./form-create) | 工单、审批与资料录入页 | `ms-form`、`ms-cell-group`、`ms-picker-*`、`ms-upload`、`ms-sign-board` | `pages/scene/form-create.uvue` |
| [消息信息流](./feed-list) | 通知中心与待办消息列表 | `ms-search`、`ms-pull-refresh`、`ms-swipe-cell`、`ms-snackbar` | `pages/scene/feed-list.uvue` |
| [内容瀑布流](./content-waterfall) | 资讯、商品与社区发现流 | `ms-tabs`、`ms-pull-refresh`、`ms-skeleton`、`ms-loading` | `pages/scene/content-waterfall.uvue` |
| [搜索页](./nav-search-header) | 全站关键词检索与历史记录 | `ms-navbar`、`ms-search`、`ms-tag`、`ms-segmented`、`ms-empty` | `pages/scene/nav-search-header.uvue` |
| [筛选抽屉面板](./drawer-panel) | 列表复合过滤与排序面板 | `ms-popup`、`ms-segmented`、`ms-tag`、`ms-switch`、`ms-empty` | `pages/scene/drawer-panel.uvue` |
| [设置页](./settings) | 偏好开关与账户退出页 | `ms-cell-group`、`ms-switch`、`ms-action-sheet`、`ms-modal` | `pages/scene/settings.uvue` |
| [性能压测实验室](./perf-lab) | 低端机降级与长列表帧率压测 | `ms-blur`、`ms-list-page`、`ms-waterfall`、`ms-markdown`、`ms-floating-panel` | `pages/scene/perf-lab.uvue` |

## 性能压测实验室

发布前需要在真机摸底帧率与低端机表现时，可打开[性能压测实验室](./perf-lab)直接交互体验。

该页提供五项压测视角：视效降级、4,000 行列表、千卡瀑布流、长文档与 120Hz 拖拽。

访问<a href="/demo/index.html" target="_blank">在线演示</a>或在 HBuilderX 运行仓库即可直接体验。

## 三步复用到你的项目

<div class="ms-steps">

### 1. 复制骨架或整页源码

轻度起步可直接复制对应模板页的「页面骨架」；需要完整样式与交互细节时，直接从仓库 `pages/scene/` 拷贝 `.uvue` 文件。

### 2. 在 `pages.json` 注册路由

将页面路径登记到 `pages.json`，使用自定义顶栏的场景设 `"navigationStyle": "custom"`。

### 3. 保持主题与顶栏同步

根节点绑定 `msThemeClass()`，在 `onPageShow` 调用 `syncMsNavBar()`，替换为真实接口即可上线。

</div>
