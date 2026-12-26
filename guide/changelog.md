---
pageClass: ms-first-col-nowrap
---

# 更新日志

本页记录各仓库正式发布的重要变更。各仓库根目录的 `CHANGELOG.md` 记得更细，见[各仓库的完整记录](#repos)。

## 1.0.0（2026-12-26）

mugsun 首个全栈正式版本 `1.0.0` 发布，所有公开仓库统一以 MIT 许可对齐版本号。

| 范围 | 变更 |
| --- | --- |
| mugsun-core | 发布 `1.0.0` 至 Maven Central，基于 JDK 21、Spring Boot 4.1 与 Jackson 3，内置 BOM、基础工具及多套常用 Starter，见 [Core 概述](/core/) |
| mugsun-boot | 发布 `1.0.0`，包含系统权限、多租户、工作流、代码生成、开放平台、动态限流、节假日日历与行为验证码，以及 GIS、埋点、AI 三个可选模块，见[后端概述](/boot/) |
| mugsun-boot | 提供六套方言单基线迁移 `V1__baseline.sql` 与埋点库 `T1__baseline.sql`，支持 PostgreSQL、MySQL、openGauss、达梦与金仓 |
| mugsun-pc | 发布 `1.0.0`，基于 Vue 3、Vite 7 与 Element Plus，覆盖工作台、系统管理、设计器、GIS 地图、AI 中心与埋点分析看板，见[管理后台](/pc/) |
| 埋点 SDK | 发布 `@mugsun/track-web@1.0.0` 至 npm，支持事件采集、接口监控、性能与错误监控、会话回放、圈选与精确位置插件，见[埋点概述](/track/) |
| ms-ui | 开源 [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui) `v1.0.0`，包含 111 个核心组件、8 个可选插件与 8 套场景模板，见 [ms-ui](/uniappx/) |
| 文档站 | 上线五库三档全 103 页[性能压测基准](/guide/benchmark)、在线 H5 演示与标准 `llms.txt` 构建产物 |

## 升级与接入注意点 {#breaking}

首次部署或从早期开发版迁至 `1.0.0` 时，请重点核对以下约定：

| 项目 | 说明 | 参考 |
| --- | --- | --- |
| 数据库单基线 | 主库为 `V1__baseline.sql`，埋点库为 `T1__baseline.sql`；早期开发库请重建后迁移 | [后端升级指南](/boot/upgrade#baseline) |
| Spring Boot 4 与 Jackson 3 | 业务序列化统一采用 Jackson 3（`tools.jackson.*`），禁止混入 Jackson 2 自动装配 | [Spring Boot 4 与 Jackson 3](/guide/upgrade/spring-boot-4) |
| 行为验证码 | 登录、注册与发码统一走行为验证码 `captchaToken`，不再提供旧图形验证码接口 | [行为验证码](/boot/captcha) |
| 会话与传输安全 | 管理后台令牌默认存 `sessionStorage`；生产环境须显式注入初始口令与加密密钥 | [安全清单](/boot/security-checklist) |
| 埋点隐私默认值 | 回放默认显示原文、响应体默认不脱敏，含个人信息页面请显式开启遮罩 | [隐私与合规](/track/privacy#开启遮罩与过滤) |

## 各仓库的完整记录 {#repos}

| 仓库 | 链接 |
| --- | --- |
| mugsun-boot | [Releases](https://github.com/mugsun/mugsun-boot/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-boot/blob/main/CHANGELOG.md) |
| mugsun-core | [Releases](https://github.com/mugsun/mugsun-core/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-core/blob/main/CHANGELOG.md) |
| mugsun-pc | [Releases](https://github.com/mugsun/mugsun-pc/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-pc/blob/main/CHANGELOG.md) |
| mugsun-track | [Releases](https://github.com/mugsun/mugsun-track/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-track/blob/main/CHANGELOG.md) |
| mugsun-uniappx-ui | [Releases](https://github.com/mugsun/mugsun-uniappx-ui/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-uniappx-ui/blob/main/CHANGELOG.md) |
| mugsun-docs | [CHANGELOG](https://github.com/mugsun/mugsun-docs/blob/main/CHANGELOG.md) |
