# 快速开始与项目初始化

默认使用 `mock` 适配器，无需启动后端即可运行完整流程。

打开 [Mugsun Start](https://start.mugsun.com)，选全栈平台或单体后端，勾选「附带移动端」。下载解压后进入 `mobile/`。只需移动端可选 `mobile-app`。

## 准备环境

- 安装 Node.js 22.15 或更高版本（用于门禁脚本、单测、脚手架与 MCP 服务）。
- 安装 HBuilderX 5.38 或更高版本（建议 5.39+，用于编译运行蒸汽模式工程）。

## 运行体检

```bash
# 在移动端工程根目录执行
npm run doctor
npm run check:all
```

`npm run check:all` 零第三方依赖，无需执行 `npm install`。

它会依次执行 9 项静态检查，再运行 `tests/*.test.mjs` 匹配的 30 个测试文件。

用 HBuilderX 打开仓库根目录，直接运行到 Web、微信小程序或 iOS/Android 基座即可体验。

## 切换后端适配器

将 `config/env.local.example.ts` 复制为 `config/env.local.ts`（已加入 `.gitignore`）。

也可以直接修改 `config/env.ts` 中的 `adapter` 与对应服务地址：

- `mock`：默认模式，内置离线模拟数据与流式 AI 回复。
- `rest`：对接通用 REST 服务，配置 `restBaseUrl`。
- `mugsun-boot`：对接 `mugsun-boot` 移动端接口，配置 `bootBaseUrl`。

微信小程序会读取 `uni.getAccountInfoSync().miniProgram.envVersion` 自动映射环境。

`develop`、`trial`、`release` 分别对应 `dev`、`staging`、`prod`。

## 一键初始化独立工程

基于模板开新项目时，运行 `npm run init:app` 进入交互式向导或直接传参：

```bash
npm run init:app -- \
  --name "我的应用" \
  --slug my-app \
  --adapter mugsun-boot \
  --prod-url https://api.example.com \
  --appid __UNI__YOURID \
  --mp-appid wxYOURREALAPPID \
  --harmony-bundle com.yourcompany.yourapp \
  --company "你的公司主体名称" \
  --icp "京ICP备XXXXXXXX号-1A" \
  --email "support@example.com" \
  --clean-demo \
  --dry-run
```

| 常用参数 | 作用 |
| --- | --- |
| `--name` / `--slug` | 更新应用名称与工程标识（同步 `manifest.json` 与 `package.json`） |
| `--adapter` | 切换适配器：`mock`、`rest` 或 `mugsun-boot` |
| `--prod-url` / `--staging-url` / `--dev-url` | 分别写入对应环境地址（也支持 `--base-url`） |
| `--appid` / `--mp-appid` | 写入 uni-app AppID 与微信小程序 AppID |
| `--harmony-bundle` | 生成本机 `harmony-configs/AppScope/app.json5` 包名 |
| `--company` / `--icp` / `--email` | 更新 `config/compliance.ts` 主体、备案与联系邮箱 |
| `--clean-demo` | 清理模板演示数据与示例内容 |
| `--dry-run` | 仅预览待改动文件，不写入磁盘 |

脚本按 `PROD_CONFIG`、`STAGING_CONFIG`、`DEV_CONFIG` 隔离写入，不误改本地开发地址。

## 同步上游组件库与校验锁文件

模板锁定版本 `1.1.4`，建议同步到 `ms-ui` `1.1.6`。请先核对 `uni_modules/ms-ui/package.json`。

`uni_modules/.ms-ui-sync.json` 记录了 385 个文件的 SHA-256 哈希，防止误改组件源码。

```bash
# 离线核对 SHA-256 哈希，已纳入 check:all
npm run check:ui

# 预览文件变更，不写入组件或锁文件
npm run sync:ui -- --dry-run

# 写入组件和锁文件，再运行 npm run check:all
npm run sync:ui -- --verify
```

默认优先使用同级组件库，找不到时从 GitHub 获取。预览和同步时请使用相同的来源参数。

用 `--source` 指定本地目录，用 `--ref main` 选择远端分支，用 `--remote` 指定远端仓库。

`npm run check:ui` 等同于 `node scripts/sync-ui.mjs --check --offline`。

## 多端自动化 E2E 回归

仓库 `scripts/e2e/` 提供 Web 与原生蒸汽端回归脚本：

```bash
# Web (Chrome) 全链路回归（先启动 HBuilderX Web 预览）
node scripts/e2e/web-e2e.mjs --url http://localhost:5173 --out ./unpackage/e2e-web

# Android 真机 / iOS 模拟器 12 页巡检（配合 HBuilderX vapor devtools）
node scripts/e2e/native-vapor-e2e.mjs --platform android --serial <adbSerial> --port <devtoolsPort>
node scripts/e2e/native-vapor-e2e.mjs --platform ios --port <devtoolsPort>
```

## 下一步

<div class="ms-cards">

- [核心能力与后端对接](/app/core-and-backend) 查看常用 Hooks、离线队列与 `mugsun-boot` 接口契约。
- [生产能力与上架过审](/app/production-compliance) 查看合规配置、安全模块与四商店提审门禁。
- [AI 工厂与脚手架](/app/ai-factory) 使用 21 个 MCP 工具与代码生成器。

</div>
