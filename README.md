<div align="center">
  <a href="https://mugsun.com/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://mugsun.com/logo-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="https://mugsun.com/logo.svg" />
      <img src="https://mugsun.com/logo.svg" alt="Mugsun" width="220" />
    </picture>
  </a>

  <h1>mugsun-docs</h1>

  <p><strong>Mugsun 开源平台官方中英双语文档站（<a href="https://mugsun.com/">mugsun.com</a>）源码，基于 VitePress 2 构建。</strong></p>

  <p>
    <a href="https://github.com/mugsun/mugsun-docs/releases/latest"><img src="https://img.shields.io/github/v/release/mugsun/mugsun-docs?style=flat-square&color=1d84ff" alt="Release" /></a>
    <a href="https://github.com/mugsun/mugsun-docs/actions/workflows/docs-ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/mugsun/mugsun-docs/docs-ci.yml?branch=main&style=flat-square&label=Docs%20CI" alt="Docs CI" /></a>
    <a href="https://github.com/mugsun/mugsun-docs/actions/workflows/security.yml"><img src="https://img.shields.io/github/actions/workflow/status/mugsun/mugsun-docs/security.yml?branch=main&style=flat-square&label=Security" alt="Security" /></a>
    <img src="https://img.shields.io/badge/VitePress-2-646CFF?style=flat-square&logo=vitepress&logoColor=white" alt="VitePress 2" />
    <a href="./LICENSE"><img src="https://img.shields.io/github/license/mugsun/mugsun-docs?style=flat-square&color=2ea44f" alt="License: MIT" /></a>
  </p>

  <p><strong>简体中文</strong> · <a href="./README_EN.md">English</a> &nbsp;|&nbsp; <a href="https://mugsun.com/">在线文档</a> · <a href="https://mugsun.com/en/">English Docs</a> · <a href="https://demo.mugsun.com">管理后台演示</a> · <a href="https://mugsun.com/demo/">组件演示</a> · <a href="https://gitee.com/mugsun/mugsun-docs">Gitee 镜像</a> · <a href="./CHANGELOG.md">更新日志</a></p>
</div>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://mugsun.com/screenshots/pc/system-menu-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="https://mugsun.com/readme/system-menu.png" />
    <img src="https://mugsun.com/readme/system-menu.png" alt="Mugsun 管理后台菜单权限界面（亮暗双主题文档配图）" width="100%" />
  </picture>
</p>

<details>
<summary>查看更多配套预览：ms-ui 嵌入式 H5 组件演示（mugsun.com/demo/）</summary>

<p align="center">
  <a href="https://mugsun.com/demo/">
    <img src="https://mugsun.com/readme/uniappx-demo.png" alt="ms-ui 五端组件在线 H5 演示" width="100%" />
  </a>
</p>

</details>

本站托管 Mugsun 全栈中英文文档（258 页中文与 258 页英文一一对应），并随构建生成 `llms.txt` 与在线演示。

## 一句话让 AI 开发

