# 更新日志

本文件记录 [mugsun-docs](https://github.com/mugsun/mugsun-docs) 仓库与文档站的重要变更。
站点入口：[docs.mugsun.com](https://docs.mugsun.com/)。
面向使用者的变更摘要见站内 [更新日志](https://docs.mugsun.com/guide/changelog)，
源文件是 `guide/changelog.md`。

## [Unreleased]

- 重建 `public/demo/` 为 `ms-ui v1.1.6` 实时 H5 演示，同步 App/Skills `v1.1.6` 基线与双语文档。
- 同步中英文 Boot 2.0 升级主线与迁移编号，隔离危险删卷步骤，补充 Cloud 选型和 Core 组合。
- Start 新增五步向导、专家模式与亮暗截图，更新 PC 地图、工作台和 App 的 ms-ui 1.1.6 同步说明。
- Track 区分核心门禁与完整包体积，补齐离线队列、回放限制、IDB v3 迁移与埋点库要求。
- 登记 Start 四张截图及同步规则，新增 PNG 完整性与基准图数据检查。

- 双语首页和指南新增一句话需求示例，说明 `mugsun-autopilot` 的六阶段自主交付流程。
- 两份主 `llms.txt` 优先列出自主交付步骤，更新全栈清单为 20 套技能和 10 个 MCP 工具。
- 补充 `mugsun_ux_audit_playbook` 审查计划、真实角色走查与修复复验步骤。
- PC 使用 `pnpm run verify:visual --interactive`，App 使用 `npm run verify:native`。
- 补齐同步规则覆盖的双语页面，验证 20 套技能的计数和旧清单漂移。
- 补充 HBuilderX Web 预览与 PC 受保护路由的登录步骤，按路由分开保存审查结果。
- 同步 Skills、App 和 PC 的上游提交，更新 App 快照与双语指南中的 30 个测试文件。

## [2.0.0] - 2027-01-01

- 发布全栈 `v2.0.0` 文档基线：同步 `core`/`boot`/`pc`/`app`/`start`/`skills` `2.0.0`。

- 补充 MCP 启动手册、Boot 就绪探针、PC 单路由视觉检查和 App 第 21 个工具。
- 新增中英文 AI 全栈开发指南，在导航与两份主 `llms.txt` 中提供启动和生成步骤。
- 补齐 Harness v3.0 的 MCP、Hooks、Boot 架构与迁移检查及 PC 页面生成和样式检查。
- 同步 ms-ui 1.1.5 的诊断面板，独立校验 App 内置的 1.1.4，更新 App 技能和测试清单。
- 核对九仓基线，修正首页和 README 的 Core 版本，新增 Boot 与 Core 的 JDK 25 校验。
- 同步全栈 JDK 25 LTS 与 `mugsun-core 2.0.0`，更新双语文档、架构图与同步基线。
- 同步 `mugsun-skills` 2.0.0，在双语文档中列出两个技能插件和安装方式。
- 修正 `mugsun-ui` 技能链接，更新技能仓库基线与受影响的双语页面清单。
- 技能计数优先检查 `skills/`，仅在目录缺失时检查旧路径，补齐两种布局的回归测试。
- 修正上游同步规则中 `*` 跨目录匹配的问题，避免把嵌套文件误判为技能入口。
- 补齐 Boot 与 Cloud 双语架构护栏，记录已上线的契约检查、事务、脱敏、回签、缓存和会话隔离。
- 同步 `ms-ui` 1.1.4、App 的 385 个跟踪文件及 27 个测试文件、PC 的 215 个文件与 3083 项单测。
- 刷新九仓基线。缺少上游仓库时仍逐页核对组件版本快照，未匹配版本时报错，历史日志除外。
- 按 Git HEAD 核对中英文 README 的技能数，补齐“套”量词匹配。
- 区分 Boot 正式版和 `main` 分支的主库、埋点库迁移，修正双语升级说明。
- 将本地搜索索引按语言输出为 JSON，单独打包压测数据，消除 Vite 8 构建时的分块大小警告。
- 修复子路径部署时 Markdown 镜像中的站内链接，保留代码示例和外部地址。
- 同步 Cloud 的 Java 25、可执行包与 Cell 部署，更新 Boot 六方言迁移和双语运行指南。
- 限制截图登录与存储恢复的来源，保存同步基线前校验文档和图片，隔离部署暂存目录。
- 补齐 VitePress 配置导入扩展名，说明目录页的 Markdown 地址。
- 刷新 `mugsun-uniappx-ui` 与 `mugsun-app` 上游同步基线（新增 Android 16 静态门禁）
- 同步 `mugsun-skills` 上游基线至 `af1b0f6`（技能复盘加固）
- 重建 `public/demo/` 为 `ms-ui v1.1.3` 实时 H5 演示产物
- 忽略 Python 字节码缓存并清理误追踪的 `scripts/__pycache__`
- 同步 `ms-ui`、`mugsun-app` 与 `mugsun-skills` 至 `v1.1.3` 并刷新九仓基线
- 加固文档发布链路与上游同步门禁，并同步全栈最新双语指南与九仓基线
  - `deploy-docs.yml` 改由 `Docs CI` `workflow_call` 复用同次已验产物，主分支串行发布
  - `docs-ci.yml` 接入 `test-upstream-sync.py` 与 `check-upstream-sync.py --strict`
  - 补全双语 Starter 17 项清单表、App 12 页/20 工具/7 技能/9 门禁/21 单测与 Cloud 路径
  - 严格校验 `git.errors` 防静默跳过，并清零全部 9 仓提交漂移与 `ms-ui v1.1.2` 基线
- 修复 `mirror-cn` 跨海大包推送 Gitee 超时问题（改用 HTTP/1.1、500MB 缓冲与 30m 超时）
- 同步 `ms-ui` 至 `v1.1.2` 并刷新展示预览图与同步基线

## [1.1.0] - 2026-12-30

### 新增

- 新增微服务专题中英文档分区（`/cloud/` 与 `/en/cloud/`），接入顶栏、侧边栏与 `llms.txt`
  - 完整记录 `mugsun-cloud` 6 核心 + 4 可选领域服务、零 `src/boot/` 拷贝与 25 模块分层
  - 覆盖 8 物理分库、Outbox 幂等消费、Redis Pub/Sub、按租户分链审计与 PG 5 表按月分区
  - 补齐 `MUGSUN_SYSTEM_ROLE`、Cell 单元化网关、分层 AppCDS、极简 K8s 与 MELT 实证

### 变更

- 同步全栈 `v1.1.0` 与 `ms-ui v1.1.1` 发布基线及 `public/demo/` H5 演示产物
  - 更新双语官网首页、介绍、架构、后端、后台、移动端、生成器、升级指南、日志与 README
  - 重建 `public/demo/` 为 `ms-ui v1.1.1` H5 产物并刷新 `sync-baseline.json` 跟踪基线
- 同步 `mugsun-core`、`mugsun-boot`、`mugsun-cloud` 与 `mugsun-pc` 千万级架构演进双语文档
  - 首页、架构、介绍、更新日志与双语 README 新增 `mugsun-cloud` 入口并修复 13 技能计数
  - `core/` 同步主干 `1.1.0`（Spring Boot `4.1.4`、读写分离 Starter 与 Outbox）
  - `boot/` 与 `guide/` 同步 `V18`/`V19`/`T5`、按租户分链、PG 分区、AppCDS、读写分离与信创调优
  - 同步 `mugsun-pc` 1080 项单测与云治理驾驶舱指标，并更新 `sync-baseline.json` 跟踪基线

- 同步 `mugsun-uniappx-ui` 至 `v1.1.0`，更新中英文组件文档、演示与预览图
  - 更新 `InlinePhoneDemo`、移动端首页与站内更新日志至 `v1.1.0`，补充新语义令牌
    与 `0.5px` 光学发丝线说明
  - 同步 `button`、`modal`、`divider`、`overlay`、`form`、`form-item`、`card`、
    `title`、`permission-banner`、`notice-bar` 等双语组件默认行为与新增属性

- 校对 `app/` 全套双语文档并补拍最后 4 张官网 AI 编排与代码生成截图
  - 对照 `mugsun-app` 源码重写 `getting-started`、`core-and-backend` 等 4 对文档
  - 修正 11 个 Hooks、1 个页面壳、10 个 MCP 工具、4 套技能与 3 个生成器说明
  - 移除未实现命令与虚构模块，同步 `/app/*` 接口契约及 `ms-ui 2.1.0` 同步锁
  - 重拍 `ai-app-orchestration*.png` 与 `gen-preview*.png`（`2880×1800`）

- 重拍全站 PC 截图并同步双语官网与技术文档，建立提交驱动防漂移机制
  - 官网首页扩充为 8 项展示，新增白标登录舞台亮暗截图并补齐 `mugsun-app` 入口
  - 重拍 25 张 `2880×1800`（16:10）截图，涵盖 2:1 工作台、埋点、GIS 与菜单管理
  - 删除 2 张未引用孤儿图，保留 6 张含富示例数据的现有截图避免被空态覆盖
  - 同步 `ms-ui v1.0.3`、GHCR `up -d`、`customize.py` 与 `deploy/demo/` 文档
  - 同步验证码 24/28/60 资源、2:1 工作台、919 项单测、12 套技能与阿里云部署说明
  - 新增 `sync-baseline.json`、`check-upstream-sync.py` 与声明式截图清单及脚本

- 同步 `mugsun-pc` 白标认证舞台、毛玻璃微矢量体系与八色品牌文档（中英文）
  - 更新品牌规范为 8 种预设色并补齐 `#2B5AE0` 默认蓝浅/深底 SVG 变体与自动首字徽标说明
  - 在 `pc/development.md` 新增 `authStage.ts` 白标配置表与毛玻璃组件说明
  - 同步 `pc/index.md` 单测基线至 919 项，补齐 `auth-ux.spec.ts` 与空态居中/兼容说明
- 新增按需环境变量驱动的 51.LA V6 与 Microsoft Clarity 埋点集成（默认零脚本）
  - 通过 `VITE_LA51_ID`/`VITE_LA51_CK`/`VITE_CLARITY_ID` 启用，含严格 ID 校验
  - 采集首页 CTA、顶栏「创建工程」点击与防抖脱敏后的站内搜索词，阻断环境静默降级
- 主站规范域名迁移至 `mugsun.com`，统一顶栏入口与跨子域主题语言同步
  - 将 `sitemap`、`og:image`、`robots.txt`、`llms.txt` 与演示源迁至 `mugsun.com`
  - 顶栏调整为 6 项直达 `start.mugsun.com`（同标签打开），同步升级双语首页主按钮
  - 新增 `.mugsun.com` Cookie 预渲染同步与 `scripts/deploy-aliyun.sh` 原子发布脚本
- 同步 `mugsun-start` 瑞士印刷规格单与全画幅检视器中英文文档及 2x 截图
  - 更新 `start/index.md` 与 `en/start/index.md`，同步规格单版式与「检视源码与步骤」说明
  - 同步主页、介绍、升级指南与双语 README 的界面口径，替换双语新版截图
- 同步 `mugsun-start` `v1.1.0` 双屏工作室与本地容器编排中英文文档及实拍截图
  - 更新 `start/index.md` 与 `en/start/index.md`，覆盖五项本地容器、`init-env.sh` 与秒拼接口
  - 补充单 IP 限流、安全响应头与 `--endpoint`/`--infra` 说明，更新双语主页与版本表
  - 替换 `public/readme/start-wizard.png` 与 `start-wizard-en.png` 为双屏工作室新版
- 新增 `mugsun-app` 跨端移动应用基座中英双语文档分区（`/app/` 与 `/en/app/`）
  - 覆盖概述、快速开始与换牌、核心与后端对接、生产上架合规与 AI 工厂共 10 页
  - 升级顶栏「移动端」为下拉菜单，同步 `llms.txt` 分组及介绍、架构、首页入口
  - 基于 `mugsun-uniappx-ui` 重编 `public/demo/`（同步新版暗金全出血 Logo）
- 更新 `start.mugsun.com` 企业蓝风格工作台中英文 2x 线上实拍截图
  - 替换 `public/readme/start-wizard.png` 与 `start-wizard-en.png` 为企业蓝新版
- 更新新版 `start.mugsun.com` 新手友好工作台中英文 2x 线上实拍截图
  - 替换 `public/readme/start-wizard.png` 与 `start-wizard-en.png` 为最新界面
- 同步 `start.mugsun.com` 正式公网 HTTPS 上线状态至全站中英文文档
  - 转正 `start/index.md` 与 `en/start/index.md` 在线入口、cURL 与 CLI 直连示例
  - 同步更新首页、升级指南、架构表与双语 README 的线上访问链接
- 同步更新 `mugsun-start`（`1.0.0`）中英文文档与 2x 桌面端向导截图
  - 重写 `start/index.md` 与 `en/start/index.md`，覆盖四形态、七库方言、CLI 与单容器部署
  - 同步清理首页、介绍、架构、升级指南与 README 中的旧 Spring Initializr 描述
- 深度精修 31 个新增组件中英文档（62 页）并嵌入动态演示与 `mugsun-ui` 技能入口
  - 全部 31 篇英文页属性、事件、插槽与方法说明改写为纯英文，清除占位符与中文残留
  - 补全事件参数、作用域插槽与 `defineExpose` 实例方法说明并修复示例引用
  - 移动端首页新增暗黑换肤与图表/AI 对话动态 GIF，联动 `mugsun-skills` 12 套技能
- 同步 `mugsun-uniappx-ui` 至 `v1.0.4`，补齐全部 151 组件与 9 套场景文档并重编 H5 演示
  - 新增 31 个组件（含 `ms-kits` 与 AI 套件）及 `perf-lab` 场景中英双语交互页
  - 更新 `chart` 零依赖 2D Canvas 文档、新增 `/uniappx/llms.txt` 并重建 `public/demo/`
- 全面重写 `1.0.0` 中英文文档站内容与视觉交互体验（保留首页地球）
  - 重构 6 槽顶栏与分组「更多」菜单，修正 `llms.txt` 按真实目录分类
  - 新增「安全与工程质量」与「信创与多数据库」两篇中英文工程实证页
  - 升级首页实测指标区、交互式压测图表、4 套自适应 SVG 架构图与实时 H5 演示
  - 上线报错即时检索组件、FAQ 现象速查表、最新 `ms-ui` H5 演示与 `1.0.0` 截图
  - 对齐全仓 `1.0.0` 源码事实：SM4-GCM、Argon2id、MCP、Spring AI 与 8 类存储
  - 修复移动端首屏按钮折行、国密卡片间距、宽表格截断与暗亮对比度细节
  - 精修全栈核心中英文页面的新手上手路径、选型对比与真实排查指引
- 补齐 `sitemap.xml` 与 `robots.txt` SEO 配置，同步 `mugsun-uniappx-ui` 至 `v1.0.3`
  - 清理未公开仓库引用与测试主机系统标识，保持文档仓全量零泄漏
- 新增「生产部署与上线指南」与认证、埋点 SVG 图谱，深磨全栈中英文实战手册
  - 修复 VitePress 2 交互检查清单状态持久化，统一 Sa-Token 鉴权请求头示例

## [1.0.0] - 2026-12-26

### 发布

- 对齐 Mugsun `1.0.0` 全栈正式版本，中英文文档与站点配置完整上线
  - 覆盖 `mugsun-boot`、`mugsun-pc`、`mugsun-core`、`@mugsun/track-web` 与 `ms-ui`
  - 公开 `mugsun-uniappx-ui`（ms-ui）GitHub 源码仓链接与 119 项组件及 8 套场景文档
  - 更新 Core、后端、埋点 SDK 与升级指南至 Spring Boot 4.1、Jackson 3 与 `1.0.0`
  - 统一数据库迁移说明至六方言单基线 `V1__baseline.sql` 与埋点 `T1__baseline.sql`
- 上线五库三档全 103 页性能压测基准中英文档、交互式查询矩阵与 6 张数据图表
- 上线标准 `llms.txt`、`/en/llms.txt`、`uniappx/llms-full.txt` 及纯 Markdown 镜像
- 升级站点构建依赖至 `vitepress@2.0.0-alpha.21`（`vite@8.4.6`、`vue@3.5.43`）
- 完善 Docs CI、repo-checks、安全扫描（gitleaks/osv-scanner/pnpm audit）与部署流
