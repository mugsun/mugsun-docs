# 管理后台概述

[mugsun-pc](https://github.com/mugsun/mugsun-pc) 是 mugsun `1.1.0` 的配套管理后台，基于 Vue 3、Vite 7 与 Element Plus。

它不依赖硬编码路由或假数据：所有菜单、按钮权限与业务接口均由 [mugsun-boot](/boot/) 实下发。

系统管理、多租户、工作流与低代码开箱即用；埋点分析、GIS 与 AI 中心可在构建时按需裁剪。

![埋点分析里的数据概览页](/readme/track-overview.png)

## 从哪里开始

<div class="ms-cards">

- [本地开发](/pc/development) 三分钟跑通本机热更新，掌握命令、门禁与新增页面流程。
- [工作台](/pc/workbench) 登录后的首屏布局、更新日志卡、快捷入口与 AI 助手抽屉。
- [GIS 与地图](/pc/gis) 二维 OpenLayers、三维 Cesium、图层导入与空间分析。
- [Docker 部署](/pc/deploy-docker) 非 root Nginx 镜像、`/api` 代理与前置网关配置。

</div>

## 工程指标与实证

以下指标来自 `mugsun-pc 1.1.0` 源码与无头 Chrome 实测，完整压测见[性能压测基准](/guide/benchmark)。

| 维度 | 实测基线 | 说明 |
| --- | --- | --- |
| 全站路由覆盖 | 103 个路由页面 | 零跳过真实 UI Playwright E2E 全部通过 |
| 千万级热切换 | 17–46 ms | L1–L3 高频大表路由热切实测，0 控制台与页面错误 |
| 单元与变异 | 上次实测 3083 项单测，当前有 218 个测试文件 / 90% 变异门禁 | Vitest + StrykerJS 守卫请求错误、多语言与云治理接口（实测 `94.64%`） |
| 传输与构建加固 | SM2 / SM4-GCM / 零 `eval` | 生产构建零 `.map` 与 `eval`，配非 root Nginx 与严格 CSP |
| 主题与双语 | 亮暗双主题 / 中英双语 | 零图片毛玻璃微矢量舞台（登录/异常/锁屏/设置）与单点白标配置 |

## 启动

需要 Node.js 22.13+ 与 pnpm 11.11+。先按[快速开始](/guide/getting-started)在 `8080` 端口启动后端。

::: code-group

```bash [Gitee（国内推荐）]
git clone https://gitee.com/mugsun/mugsun-pc.git && cd mugsun-pc
pnpm config set registry https://registry.npmmirror.com
pnpm install
pnpm dev
```

```bash [GitHub]
git clone https://github.com/mugsun/mugsun-pc.git && cd mugsun-pc
pnpm install
pnpm dev
```

:::

终端输出本地地址后，浏览器会自动打开 <http://localhost:3006> 并显示登录页。

使用 `admin` 和后端初始口令登录，侧栏菜单随 `/auth/info` 返回后即表示前后端联调成功。

开发期 `/api` 请求自动转发到 `http://localhost:8080`。如需指向其他后端，修改 `.env.development` 的 `VITE_API_PROXY_URL`。

::: details 常见启动卡点
- 打开登录页报接口错误或白屏：先跑 `curl http://localhost:8080/ping` 确认后端返回正常。
- 3006 端口已被占用：修改 `.env` 中的 `VITE_PORT`，并同步更新后端 `MUGSUN_FRONT_URL`。
- 只想先看界面效果：不必安装 Node.js，用[快速开始](/guide/getting-started)的 Docker Compose 一键启动。
:::

## 有哪些页面

| 菜单 | 页面 |
| --- | --- |
| 系统管理 | 用户、角色与菜单，部门、岗位与区划，字典、参数、节假日、序号与监控 |
| [工作流](/boot/features/workflow) | [流程设计器](/pc/designer)、图形流程设计器、审批中心与待办工作台 |
| [低代码](/boot/codegen/) | 代码生成、AI 辅助建模、动态建表与表单设计 |
| [租户运营](/boot/tenant/) | 租户管理、租户套餐与独立数据源配置 |
| [开放平台](/boot/open-api) | API 密钥、OAuth2 客户端、MCP 接入与调用日志 |
| [埋点分析](/track/)（可选） | 数据概览、事件、漏斗与留存，访问路径、性能、错误问题单与会话回放 |
| [地理信息](/pc/gis)（可选） | 地图工作台、图层管理、空间分析、示例实验室与底图配置 |
| [AI 中心](/pc/ai-center)（可选） | 模型配置、知识库、应用编排、MCP 工具箱、问数、配额与账单 |
| [微服务治理](/cloud/)（接 `mugsun-cloud`） | 6 核心 + 4 可选实例健康、在线日志调级（25 条分页）、Outbox 状态与死信重放 |

界面内置亮暗主题与中英双语切换。下图是地理信息模块的地图工作台。

![地理信息的地图页](/readme/gis-map.png)

## 关闭可选模块 {#关闭可选模块}

三个构建开关位于 `.env`，默认全部开启：

```ini
VITE_ENABLE_GIS = true
VITE_ENABLE_TRACK = true
VITE_ENABLE_AI = true
```

将对应开关设为 `false` 并重新构建，该模块的路由与插件不会再打进产物，也可直接删去 `modules/` 下的对应目录。

后端配套的两层开关规则见[架构 · 可选模块](/guide/architecture#可选模块)。

## 技术栈与代码结构

| 分层 | 技术选型 |
| --- | --- |
| 框架与界面 | Vue 3、Vite 7、TypeScript、Element Plus、Tailwind CSS 4、Pinia |
| 可视化与地图 | ECharts 6、OpenLayers、Cesium |
| 流程与低代码 | Vue Flow、FormCreate |
| 安全与传输 | `sm-crypto`（SM2/SM4-GCM）、DOMPurify、`@mugsun/track-web` |

| 目录 | 职责 |
| --- | --- |
| `src/` | 登录鉴权、国密请求封装、动态路由与系统管理页面 |
| `modules/gis/` | 可选模块：二维与三维地图、图层管理与空间分析 |
| `modules/track/` | 可选模块：埋点接入、漏斗留存、性能错误与会话回放 |
| `modules/ai/` | 可选模块：模型、知识库、应用编排、MCP 工具箱与助手 |
| `e2e/` `e2e-ui/` `e2e-smoke/` | Playwright 端到端测试、无后端 UI 自检与真链路冒烟 |
| `docker/` | 非 root Nginx 配置、CSP 启动校验脚本与 Compose 编排 |

运行 `pnpm gen:api` 可直接读取后端 OpenAPI 文档并生成强类型定义 `src/types/api/openapi.d.ts`。

## 目前的限制

- 必须配合 `mugsun-boot` 运行，不内置独立的 Mock 后端。
- 只读演示站已上线：<https://demo.mugsun.com>（`demo` / `MugsunDemo2026!`）；完整读写见[在线演示](/demo#local)。

## 许可

MIT 许可。界面基于 [art-design-pro](https://github.com/Daymychen/art-design-pro)（MIT）修改，二次分发须保留仓库根目录的 `NOTICE` 文件。

## 下一步

<div class="ms-cards">

- [本地开发](/pc/development) 完整命令、测试门禁、会话存储与新增页面指南。
- [设计器](/pc/designer) 审批流程设计器、图形流程与 AI 应用编排画布。
- [UI 自检](/pc/ui-check) 提交前在本地跑通界面布局与真链路冒烟。
- [内容安全策略（CSP）](/pc/csp) 切换严格拦截模式并运行 CSP 端到端检查。

</div>
