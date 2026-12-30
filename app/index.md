# mugsun-app（跨端移动应用）

mugsun-app 是基于 uni-app x 蒸汽模式和 `ms-ui` 的跨端移动应用模板。一套标准 TypeScript 代码同时面向五个平台。

它内置 4 个底部标签页与 13 个分包页（含认证、AI 对话、合规、外观工作室与调试台），并附带离线乐观队列。

## 从哪里开始

<div class="ms-cards">

- [快速开始与项目初始化](/app/getting-started) 五分钟跑通本地 Mock，完成初始化、适配器切换与组件校验。
- [核心能力与后端对接](/app/core-and-backend) 查看 11 个核心 Hooks、离线乐观队列与 `mugsun-boot` 接口契约。
- [生产能力与上架过审](/app/production-compliance) 内置双语离线合规、外链白名单、脱敏与四商店提审门禁。
- [AI 工厂与脚手架](/app/ai-factory) 使用 4 套技能、10 工具本地 MCP 服务与 3 个代码生成器。

</div>

## 技术栈与目标平台

| 项目 | 说明 |
| --- | --- |
| 引擎与语言 | uni-app x 蒸汽模式（Vapor Mode + Bytecode）、纯标准 TypeScript |
| 组件库 | 仓库内置 `ms-ui`（`1.1.2`）+ `ms-kits` + `ms-markdown`；开源组件文档见 `mugsun-uniappx-ui`（`v1.1.2`） |
| 覆盖平台 | iOS、Android、HarmonyOS NEXT（待真机实测）、微信小程序、Web（H5） |
| 后端适配器 | 内置 `mock`、`rest`、`mugsun-boot` 三态切换，零后端即可运行 |
| 工具链依赖 | 全部 CLI 脚手架、门禁脚本与 MCP 服务基于 Node.js 22.15+，零第三方 npm 依赖 |
| 开源许可 | MIT，`mugsun-app` 仓库暂未公开（可先使用开源的 [ms-ui](https://github.com/mugsun/mugsun-uniappx-ui) 与 [start.mugsun.com](https://start.mugsun.com)） |

## 目录分层与 17 页应用骨架

工程将框架基础层与业务开发层物理隔离，升级基础能力时尽量不干扰业务代码。

| 目录 | 职责 | 说明 |
| --- | --- | --- |
| `core/` | 请求、SSE、离线队列 `offline/queue.ts`、路由、存储、安全与 11 个 Hooks | 框架核心区，业务按深路径导入 |
| `config/` | `env.ts`、`routes.ts`、`compliance.ts` | 单一真源配置，按项目修改 |
| `api/` | 业务接口层，直接消费 `getHttpClient()` 或生成客户端 | 业务开发区 |
| `components/app-page` | 统一页面壳，集成 `ms-page` v2、反馈宿主与开发期调试入口 | 主包共用外壳组件 |
| `pages/` | 主包 4 个标签页：`home`、`discover`、`inbox`、`mine`（另含反馈弹窗页） | `pages.json` 主包共 5 条路由 |
| `subpackages/` | `auth`、`ai`、`dev`、`settings`（5 页）、`common`（5 页），共 13 页 | 含外观工作室、合规与 Pro DevTools |
| `uni_modules/ms-*` | `ms-ui`、`ms-kits`、`ms-markdown`，带 SHA-256 同步锁 | 用 `npm run sync:ui` 管理 |
| `scripts/` 与 `tools/` | 门禁脚本、代码生成器、`check-i18n` 与 10 工具本地 MCP 服务 | 零第三方依赖 |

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
