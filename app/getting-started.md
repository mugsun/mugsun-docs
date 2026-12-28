# 快速开始与项目初始化

克隆 `mugsun-app` 后默认使用 `mock` 适配器，无需启动后端即可运行完整流程。

## 准备环境

- 安装 Node.js 22.15 或更高版本（用于门禁脚本、单测、脚手架与 MCP 服务）。
- 安装 HBuilderX 5.33 或更高版本（建议 5.39+，用于编译运行蒸汽模式工程）。

## 克隆并运行体检

```bash
git clone https://github.com/mugsun/mugsun-app.git
cd mugsun-app
npm run doctor
npm run check:all
```

`npm run check:all` 零第三方依赖，无需执行 `npm install`。

它会依次执行 7 项静态门禁与 `tests/*.test.mjs` 原生单元测试。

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

仓库内置 `ms-ui`（`2.1.0`）、`ms-kits`（`2.0.0`）与 `ms-markdown`（`2.0.0`）。

`uni_modules/.ms-ui-sync.json` 记录了 363 个文件的 SHA-256 哈希，防止误改组件源码。

```bash
# 离线校验 SHA-256 锁完整性（已纳入 check:all）
npm run check:ui

# 对比并验证上游组件库（优先本地同级仓，回落 GitHub 远端）
npm run sync:ui -- --verify
npm run sync:ui -- --ref main --dry-run
```

`sync-ui.mjs` 支持 `--source`、`--ref`、`--remote` 与 `--check` 参数。

离线校验与预览可加 `--offline`、`--verify` 与 `--dry-run`。

## 多端自动化 E2E 回归

仓库 `scripts/e2e/` 提供 Web 与原生蒸汽端回归脚本：

```bash
# Web (Chrome) 全链路回归（先启动 HBuilderX Web 预览）
node scripts/e2e/web-e2e.mjs --url http://localhost:5173 --out ./unpackage/e2e-web

# Android 真机 / iOS 模拟器 17 页巡检（配合 HBuilderX vapor devtools）
node scripts/e2e/native-vapor-e2e.mjs --platform android --serial <adbSerial> --port <devtoolsPort>
node scripts/e2e/native-vapor-e2e.mjs --platform ios --port <devtoolsPort>
```

## 下一步

<div class="ms-cards">

- [核心能力与后端对接](/app/core-and-backend) 查看 11 个 Hooks、离线队列与 `mugsun-boot` 接口契约。
- [生产能力与上架过审](/app/production-compliance) 查看合规配置、安全模块与四商店提审门禁。
- [AI 工厂与脚手架](/app/ai-factory) 使用 10 工具本地 MCP 服务与 3 个代码生成器。

</div>
