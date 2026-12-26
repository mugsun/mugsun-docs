# 管理后台概述

[mugsun-pc](https://github.com/mugsun/mugsun-pc) 是 mugsun `1.0.0` 管理后台，基于 Vue 3、Vite 7 与 Element Plus。

所有业务接口均由 [mugsun-boot](/boot/) 提供。系统管理、多租户、工作流与低代码页面均已内置。

埋点分析、GIS 与 AI 中心是三个可选模块，构建时可按需裁剪。

![埋点分析里的数据概览页](/readme/track-overview.png)

## 从哪里开始

<div class="ms-cards">

- [本地开发](/pc/development) 启动命令、测试套件、接口类型生成与新增页面流程。
- [工作台](/pc/workbench) 统计卡片、更新日志、快捷入口与 AI 助手抽屉。
- [GIS 与地图](/pc/gis) 二维 OpenLayers、三维 Cesium、图层与空间分析。
- [Docker 部署](/pc/deploy-docker) 非 root Nginx 镜像、`/api` 代理与前置网关配置。

</div>

## 工程指标与实证

以下数据取自 `mugsun-pc 1.0.0` 源码与无头 Chrome 实测报告，完整压测见[性能压测基准](/guide/benchmark)。

| 维度 | 实测基线 | 说明 |
| --- | --- | --- |
| 界面覆盖 | 103 个路由页面 | 零跳过真实 UI Playwright E2E 全部通过 |
| 热切首屏 | 17–46 ms | 千万级数据下高频大表路由热切换实测，0 控制台错误 |
| 单元与变异 | 871 项单测 / 90% 变异门禁 | Vitest + StrykerJS 守卫请求错误处理与多语言模块 |
| 传输与构建 | SM2 / SM4-GCM / 零 `eval` | 生产产物无 `.map` 与 `eval`，非 root Nginx + 严格 CSP |
| 主题与语言 | 亮暗双主题 / 中英双语 | 遵循 WCAG 2.1 AA 对比度，内置自定义空态与离线图标 |

## 启动

需要 Node.js 22.13+ 与 pnpm 11.11+。先按[快速开始](/guide/getting-started)在 `8080` 端口启动后端。

```bash
git clone https://github.com/mugsun/mugsun-pc.git && cd mugsun-pc
pnpm install
pnpm dev
```

浏览器会自动打开 <http://localhost:3006>。用 `admin` 和后端初始口令登录即可进入工作台。

开发服务器默认把 `/api` 转发到 `http://localhost:8080`。如需改后端地址，修改 `.env.development` 的 `VITE_API_PROXY_URL`。

::: details 常见启动卡点
- 打开后登录报错或白屏：先执行 `curl http://localhost:8080/ping` 确认后端已就绪。
- 3006 端口被占用：修改 `.env` 中的 `VITE_PORT`，并同步更新后端 `MUGSUN_FRONT_URL`。
- 只想快速试用：不必安装 Node.js，用[快速开始](/guide/getting-started)的 Docker Compose 一键启动。
:::

## 有哪些页面

| 菜单 | 页面 |
| --- | --- |
| 系统管理 | 用户、角色、菜单、部门与岗位，字典、参数、区划、节假日与序号，日志与服务监控 |
| [工作流](/boot/features/workflow) | [流程设计器](/pc/designer)、图形流程设计器、审批中心与待办工作台 |
| [低代码](/boot/codegen/) | 代码生成、AI 辅助建模、动态建表与表单设计 |
| [租户运营](/boot/tenant/) | 租户管理、租户套餐与独立数据源配置 |
| [开放平台](/boot/open-api) | API 密钥、OAuth2 客户端、MCP 接入与调用日志 |
| [埋点分析](/track/)（可选） | 数据概览、事件、漏斗与留存，访问路径、性能、错误问题单与会话回放 |
| [地理信息](/pc/gis)（可选） | 地图工作台、图层管理、空间分析、示例实验室与底图配置 |
| [AI 中心](/pc/ai-center)（可选） | 模型配置、知识库、应用编排、MCP 工具箱、问数、配额与账单 |

界面支持中英双语和亮暗双主题，权限数据由后端 `/auth/info` 统一下发。下图是地理信息地图页。

![地理信息的地图页](/readme/gis-map.png)

## 关闭可选模块 {#关闭可选模块}

三个构建开关位于 `.env`，默认全部开启：

```ini
VITE_ENABLE_GIS = true
VITE_ENABLE_TRACK = true
VITE_ENABLE_AI = true
```

将对应项设为 `false` 并重新构建，该模块的路由与插件不会再注册，也可删去 `modules/` 下的对应目录。

后端配套的两层开关规则见[架构 · 可选模块](/guide/architecture#可选模块)。

## 技术栈与代码结构

界面基于 Vue 3、Vite 7、TypeScript、Element Plus 与 Tailwind CSS 4，内置 Pinia 与 ECharts。

专业模块采用 OpenLayers、Cesium、Vue Flow、FormCreate、`sm-crypto` 与 DOMPurify。

| 目录 | 内容 |
| --- | --- |
| `src/` | 登录鉴权、国密请求封装、动态路由与系统管理页面 |
| `modules/gis/` | 可选模块：二维与三维地图、图层管理、空间分析 |
| `modules/track/` | 可选模块：埋点接入管理、漏斗留存、性能错误与回放看板 |
| `modules/ai/` | 可选模块：模型、知识库、应用编排、MCP 工具箱与助手 |
| `e2e/` `e2e-ui/` `e2e-smoke/` | Playwright 端到端测试、无后端 UI 自检与真链路冒烟 |
| `docker/` | 非 root Nginx 配置、CSP 启动校验脚本与 Compose 编排 |

接口类型使用 `pnpm gen:api` 从运行中后端的 OpenAPI 文档自动生成，写入 `src/types/api/openapi.d.ts`。

## 目前的限制

- 必须配合 `mugsun-boot` 运行，不内置独立的 Mock 后端。
- 暂无公网演示站，请在本地按[在线演示](/demo)用 Docker 一键体验。

## 许可

MIT 许可。界面基于 [art-design-pro](https://github.com/Daymychen/art-design-pro)（MIT）修改，二次分发须保留仓库根目录的 `NOTICE` 文件。

## 下一步

<div class="ms-cards">

- [本地开发](/pc/development) 常用命令、测试门禁、会话存储与新增页面步骤。
- [设计器](/pc/designer) 流程设计器、图形流程与 AI 应用编排画布用法。
- [UI 自检](/pc/ui-check) 提交前在本地跑完界面自检与真链路冒烟。
- [内容安全策略（CSP）](/pc/csp) 开启严格拦截模式并跑通 CSP 端到端检查。

</div>
