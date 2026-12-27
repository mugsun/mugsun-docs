# 快速开始与换牌

克隆 `mugsun-app` 后无需启动后端，默认 `mock` 模式十秒内即可在浏览器或模拟器中运行完整流程。

## 准备环境

- 安装 Node.js 22 或更高版本（用于运行内置门禁、单测、脚手架与 MCP 服务）。
- 安装 HBuilderX 5.34 或更高版本（用于编译和运行 uni-app x 蒸汽模式工程）。

## 克隆并运行体检

```bash
git clone https://github.com/mugsun/mugsun-app.git
cd mugsun-app
npm run check:all
npm run doctor
```

`npm run check:all` 会依次执行 8 项静态门禁和全量原生单元测试，零第三方依赖，不需要 `npm install`。

用 HBuilderX 打开工程目录，直接运行到 Web、微信小程序、iOS、Android 或鸿蒙即可体验。

## 导出独立业务工程

基于基座开启新项目时，推荐用 `init:app` 导出干净工程并自动写入名称、包名和后端模式。

```bash
npm run init:app -- --out ../my-shop-app --name "我的商城" --adapter rest
```

也可以运行不带参数的 `npm run init:app` 进入交互式向导。导出时自动保留 `unpackage/res/icons/` 图标资产。

若要精简开发调试台等可选单元，使用 `cleanup` 工具先预览再执行：

```bash
npm run cleanup -- --list
npm run cleanup -- --unit devtools --dry-run
```

## 一键换肤换牌

使用 `npm run brand` 一次修改应用名、品牌主色、预设风格、主体备案信息与后端地址。命令完全幂等，不修改 `manifest.json`。

```bash
npm run brand -- \
  --name "悦宠商城" \
  --name-en "PetJoy" \
  --primary "#10B981" \
  --company "悦宠科技" \
  --adapter mugsun-boot \
  --api "https://api.petjoy.com"
```

| 常用参数 | 作用 |
| --- | --- |
| `--name` / `--name-en` | 同步更新中英文应用名称与合规展示名 |
| `--primary` | 写入默认自定义品牌主色（严格校验 `#RRGGBB`） |
| `--preset` | 切换内置色盘：`default`、`obsidian`、`wechat`、`indigo` |
| `--company` / `--icp` / `--email` | 更新关于页与隐私协议中的主体、备案与联系信息 |
| `--share-url` | 设置分享落地基址（强制 `https://`） |
| `--adapter` / `--api` | 切换后端适配器并更新环境地址与白名单域名 |
| `--dry-run` | 仅预览待改动文件，不写入磁盘 |

## 一键生成五端图标

准备一张 `1024×1024` 源图，用 `gen:icons` 自动产出全平台图标并更新 `manifest.json` 图标配置。

```bash
npm run gen:icons -- --src ./brand-1024.png
npm run gen:icons -- --src ./brand-1024.png --dry-run
```

生成的 App 端 `1024×1024` 图标自动去除 Alpha 透明通道，避免苹果 App Store 提审触发 ITMS-90717 拒审。

工具同时生成 `static/logo.png`、`static/favicon.png` 及鸿蒙分层桌面图标 `layered_image.json`。

## 按需安装扩展包与同步组件库

默认工程只携带 `ms-ui`、`ms-kits` 与 `ms-webview`。其余 7 个官方扩展包按需安装，保持小程序主包精简。

```bash
npm run addon -- list
npm run addon -- add ms-chart,ms-markdown
npm run addon -- remove ms-chart
```

| 扩展包 | 用途 |
| --- | --- |
| `ms-chart` | 零依赖 Canvas 2D 图表（折线、柱状、饼图等） |
| `ms-markdown` | 流式 Markdown 渲染，适合 AI 对话与公告详情 |
| `ms-editor` | 移动端富文本与 Markdown 编辑器 |
| `ms-camera` | 相机取景、拍照与录像容器 |
| `ms-graph` | 关系图与拓扑视图 |
| `ms-blur` | 跨端毛玻璃模糊容器 |
| `ms-svg` | 矢量 SVG 渲染 |
| `ms-webview` | 带 HTTPS 白名单校验的内置网页容器（默认已装） |

从上游 `mugsun-uniappx-ui` 升级组件或校验本地文件是否被误改时，运行同步命令：

```bash
npm run sync:ui -- --verify
npm run check:ui
```

## 下一步

<div class="ms-cards">

- [核心能力与后端对接](/app/core-and-backend) 了解内置业务 Hooks、组件积木与 `mugsun-boot` 接口契约。
- [生产能力与上架过审](/app/production-compliance) 查看支付、推送、生物识别与五端提审自检项。
- [AI 工厂与脚手架](/app/ai-factory) 用脚手架生成新页面、新标签页与完整 CRUD 模块。

</div>
