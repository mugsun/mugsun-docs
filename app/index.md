# mugsun-app（跨端移动应用）

mugsun-app 是基于 uni-app x 蒸汽模式和 `ms-ui` 的跨端移动应用模板。一套标准 TypeScript 代码同时面向五个平台。

它默认只保留 12 个基础页面和 2 个底部标签页。认证、合规、离线队列与开发调试台已经内置，业务页面按需生成。

## 从哪里开始

<div class="ms-cards">

- [快速开始与换牌](/app/getting-started) 五分钟跑通本地 Mock，完成换牌、换图标与扩展包管理。
- [核心能力与后端对接](/app/core-and-backend) 查看 20 个 Hooks、业务积木组件与 `mugsun-boot` 真实接口契约。
- [生产能力与上架过审](/app/production-compliance) 五端更新、支付护栏、推送、生物识别、内容安全与提审自检。
- [AI 工厂与脚手架](/app/ai-factory) 使用 7 套可执行技能、本地 MCP 服务与一键代码生成命令。

</div>

## 技术栈与目标平台

| 项目 | 说明 |
| --- | --- |
| 引擎与语言 | uni-app x 蒸汽模式（Vapor Mode + Bytecode）、纯标准 TypeScript |
| 组件库 | 官方 `ms-ui`（`1.0.4`）+ `ms-kits`，8 个可选扩展包按需安装 |
| 覆盖平台 | iOS、Android、HarmonyOS NEXT、微信小程序、Web（H5） |
| 后端适配器 | 内置 `mock`、`rest`、`mugsun-boot` 三态切换，零后端即可运行 |
| 工具链依赖 | 全部 CLI 脚手架、门禁脚本与 MCP 服务基于 Node.js 22+，零第三方 npm 依赖 |
| 开源许可 | MIT，源码位于 [mugsun/mugsun-app](https://github.com/mugsun/mugsun-app) |

## 目录分层与 12 页骨架

工程将框架基础层与业务开发层物理隔离，升级基础能力时尽量不干扰业务代码。

| 目录 | 职责 | 说明 |
| --- | --- | --- |
| `core/` | 请求、路由、状态、存储、支付、安全、平台桥与 20 个 Hooks | 框架核心区，业务按深路径导入 |
| `config/` | `env.ts`、`tabs.ts`、`routes.ts`、`compliance.ts` | 单一真源配置，按项目修改 |
| `api/` | 业务接口层，直接消费 `getHttpClient()` 或生成客户端 | 业务开发区 |
| `components/app-*` | `app-page` 及 4 个通用业务卡片与筛选积木 | 业务组件统一 `app-` 前缀 |
| `pages/` | 主包仅含 `home` 与 `mine` 2 个标签页，保持主包精简 | 新增标签页用 `npm run gen:tab` |
| `subpackages/` | 登录、设置、隐私中心、注销、改密、协议、WebView、404、调试台共 10 页 | 新增业务页用 `gen:page` 或 `gen:module` |
| `uni_modules/ms-*` | `ms-ui`、`ms-kits` 与按需安装的扩展包，带 SHA-256 同步锁 | 用 `sync:ui` 和 `addon` 管理 |
| `scripts/` 与 `tools/` | 8 项静态门禁、代码脚手架、换牌换图标工具与本地 MCP 服务 | 零第三方依赖 |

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

- [快速开始与换牌](/app/getting-started) 克隆工程，用一条命令完成品牌定制与图标生成。
- [ms-ui 组件文档](/uniappx/) 查看全部 151 个组件的属性、事件与在线 H5 演示。
- [架构说明](/guide/architecture) 查看 `mugsun-app` 与后端、管理后台和埋点服务的协作方式。

</div>