用[零术语提示词](https://mugsun.com/guide/ai-workflow#prompt)试做采购单审批。`mugsun-autopilot` 启动本地系统、实现功能，再分别以申请人和审批人的身份走完流程。

按 `mugsun_ux_audit_playbook`，PC 运行 [`pnpm run verify:visual --interactive`](https://mugsun.com/pc/development#visual)。

在 App 运行 [`npm run verify:native`](https://mugsun.com/app/ai-factory#native)，逐张看图并上真机验证。修复后重新构建和复测，交付时列出结果与未验证项。

## 60 秒本地预览与写作

环境要求：Node.js 22 与 pnpm 11。

```bash
git clone https://github.com/mugsun/mugsun-docs.git && cd mugsun-docs
pnpm install --frozen-lockfile
pnpm run docs:dev
```

浏览器打开 <http://localhost:5173>，保存文件后自动热更新。

启动本地预览时不要加 `--host`，避免将开发服务暴露到局域网。

提交改动前，在本地执行生产构建、中文行宽校验与工作流校验：

```bash
pnpm run docs:build
python3 scripts/check-doc-width.py --all
python3 scripts/check-workflows.py
python3 scripts/test-upstream-sync.py
python3 scripts/check-upstream-sync.py --strict
```

### 写作约定

1. 修改或新增页面前先阅读[写作规范](./docs/STYLE.md)。
2. 中文页与 `en/` 同名英文页在同一提交中同步更新，保持结构一致。
3. 新增页面时，同步在 `.vitepress/config/zh.ts` 与 `en.ts` 添加导航。
4. 命令、端口和配置项须对照各仓库 `main` 分支源码核对。
5. 中文段落和列表项单行不超过 80 个可见字符，且不要手动折行。

<details>
<summary>生产构建、子路径部署与线上站点配置</summary>

推送到 `main` 后，Docs CI 完成工作流、行宽、变更日志、上游同步、构建和离线链接检查。

全部通过后，`deploy-docs.yml` 复用本次构建产物，原子发布至阿里云（`mugsun.com`）。

手动发布时，在 Actions 的 Docs CI 中选择 `main` 并勾选 `deploy`。默认只运行检查。

站点路径由 `DOCS_BASE` 决定（默认 `/`）。部署到子路径或在本地预览构建产物：

```bash
DOCS_BASE=/mugsun-docs/ pnpm run docs:build
pnpm run docs:preview
```

| 配置项 | 值 |
| --- | --- |
| 线上主域名 | `mugsun.com`（阿里云 ICP 备案 ECS，经 `scripts/deploy-aliyun.sh` 原子发布） |
| 构建环境 | Node.js 22 + pnpm 11 |
| `DOCS_BASE` | `/` |
| 静态输出目录 | `.vitepress/dist`（Cloudflare Pages 可直接复用同一构建命令） |

</details>

## 站点架构与构建流水线

```mermaid
flowchart LR
  SRC["中英 Markdown 与公共素材（516 页）"] --> BUILD["VitePress 2 构建与 llms.txt"]
  BUILD --> CI["Docs CI 工作流、行宽、变更日志、同步与链接检查"]
  CI --> DEPLOY["阿里云原子发布（mugsun.com）"]
```

## 站点地图与文档分区

| 目录 / 入口 | 线上路由 | 说明 |
| --- | --- | --- |
| `guide/` | [快速开始](https://mugsun.com/guide/getting-started) · [AI 全栈开发](https://mugsun.com/guide/ai-workflow) · [架构](https://mugsun.com/guide/architecture) | 项目介绍、快速开始、架构、生产上线、压测、安全、信创、报错、FAQ 与升级（15 页×双语） |
| `guide/benchmark.md` | [性能压测](https://mugsun.com/guide/benchmark) | 五大数据库三档规模压测基准、自适应交互图表 + 103 页明细矩阵 |
| `core/` | [公共库文档](https://mugsun.com/core/) | `mugsun-core`（`v2.0.0`）Maven BOM、工具包与 17 个 Starter |
| `boot/` | [后端文档](https://mugsun.com/boot/) | `mugsun-boot`（`v2.0.0`）权限、多租户、工作流、GIS、AI、分链审计与六库方言（40 页×双语） |
| `cloud/` | [微服务文档](https://mugsun.com/cloud/) | `mugsun-cloud` 6 核心 + 4 可选领域服务、8 物理分库、Outbox、Cell 单元化与极简 K8s（2 页×双语） |
| `pc/` | [管理后台文档](https://mugsun.com/pc/) | `mugsun-pc`（`v2.0.0`）前端开发、动态权限、亮暗主题与 Docker 部署（14 页×双语） |
| `track/` | [埋点 SDK 文档](https://mugsun.com/track/) | `mugsun-track`（`v1.0.0`）接入指南、10 个插件、Web Vitals 与会话回放（15 页×双语） |
| `uniappx/` | [组件库文档](https://mugsun.com/uniappx/) | `mugsun-uniappx-ui`（`v1.1.6`）`ms-ui` 蒸汽模式五端组件与场景模板（163 页×双语） |
| `app/` | [跨端应用文档](https://mugsun.com/app/) | `mugsun-app`（`v2.0.0`）蒸汽模式五端移动应用基座、合规与 AI 脚手架（5 页×双语） |
| `start/` | [项目生成器](https://mugsun.com/start/) | `mugsun-start`（`2.0.0`）瑞士规格单 [start.mugsun.com](https://start.mugsun.com)、本地容器与 CLI 指南 |
| `demo.md` & `public/` | [在线演示页](https://mugsun.com/demo) · [H5 组件演示](https://mugsun.com/demo/) | 在线演示指南、嵌入式 H5 组件演示、压测图表、品牌素材与各仓 README 截图 |
| `.vitepress/config/` | [llms.txt](https://mugsun.com/llms.txt) · [en/llms.txt](https://mugsun.com/en/llms.txt) | `zh.ts`/`en.ts` 双语导航与构建期自动生成的 AI 索引文件 |
| `en/` | [English Site](https://mugsun.com/en/) | 上述全部分区的 1:1 英文镜像（258 页） |
| `docs/STYLE.md` | 仓库内部 | 文档写作硬指标、术语口径、截图规范与提交前自查清单 |

## 自动化文档质量门禁

| 门禁 | 工作流 / 脚本 | 检查内容 |
| --- | --- | --- |
| 中文行宽门禁 | `docs-ci.yml` · `scripts/check-doc-width.py` | 新增或修改的中文段落与列表项单行可见字符 `<= 80`，禁止硬折行 |
| 上游同步 | `docs-ci.yml` · `scripts/check-upstream-sync.py --strict` | 按快照检查双语 Starter 表、App 数量与工具和技能清单。有兄弟仓时再核对 Git 基线和 Start 目录，读取失败会阻止发布 |
| 站内死链拦截 | `docs-ci.yml` · `docs:build` + `lychee` | VitePress 构建期报错 + 离线 `lychee` 扫描 `.vitepress/dist/**/*.html` |
| 仓库规范与变更日志 | `docs-ci.yml` · `repo-checks.yml` | `check-changelog.py` 与全仓 `CHANGELOG.md <= 80` 字符、`CLAUDE.md -> AGENTS.md` 软链与 Gitleaks |
| 密钥与漏洞扫描 | `security.yml` · `scripts/check-vulns.py` | `gitleaks` 全历史密钥扫描、`osv-scanner` 与 `pnpm audit` 高危阻断（含每日定时巡检） |
| 工作流与自动发布 | `docs-ci.yml` · `deploy-docs.yml` | `check-workflows.py` 校验权限和 Action SHA。`main` 的发布任务只下载同一次运行已检查的构建产物 |

## Mugsun 开源生态

| 仓库 | 版本 | 定位 |
| --- | --- | --- |
| [mugsun-boot](https://github.com/mugsun/mugsun-boot) | `v2.0.0` | Spring Boot 4 模块化后端（权限、多租户、读写分离、按租户分链、AppCDS 与六库方言） |
| [mugsun-cloud](https://github.com/mugsun/mugsun-cloud) | `main` | 自治领域微服务版（6 核心 + 4 可选、8 物理分库、Outbox、Cell 单元化、AppCDS 与极简 K8s） |
| [mugsun-pc](https://github.com/mugsun/mugsun-pc) | `v2.0.0` | Vue 3.5 + Vite 7 + Element Plus 管理后台，动态菜单权限、云治理驾驶舱与亮暗双主题 |
| [mugsun-core](https://github.com/mugsun/mugsun-core) | `v2.0.0` | Maven Central 公共库（BOM + 零 Spring 工具包 + 17 个 Starter，含读写分离） |
| [mugsun-track](https://github.com/mugsun/mugsun-track) | `v1.0.0` | 自托管浏览器埋点 SDK（`@mugsun/track-web`，行为、Web Vitals、错误与会话回放） |
| [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui) | `v1.1.6` | 原生 uni-app x 蒸汽模式五端 UI 组件库，10 个包，151 个公开组件（140 个主组件 + 8 个伴生子组件 + 3 个兼容组件），另有 9 套场景模板 |
| `mugsun-app`（暂未公开） | `v2.0.0` | 蒸汽模式五端跨端移动应用基座（12 个应用页含 2 个 Tab、离线队列与 21 个 MCP 工具，[文档](https://mugsun.com/app/)） |
| [mugsun-start](https://github.com/mugsun/mugsun-start) | `2.0.0` | 官方项目生成器 [start.mugsun.com](https://start.mugsun.com)（规格单、源码检视器、本地容器与 CLI） |
| **[mugsun-docs](https://github.com/mugsun/mugsun-docs)** | **`v2.0.0`** | **双语文档站 [mugsun.com](https://mugsun.com/) 与 `llms.txt` 源码** |
| [mugsun-skills](https://github.com/mugsun/mugsun-skills) | `v2.0.0` | 20 套 Agent Skills 和 10 个 MCP 工具，支持全栈开发。用 `npx skills` 或[插件市场](https://github.com/mugsun/mugsun-skills/blob/main/README.md#2-claude-code)安装 |

> ⭐ **100% MIT 开源，无加密包、无商业墙。** 如果文档帮你省下了搭建与排查时间，欢迎点亮 **Star**，或在 [Issues](https://github.com/mugsun/mugsun-docs/issues) 反馈建议。

## 参与贡献与许可

- 提交前请阅读[贡献指南](./CONTRIBUTING.md)与[写作规范](./docs/STYLE.md)。
- 安全漏洞请按 [SECURITY.md](https://github.com/mugsun/.github/blob/main/SECURITY.md) 私下报告，切勿开启公开 Issue。
- 本项目采用 [MIT](./LICENSE) 协议开源；品牌字体许可见 [LICENSE-Saira-OFL.txt](./public/brand/LICENSE-Saira-OFL.txt)。
