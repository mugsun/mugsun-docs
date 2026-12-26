---
title: 介绍
description: 了解 mugsun 1.0.0 的组成、核心优势、适用边界与上手路径。
---

# 介绍

mugsun 1.0.0 是一套 MIT 许可的开源中后台平台，后端和管理后台配套交付。

账号权限、多租户、工作流与代码生成已就绪，埋点、GIS 与 AI 作为可选模块按需启用。

![登录后看到的工作台](/screenshots/pc-workbench.png)

## 为什么选择 mugsun 1.0.0

| 维度 | 实测与工程依据 | 详细文档 |
| --- | --- | --- |
| 千万级性能 | PG 16 在 1,007 万行 103 页下 P50 `19.99 ms`，查询优化最高提速 `14.52x` | [性能压测基准](/guide/benchmark) |
| 国密与安全 | SM2 传输、SM4-GCM 全量字段加密、Argon2id、审计哈希链与 100% 变异门禁 | [安全与工程质量](/guide/security) |
| 信创与多库 | 五大数据库千万级全页面零报错实测，另有 Oracle 与 SQL Server 单基线方言 | [信创与多数据库](/guide/xinchuang) |
| 全栈协同 | 后端下发动态菜单、按钮与接口权限，前端零硬编码，移动端附实时 H5 演示 | [在线演示](/demo) |
| 工程严苛度 | 103 页真 UI 无头 E2E 零绕过通过，Trivy 0 严重漏洞，Sigstore 供应链签名 | [安全与工程质量](/guide/security) |

## 它由哪几部分组成

| 仓库 | 角色 | 版本 | 核心技术栈 |
| --- | --- | --- | --- |
| [mugsun-boot](/boot/) | 单体模块化后端（单 JAR） | `1.0.0` | JDK 21、Spring Boot 4、MyBatis-Flex |
| [mugsun-pc](/pc/) | 管理后台（103 个实测页面） | `1.0.0` | Vue 3、Vite 7、Element Plus |
| [@mugsun/track-web](/track/) | 浏览器埋点 SDK（npm） | `1.0.0` | TypeScript、IndexedDB、rrweb |
| [ms-ui](/uniappx/) | uni-app x 组件库（151 组件） | `v1.0.1` | uni-app x 蒸汽模式、uvue、TypeScript |
| [mugsun-core](/core/) | 后端公共 BOM 与 16 套 Starter | `1.0.0` | Maven Central（`com.mugsun`） |
| [mugsun-start](/start/) | 项目生成器 | 开发中 | Spring Initializr |

仓库均以 MIT 许可发布，可以整套落地，也可以只引入 `mugsun-core`、`@mugsun/track-web` 或 `ms-ui`。

`ms-ui` 源码在 [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui)，文档站提供 120 篇交互组件页与 8 套场景说明。

移动端业务参考应用骨架 `mugsun-app` 目前处于开发中，说明见 [ms-ui 概述](/uniappx/)。

## 它是怎么运行的

<ArchDiagram />

- 后端打成一个可执行 JAR，默认搭配 PostgreSQL 和 Redis，也可切换到 MySQL 或国产数据库。
- 管理后台将业务请求发往 `/api`，菜单、路由与按钮权限由 `/auth/info` 统一返回。
- 埋点、GIS 与 AI 三个可选模块既可在构建期裁剪，也可在启动期用环境变量独立关闭。
- 埋点事件落入独立的 `mugsun_track` 库，与核心业务库分离。

各仓库职责与开关细节见[架构](/guide/architecture)。

## 选择你的上手路线

| 目标 | 推荐入口 | 预计耗时 |
| --- | --- | --- |
| 零源码在本机看完整管理后台 | [快速开始（Docker）](/guide/getting-started) | 5 分钟 |
| 本地调试后端接口与前端页面 | [快速开始（从源码启动）](/guide/getting-started#本地开发) | 10 分钟 |
| 评估千万级并发与数据库表现 | [性能压测基准](/guide/benchmark) | 3 分钟 |
| 国产数据库、ARM64 与国密合规 | [信创与多数据库](/guide/xinchuang) | 5 分钟 |
| 直接试用跨端移动端组件库 | [在线演示](/demo#ms-ui) | 1 分钟 |

## 适合与不适合

| 适合 | 不适合 |
| --- | --- |
| 数据必须留在内网的企业中后台与 SaaS 系统 | 追求完全无代码拖拽建站的项目 |
| 需要兼顾管理后台与自托管行为分析的团队 | 只需要静态前端模板、不配后端的项目 |
| 有国产数据库、国密算法或等保合规要求的项目 | 希望直接采购公有云托管埋点服务的团队 |

## 下一步

<div class="ms-cards">

- [快速开始](/guide/getting-started) 三条 Docker 命令在本机打开完整的管理后台。
- [性能压测基准](/guide/benchmark) 查看五大数据库千万级全页面压测数据与图表。
- [安全与工程质量](/guide/security) 查看国密加密、等保自检与自动化质量门禁。
- [信创与多数据库](/guide/xinchuang) 查看七大数据库分级支持矩阵与切换命令。

</div>
