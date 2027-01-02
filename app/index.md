# mugsun-app（跨端移动应用）

mugsun-app 是基于 uni-app x 蒸汽模式和 `ms-ui` 的跨端移动应用模板。一套标准 TypeScript 代码同时面向五个平台。

打开 [Mugsun Start](https://start.mugsun.com)，选全栈平台或单体后端，勾选「附带移动端」。下载解压后进入 `mobile/`。只需移动端可选 `mobile-app`。

应用有 12 个业务页，包括主包的 2 个底部标签页和 10 个分包页。主包另注册 1 个反馈弹窗 `ms-feedback-dialog`。

## 从哪里开始

<div class="ms-cards">

- [快速开始与项目初始化](/app/getting-started) 五分钟跑通本地 Mock，完成初始化、适配器切换与组件校验。
- [核心能力与后端对接](/app/core-and-backend) 查看常用 Hooks、离线队列与 `mugsun-boot` 接口契约。
- [生产能力与上架过审](/app/production-compliance) 内置双语离线合规、外链白名单、脱敏与四商店提审门禁。
- [AI 工厂与脚手架](/app/ai-factory) 使用 7 套技能、21 个 MCP 工具与代码生成器。

</div>

## 技术栈与目标平台

| 项目 | 说明 |
| --- | --- |
| 引擎与语言 | uni-app x 蒸汽模式（Vapor Mode + Bytecode）、纯标准 TypeScript |
| 组件库 | 模板锁定版本 `1.1.6`（`ms-ui` / `ms-kits` / `ms-webview` 同为 `1.1.6`），先[核对内置版本](/app/getting-started)，见 [组件文档](/uniappx/) |
| 覆盖平台 | iOS、Android、HarmonyOS NEXT（待真机实测）、微信小程序、Web（H5） |
| 后端适配器 | 内置 `mock`、`rest`、`mugsun-boot` 三态切换，零后端即可运行 |
| 工具链依赖 | 全部 CLI 脚手架、门禁脚本与 MCP 服务基于 Node.js 22.15+，零第三方 npm 依赖 |
| 开源许可 | MIT，`mugsun-app` 仓库暂未公开（可先使用开源的 [ms-ui](https://github.com/mugsun/mugsun-uniappx-ui) 与 [start.mugsun.com](https://start.mugsun.com)） |

## 12 个业务页的目录结构

工程将框架基础层与业务开发层物理隔离，升级基础能力时尽量不干扰业务代码。

| 目录 | 职责 | 说明 |
| --- | --- | --- |
| `core/` | 请求、SSE、离线队列 `offline/queue.ts`、路由、存储、安全与 20 个 Hooks | 框架核心区，业务按深路径导入 |
| `config/` | `tabs.ts` 定义底部标签，`routes.ts` 定义业务路由 | 与 `pages.json` 同步 |
| `api/` | 业务接口层，直接消费 `getHttpClient()` 或生成客户端 | 业务开发区 |
| `components/app-page` | 统一页面壳，集成 `ms-page` v2、反馈宿主与开发期调试入口 | 主包共用外壳组件 |
| `pages/` | 「首页」`pages/home/index` 和「我的」`pages/mine/index` | 这 2 个页面组成底部标签栏 |
| `subpackages/` | `auth/login`、`settings`（5 页）、`common`（3 页）和 `dev/inspector` | 共 10 页 |
| `uni_modules/ms-*` | 组件库与扩展包，带 SHA-256 同步锁 | 用 `npm run sync:ui` 管理 |
| `scripts/` 与 `tools/` | 静态检查、代码生成器与本地 MCP 服务 | 零第三方依赖 |

## 蒸汽模式编码约束

所有 `.uvue` 页面和 `.ts` 文件均受 `npm run check:vapor` 静态门禁约束，避免五端编译与运行期踩坑。

- 只写 `<script setup lang="ts">` 与纯 `.ts`，禁用 `lang="uts"` 与 `interface`。
- 样式只写扁平 BEM 单类名，禁用 `scoped`、`:deep()`、`grid`、`gap` 和 `position: sticky`。
- 遵循五端蒸汽 CSS 守卫：`letter-spacing` 用 `px`，渐变只用方向关键字不用 `deg`。
- Android 蒸汽下禁止同节点叠底色与渐变，双层高光须拆独立 `__sheen` 子节点。
- 禁止 `await uni.request(...)`，所有请求通过 `core/http` 发起。
- `core/hooks/` 不建桶文件，统一使用 `core/hooks/useXxx` 深路径导入，减小小程序主包体积。

## 下一步

<div class="ms-cards">

- [快速开始与项目初始化](/app/getting-started) 克隆工程并运行 `doctor` 与 `check:all` 完成初始化。
- [ms-ui 组件文档](/uniappx/) 查看 137 个核心组件（151 篇含套装与场景文档）与 H5 演示。
- [架构说明](/guide/architecture) 查看 `mugsun-app` 与后端、管理后台和埋点服务的协作方式。

</div>
