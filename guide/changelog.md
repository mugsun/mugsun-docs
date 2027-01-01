---
pageClass: ms-first-col-nowrap
title: 更新日志
description: 一句话提出需求、AI 自主交付、PC 与 App 像素审查及各仓库的版本变更记录。
---

# 更新日志

本页汇总最新文档与各仓库的发布要点。详细变更见[各仓库完整记录](#repos)。

## 一句话让 AI 自主交付

- [用一句话描述需求](/guide/ai-workflow#prompt)，`mugsun-autopilot` 通过六个阶段完成交付，可用 20 套技能和 10 个 MCP 工具。
- `mugsun_ux_audit_playbook` 提供走查和像素审查计划。助手实际操作、逐张看图，修复后复验。
- [PC 管理后台](/pc/development#visual)用 `pnpm run verify:visual --interactive` 检查交互状态。
- [App](/app/ai-factory#native)用 `npm run verify:native` 做像素审查，再用真机验证触控、键盘和返回手势。

## ms-ui 1.1.5 与 AI 全栈开发（2027-01-01）

- [ms-ui](/uniappx/) 加强五端空值处理，新增可选的运行期诊断和调试面板。
- [AI 全栈开发指南](/guide/ai-workflow)演示本地启动手册和编辑后检查。
- Boot 用 ArchUnit 和 JSqlParser 检查代码与迁移，PC 新增页面生成器和样式检查。
- App 内置的组件包仍为 `ms-ui 1.1.4`，技能同步只管理 `mugsun-app-*`。

## 2.0.0（2027-01-01）

全栈正式发布 `2.0.0`：全部 Java 仓库统一升级至 JDK 25 LTS，AI 原生脚手架全面落地。

| 仓库 | 关键变更 |
| --- | --- |
| mugsun-core | 发布 `2.0.0` 至 Maven Central，全仓 19 构件升级至 JDK 25（classfile 69），见 [Core 概述](/core/) |
| mugsun-boot | 发布 `2.0.0` 与多架构 GHCR 镜像，升级 JDK 25 与 `mugsun-core 2.0.0`，新增 ArchUnit/JSqlParser AST 门禁与 V20/V21、T6/T7，见[后端概述](/boot/) |
| mugsun-pc | 发布 `2.0.0` 与 GHCR 镜像，新增 ESLint/Stylelint AST 插件、`gen:module` 四布局脚手架与 [单路由视觉自检](/pc/development#visual)，见[管理后台](/pc/) |
| mugsun-app | 发布 `2.0.0`，锁定 `ms-ui 1.1.4`（385 文件），新增 Android 16 蒸汽永久门禁与 MCP `get_ui_craft_spec`，见 [mugsun-app](/app/) |
| mugsun-start | 发布 `2.0.0`，服务与生成模板全量升级 JDK 25，目录对齐全栈 `2.0.0` 并适配 Boot 2.0 SQL AST 守卫，见[项目生成器](/start/) |
| mugsun-skills | 发布 `2.0.0`，技能拆分为双插件并内置统一全栈 MCP、实时钩子与本地启停手册，见[技能仓库](https://github.com/mugsun/mugsun-skills) |
| mugsun-docs | 发布 `2.0.0`，全站双语指南、架构图、AI 原生全栈开发手册与九仓基线同步更新 |

## mugsun-skills 2.0.0（2027-01-01）

技能分为两个可单独安装的 Claude Code 插件。

- `mugsun-stack` 提供技术栈技能。
- `mugsun-engineering` 提供工程技能。

运行 `npx skills add mugsun/mugsun-skills` 安装，也可使用 `scripts/install.sh` 或插件市场。

技能入口迁至 `skills/<name>/SKILL.md`，单体后端技能 `mugsun-design` 更名为 `mugsun-boot`。

## 1.1.0（2026-12-30）

全栈发布 `1.1.0`（`ms-ui` 同步至 `v1.1.3`），并升级 [demo.mugsun.com](https://demo.mugsun.com) 与 [start.mugsun.com](https://start.mugsun.com)：

| 仓库 | 关键变更 |
| --- | --- |
| mugsun-core | 发布 `1.1.0` 至 Maven Central（Spring Boot `4.1.4` / Jackson `3.1.9`），新增第 17 套 Starter `mugsun-starter-datasource`，修复 Outbox 与 OTLP 桥接，见 [Core 概述](/core/) |
| mugsun-boot | 发布 `1.1.0` 与 GHCR 镜像，新增六方言 `V18`/`V19` 与埋点 `T5`、按租户分链审计、PG 5 表月分区、分层 AppCDS、`@ReadOnly` 读写分离与 AST 领域边界守卫，见[后端概述](/boot/) |
| mugsun-cloud | 废除 `src/boot/` 与同步脚本，25 模块统一 `com.mugsun.cloud.*`；收敛为 6 核心 + 4 可选与 8 物理分库、Outbox、Redis Pub/Sub、Cell 单元化、`MUGSUN_SYSTEM_ROLE`、AppCDS 与极简 K8s，见[微服务概述](/cloud/) |
| mugsun-pc | 发布 `1.1.0` 与 GHCR 镜像，新增 Outbox 状态与死信一键重放、日志抽屉分页提速 `76×`、修复反馈列宽与安全规则，单测增至 1080 项，见[管理后台](/pc/) |
| ms-ui | 发布 [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui) `v1.1.3`（10 个 `uni_modules/ms-*` 同步至 `1.1.3`），修复 Android 16 四项 P0 崩溃、补齐 `revokeMsConsent()` 与暗黑/窄屏/手势避让，见 [ms-ui](/uniappx/) |
| mugsun-app | 发布 `1.1.0`，同步 `ms-ui 1.1.3` 锁定基线并通过全部门禁与后端契约校验，见 [mugsun-app](/app/) |
| mugsun-start | 线上 [start.mugsun.com](https://start.mugsun.com) 切换至 `1.1.0` 上游归档与 `mugsun-bom:1.1.0`，见[项目生成器](/start/) |
| mugsun-skills / 文档站 | 发布 `v1.1.0`，13 套 Agent Skills 零漂移同步新版规范，双语文档站与 H5 演示全量更新 |

## 1.0.0（2026-12-26）

mugsun 首个全栈正式版本 `1.0.0` 发布，所有公开仓库统一以 MIT 许可交付。

| 仓库 | 关键变更 |
| --- | --- |
| mugsun-core | 发布 `1.0.0` 至 Maven Central，基于 JDK 21、Spring Boot 4.1 与 Jackson 3，提供 BOM、核心工具与 16 套 Starter，见 [Core 概述](/core/) |
| mugsun-boot | 发布 `1.0.0`，集成权限、三模式多租户、工作流、代码生成、8 类对象存储、Spring AI、MCP Server、SM4-GCM 全量字段加密、Argon2id、TOTP MFA 与审计哈希链，见[后端概述](/boot/) |
| mugsun-boot | 提供六套方言单基线 `V1__baseline.sql` 与埋点 `T1__baseline.sql`，完成五大数据库千万级压测及 Oracle、SQL Server 方言适配，见[信创与多数据库](/guide/xinchuang) |
| mugsun-pc | 发布 `1.0.0`，基于 Vue 3、Vite 7 与 Element Plus，103 页零绕过真 UI E2E 全通过，非 root Nginx 与 CSP 加固，见[管理后台](/pc/) |
| `@mugsun/track-web` | 发布 `1.0.0` 至 npm，提供 4 个入口（核心 <=8 KB），会话回放默认开启 `maskAllInputs: true` 遮罩全部输入框，见[埋点概述](/track/) |
| ms-ui | 开源 [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui)（已更新至 `v1.1.0`），含 137 核心 + 6 合规 + 8 扩展（共 151 组件）与 9 套场景模板，见 [ms-ui](/uniappx/) |
| mugsun-app | 发布跨端移动应用基座（17 个应用页 + 4 Tab、11 个核心 Hooks、离线乐观队列、外观工作室与 10 工具 MCP 服务），见 [mugsun-app](/app/) |
| 文档站 | 上线全新 1.0.0 [生产部署与上线](/guide/production)、交互式[性能压测基准](/guide/benchmark)、[安全与工程质量](/guide/security)、[信创与多数据库](/guide/xinchuang)、[报错速查](/guide/errors)与按域分类的 `llms.txt` |

## 升级与接入注意点 {#breaking}

首次部署或从早期开发版迁至 `1.0.0` 时，请重点核对以下约定：

| 项目 | 说明 | 参考 |
| --- | --- | --- |
| 数据库单基线 | 主库为 `V1__baseline.sql`，埋点库为 `T1__baseline.sql`；早期开发库请重建后迁移 | [后端升级指南](/boot/upgrade#baseline) |
| Spring Boot 4 与 Jackson 3 | 业务 JSON 统一走 Jackson 3（`tools.jackson.*`），构建期禁止混入 Jackson 2 自动配置 | [Spring Boot 4 与 Jackson 3](/guide/upgrade/spring-boot-4) |
| SM4-GCM 与 Argon2id | 所有加密列写入 SM4-GCM 并配 HMAC-SM3 盲索引，口令主哈希切为并发受控 Argon2id（登录自动升级旧 BCrypt） | [密钥与加密](/boot/crypto-keys) |
| 行为验证码与安全守卫 | 登录、注册与发码须携带行为验证码 `captchaToken`；`prod` 缺口令或密钥拒绝启动 | [安全清单](/boot/security-checklist) |
| 埋点隐私默认值 | `1.0.0` 回放默认开启 `maskAllInputs: true` 遮罩全部输入框；页面文本与响应体按需开启遮罩 | [隐私与合规](/track/privacy#开启遮罩与过滤) |

## 各仓库完整记录 {#repos}

| 仓库 | 链接 |
| --- | --- |
| mugsun-boot | [Releases](https://github.com/mugsun/mugsun-boot/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-boot/blob/main/CHANGELOG.md) |
| mugsun-cloud | [CHANGELOG](https://github.com/mugsun/mugsun-cloud/blob/main/CHANGELOG.md) |
| mugsun-core | [Releases](https://github.com/mugsun/mugsun-core/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-core/blob/main/CHANGELOG.md) |
| mugsun-pc | [Releases](https://github.com/mugsun/mugsun-pc/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-pc/blob/main/CHANGELOG.md) |
| mugsun-track | [Releases](https://github.com/mugsun/mugsun-track/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-track/blob/main/CHANGELOG.md) |
| mugsun-uniappx-ui | [Releases](https://github.com/mugsun/mugsun-uniappx-ui/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-uniappx-ui/blob/main/CHANGELOG.md) |
| mugsun-skills | [Releases](https://github.com/mugsun/mugsun-skills/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-skills/blob/main/CHANGELOG.md) |
| mugsun-docs | [CHANGELOG](https://github.com/mugsun/mugsun-docs/blob/main/CHANGELOG.md) |
