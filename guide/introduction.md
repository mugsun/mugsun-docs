---
title: 介绍
description: 了解 mugsun 2.0.0 的定位、对比常见后台模板的工程差异、模块组成与 30 秒上手路线。
---

# 介绍

## 30 秒选路 {#30-秒选定你的上手路线}

- **马上体验**。打开[在线演示](/demo)，或用 Git + Docker Compose [在本机启动](/guide/getting-started)。
- **创建工程**。用[项目生成器](/start/)创建工程，或[从源码启动](/guide/getting-started#本地开发)。
- **AI 辅助开发**。安装 [Mugsun Skills](/guide/ai-workflow)，让 AI 先给方案，确认后再改代码。

## Mugsun 能帮你做什么

大多数中后台项目启动前都要花几周拼装权限、多租户、工作流、埋点与国密加密。

mugsun 2.0.0 把这些刚需收口到同一套 MIT 开源仓库里，后端与管理后台配套交付。

账号权限、三模式多租户、工作流与代码生成开箱即用，埋点、GIS 与 AI 按需打包或开关。

![登录后看到的工作台](/screenshots/pc-workbench.png)

## 与常见开源后台模板有何不同

做技术选型时，以下五项实测与源码事实能帮你快速判断是否值得引入生产：

| 对比维度 | 常见开源后台模板 | mugsun 2.0.0 |
| --- | --- | --- |
| 开源授权与完整性 | 核心免费、高级功能闭源或收费解锁 | 100% MIT 全量开源，无商业阉割与隐藏付费墙 |
| 扩展业务模块 | 仅含基础 CRUD，埋点、GIS、AI 需外采 | 埋点、GIS、AI、工作流与 MCP 原生同仓、可裁剪 |
| 性能与大表依据 | 缺少公开大表数据，深分页与导出易 OOM | 五库千万级 103 页实测、最高提速 `14.52x`、导出零堆增 |
| 安全与工程门禁 | 口令 BCrypt 为主、人工回归测试 | SM2/SM3/SM4-GCM、Argon2id、100% 变异测试与 103 页 E2E |
| 信创与多数据库 | 仅限单一 MySQL 或手改 SQL 迁移 | 六方言单基线 `V1__baseline.sql`，五库千万级验证通过 |

详细压测数据、国密安全防线与七库支持矩阵分别见[性能压测基准](/guide/benchmark)、[安全与工程质量](/guide/security)与[信创与多数据库](/guide/xinchuang)。

## 它由哪几部分组成

| 仓库 | 角色 | 版本 | 核心技术栈 |
| --- | --- | --- | --- |
| [mugsun-boot](/boot/) | 单体模块化后端（单 JAR，含 AppCDS 与分链审计） | `2.0.0` | JDK 25、Spring Boot 4、MyBatis-Flex |
| [mugsun-cloud](/cloud/) | 自治领域微服务版（6 核心 + 4 可选，8 物理分库） | `main` | Spring Cloud、Nacos 3、Outbox、K8s |
| [mugsun-pc](/pc/) | 管理后台（103 个实测页面，含云治理驾驶舱） | `2.0.0` | Vue 3、Vite 7、Element Plus |
| [@mugsun/track-web](/track/) | 浏览器埋点 SDK（npm） | `1.0.0` | TypeScript、IndexedDB、rrweb |
| [ms-ui](/uniappx/) | 151 个公开组件（140 个主组件 + 8 个伴生子组件 + 3 个兼容组件） | `v1.1.6` | uni-app x 蒸汽模式、uvue、TypeScript |
| [mugsun-app](/app/) | 跨端移动应用基座（12 个业务页，含 2 个 Tab） | `2.0.0` | uni-app x 蒸汽模式、`ms-ui`、TypeScript |
| [mugsun-core](/core/) | 后端公共 BOM 与 17 套 Starter（含读写分离） | `2.0.0` | Maven Central（`com.mugsun`，JDK 25） |
| [mugsun-start](/start/) | 项目生成器（规格单与 CLI） | `2.0.0` | JDK 25、Spring Boot 4、Vue 3 |
| [mugsun-skills](https://github.com/mugsun/mugsun-skills) | 20 套 Agent Skills | `v2.0.0` | `mugsun-autopilot` 与 10 个 MCP 工具支持[自主交付](/guide/ai-workflow#autopilot) |

每个仓库都遵循 MIT 许可，既可整套落地，也可单独引入 `mugsun-core`、`@mugsun/track-web` 或 `ms-ui`。

`ms-ui` 源码在 [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui)，文档站提供全部 151 篇交互组件页与 9 套场景说明。

## 它是怎么运行的

<ArchDiagram />

- 后端打成一个可执行 JAR，默认搭配 PostgreSQL 和 Redis，也可按 Profile 切换到 MySQL 或国产数据库。
- 管理后台把业务请求发往 `/api`，动态路由、菜单与按钮权限完全由 `/auth/info` 下发。
- 埋点、GIS 与 AI 三个可选模块既可在构建期裁剪，也可在启动期用环境变量关闭。
- 埋点事件写入独立的 `mugsun_track` 库，避免高并发采集拖慢核心业务库。

各仓库职责与开关细节见[架构](/guide/architecture)。

## 更多评估与开发路线

| 你现在的目标 | 直接走这里 | 预计耗时 |
| --- | --- | --- |
| 做技术选型评审、看千万级压测实证 | [性能压测基准](/guide/benchmark) | 3 分钟 |
| 确认国产库、ARM64 与等保合规细节 | [信创与多数据库](/guide/xinchuang) · [安全与工程质量](/guide/security) | 5 分钟 |
| 零安装体验跨端移动端组件库 | [在线演示](/demo#ms-ui) | 1 分钟 |
| 搭建五端跨端移动应用（iOS/Android/鸿蒙/小程序/H5） | [mugsun-app 快速开始](/app/getting-started) | 5 分钟 |
| 评估微服务拓扑、8 分库、Outbox 与极简 K8s 部署 | [mugsun-cloud 微服务概述](/cloud/) | 5 分钟 |

## 适合与不适合

| 适合 | 不适合 |
| --- | --- |
| 数据必须留在内网的企业中后台与 SaaS 系统 | 追求完全无代码拖拽建站的项目 |
| 希望把管理后台与自托管行为分析一套收口的团队 | 只需要静态前端模板、不配后端的项目 |
| 有国产数据库、国密算法或等保合规要求的项目 | 希望直接采购公有云托管埋点服务的团队 |

## 下一步

<div class="ms-cards">

- [快速开始](/guide/getting-started) 三条 Docker 命令在本机打开完整的管理后台。
- [性能压测基准](/guide/benchmark) 查看五大数据库千万级全页面压测数据与图表。
- [安全与工程质量](/guide/security) 查看国密加密、等保自检与自动化质量门禁。
- [信创与多数据库](/guide/xinchuang) 查看七大数据库分级支持矩阵与切换命令。

</div>
