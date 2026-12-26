---
title: 场景模板
---

# 场景模板

`mugsun-uniappx-ui` 仓库共提供 9 套完整移动端页面模板，均由 `ms-ui` 标准组件组合而成，支持明暗主题与品牌预设实时切换。

文档站收录其中 8 套高频业务模板，进入任意页面即可在右侧手机直接操作体验，或复制骨架快速落入工程。

## 业务场景目录

<div class="ms-cards">

- [工作台主壳](./app-shell) 底栏切换、公告条、翻滚指标卡与局部换肤的主壳结构。
- [登录页](./form-login) 密码与短信验证码双模式登录、协议校验与防重复提交。
- [复杂创建表单](./form-create) 分组卡片承载 38 类录入控件，涵盖选择、上传与电子签名。
- [消息信息流](./feed-list) 顶栏搜索、分段筛选、下拉刷新、左滑操作与撤销消息条。
- [内容瀑布流](./content-waterfall) 频道标签切换、双列图文发现流、点赞交互与触底续载。
- [搜索页](./nav-search-header) 吸顶搜索栏、历史记录胶囊、热词推荐与清空确认弹窗。
- [筛选抽屉面板](./drawer-panel) 侧滑与底部弹出多条件筛选、标签多选与结果重置。
- [设置页](./settings) 彩色图标分组单元格、通知开关、外观动作面板与退出确认。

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
| 性能压测实验室（仓库内置） | 低端机降级与长列表压测验证 | `ms-blur`、`ms-list-page`、`ms-waterfall`、`ms-markdown`、`ms-floating-panel` | `pages/scene/perf-lab.uvue` |

## 仓库第 9 套模板：性能压测实验室

`mugsun-uniappx-ui` 仓库另附 `pages/scene/perf-lab.uvue`，面向团队做端侧性能与降级实测，未单独列为业务模板页。

该页提供五项压测视角：视效降级、4,000 行列表、千卡瀑布流、长文档与 120Hz 拖拽。

访问<a href="/demo/index.html" target="_blank">在线演示</a>或在 HBuilderX 运行即可实测帧率。

## 如何复用到你的项目

<div class="ms-steps">

### 1. 复制骨架或整页源码

轻度起步可直接复制对应模板页中的「页面骨架」代码；需要完整样式与交互细节时，直接从仓库 `pages/scene/` 复制 `.uvue` 文件。

### 2. 在 `pages.json` 注册路由

将路径登记到 `pages.json`，需要自定义顶栏时设 `"navigationStyle": "custom"`。

### 3. 保持主题与顶栏同步

根节点绑定 `msThemeClass()`，在 `onPageShow` 调用 `syncMsNavBar()` 保持顶栏同步。

</div>
