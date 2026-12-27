# AI 工厂与脚手架

`mugsun-app` 为开发者和 AI 编程助手提供规划引擎、本地 MCP 服务、7 套可执行技能与全套零依赖代码脚手架。

## 一句话规划需求蓝图

动笔写代码前，先运行 `npm run plan` 获取推荐配方、目录分包、需安装的扩展包、原生权限与 12 维边界清单。

```bash
npm run plan -- "做一个设备巡检工单模块，支持拍照上传、离线提交、扫码核销和图表统计"
```

如果需求面向全新 App 冷启动，规划引擎会自动把 `npm run brand` 排在脚手架命令第一步，并按意图匹配所需 Hooks。

## 本地 MCP 架构师服务

仓库根目录已预置 `.mcp.json`，支持在支持 MCP 的编辑器或 AI 工具中直接拉起 `npm run mcp`。

| 工具分组 | 代表工具 | 作用 |
| --- | --- | --- |
| 架构与规划 | `plan_feature`、`get_recipe`、`recommend_addons`、`get_architecture` | 规划分包、配方、20 个 Hooks、业务积木与按需扩展包 |
| 组件精准核查 | `get_components`、`inspect_component`、`list_addons`、`get_tokens` | 基于 `web-types.json` 查精确 Props、事件、插槽，杜绝猜属性 |
| 代码实时验毒 | `check_code_snippet`、`verify_vapor`、`verify_component_usage`、`check_page_contract` | 写完即检蒸汽模式红线、CSS 守卫与页面契约 |
| 脚手架与发布 | `scaffold_module`、`scaffold_tab`、`scaffold_page`、`apply_brand`、`plan_cleanup`、`check_release` | 安全预览与生成模块、标签页、单页与品牌配置 |

## 七套可执行技能

技能源目录位于 `mugsun-app/.agents/skills/`，覆盖构建、配方、组件、视觉工艺、蒸汽红线、后端联调与提审。

| 技能目录 | 负责领域 |
| --- | --- |
| `mugsun-app-build` | 端到端需求规划、换牌、目录选型与交付闭环 |
| `mugsun-app-recipes` | 电商、看板、巡检、社区、审批、消息、AI 对话、表单 8 类业务配方 |
| `mugsun-app-ms-ui` | `ms-ui` / `ms-kits` / 4 个 `app-*` 积木的组件选型与精准用法 |
| `mugsun-app-ui-craft` | 排版、间距、宽屏自适应、暗黑模式与多端视觉细节 |
| `mugsun-app-vapor-redlines` | 蒸汽模式标准 TS 规范与五端真机 CSS 避坑红线 |
| `mugsun-app-backend` | REST / `mugsun-boot` 对接、OpenAPI 生成、离线队列与实时通道 |
| `mugsun-app-ship` | 一键换牌、图标生成、合规自检与多端上架提审流程 |

修改技能后运行同步与反幻觉校验，确保与 `.hbuilderx/uni-agent/skills/` 完全镜像且引用的文件路径全部存在：

```bash
npm run sync:skills
npm run check:skills
```

## 四大代码脚手架

严禁手写 `pages.json` 与 `config/routes.ts` 路由注册，统一通过脚手架生成并自动同步双语字典。

```bash
# 1. 新增主包底部标签页（支持 --position before-mine）
npm run gen:tab -- --name orders --title "订单" --title-en "Orders" --icon receipt

# 2. 新增合规分包单页
npm run gen:page -- --subpkg demo --name report --title "业务报表" --auth

# 3. 一键生成完整 CRUD 模块（API + 列表 + 详情 + 表单）
npm run gen:module -- --subpkg order --entity order --title "订单" --title-en "Order" --auth

# 4. 从 OpenAPI 3.0 或 Swagger 2.0 生成强类型 API 与伴生 Mock
npm run gen:api -- --input openapi.json --out api/order.ts --with-mock
```

所有脚手架命令均支持 `--dry-run` 预演。

生成页面默认复用 `app-hero-card`、`app-metric-strip` 与 `app-filter-bar`。

表单与筛选自动接入 `app-section-card`、`useDict` 与 `validator`。

## 全量门禁与体检

每次提交代码前运行全量检查，一次性完成 8 项静态门禁与全部原生单元测试：

```bash
npm run check:all
npm run doctor
```

| 门禁命令 | 检查内容 |
| --- | --- |
| `check:vapor` | 蒸汽模式 TS 红线、7 条五端真机 CSS 守卫与 `web-types.json` 属性校验 |
| `check:i18n` | 中英双语键 100% 对齐与模板零硬编码中文 |
| `check:routes` | `config/tabs.ts`、`config/routes.ts`、`pages.json` 三处路由强一致 |
| `check:secrets` | 密钥、证书与敏感配置文件泄漏扫描 |
| `check:ui` | `uni_modules/ms-*` 同步锁 SHA-256 完整性校验 |
| `check:boot` | 核对 `mugsun-boot` 适配器路径防止后端接口漂移 |
| `check:skills` | 7 套技能镜像一致与文档路径零幻觉引用校验 |
| `check:release` | 图标规范、占位符、合规页面与发布前阻塞项检查 |

## 下一步

<div class="ms-cards">

- [快速开始与换牌](/app/getting-started) 马上克隆并跑通你的第一个跨端模块。
- [核心能力与后端对接](/app/core-and-backend) 查看脚手架生成代码所调用的核心 Hooks。
- [生产能力与上架过审](/app/production-compliance) 在交付前完成五端合规与提审自查。

</div>
