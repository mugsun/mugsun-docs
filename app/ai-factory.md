# AI 工厂与脚手架

`mugsun-app` 提供 7 套技能、4 个代码生成器和静态检查脚本，均可配合本地 MCP 服务使用。

## 本地 MCP 服务

运行 `npm run mcp` 启动 `tools/mcp-server.mjs`。它注册了 21 个工具和 4 个提示词。

[全栈 MCP 服务](/guide/ai-workflow#autopilot)使用 `mugsun_` 前缀，下面的 App 工具名不带此前缀。可用 `polish_ui_ux` 提示词检查 Apple HIG。

| 工具名 | 作用 |
| --- | --- |
| `get_routes` | 查看路由、参数与权限，读取 `config/tabs.ts` 中的标签栏配置 |
| `get_components` | 扫描 `app-*` 组件及已安装的 `ms-*` 包 |
| `get_apis` | 扫描 `api/` 接口模块，返回导出函数清单与支持的后端适配器 |
| `get_tokens` | 读取 CSS 变量，递归解析导入的 SCSS 令牌，当前不筛选时共 469 个 |
| `get_ui_craft_spec` | 查看 Apple HIG 页面布局、交互状态、暗色适配与 H5 验收步骤 |
| `verify_vapor` | 对单文件或全仓执行蒸汽模式静态红线与 `web-types.json` 体检 |
| `check_page_contract` | 校验双登记路由、`usePageLifecycle`、`inheritAttrs:false`、蒸汽红线与双语门禁 |
| `inspect_component` | 查阅组件的属性、事件与插槽定义 |
| `verify_component_usage` | 校验 `.uvue` 中 `<ms-*>` 的属性名、枚举值与 `#slot` 合法性 |
| `scaffold_module` | 生成 CRUD 模块的 API、列表页、详情页和表单页，默认预览路由与双语词条变更 |
| `plan_cleanup` | 预览裁剪计划与受保护的核心文件 |
| `list_addons` | 列出可选扩展包及安装状态 |
| `get_architecture` | 查看页面结构、Hooks 与脚手架约定 |
| `plan_feature` | 根据需求规划页面、扩展包和执行步骤 |
| `get_recipe` | 查找常见业务场景的实现方案 |
| `recommend_addons` | 根据需求和已安装的包推荐扩展 |
| `check_code_snippet` | 在内存中检查 `.uvue` 或 `.ts` 片段 |
| `scaffold_tab` | 生成主包标签页，同步标签栏、路由与双语词条 |
| `scaffold_page` | 生成分包页面并登记路由与双语词条 |
| `apply_brand` | 预览或应用名称、主题和图标变更 |
| `check_release` | 检查发布配置、原生清单与各端图标 |

## 仓库内置 AI 规则与技能

| 路径 | 用途 |
| --- | --- |
| `AGENTS.md`（`CLAUDE.md` 软链） | 仓库规范、蒸汽模式红线与安全边界 |
| `llms.txt` | 面向 AI 工具的工程结构与关键入口索引 |
| `.cursor/rules/mugsun-app-vapor.mdc` | Cursor 蒸汽模式编码规则 |
| `.agents/skills/` | 7 套技能的维护目录 |
| `.hbuilderx/uni-agent/skills/` | 供 HBuilderX 使用的技能镜像 |
| `uni_modules/ms-ui/{web-types.json,LLM.md,SKILL.md,llms.txt}` | 组件元数据与文档索引 |

运行 `npm run sync:skills` 同步技能，再用 `npm run check:skills` 校验镜像。

两条命令只管理 `mugsun-app-*`，保留外部技能。遇到同名冲突或托管路径中的符号链接时先排查，勿覆盖。

| 技能 | 用途 |
| --- | --- |
| `mugsun-app-build` | 规划业务功能并编排开发步骤 |
| `mugsun-app-backend` | 对接后端适配器与 API |
| `mugsun-app-ms-ui` | 选用组件与扩展包 |
| `mugsun-app-recipes` | 查找业务场景示例 |
| `mugsun-app-ui-craft` | 检查界面布局与交互细节 |
| `mugsun-app-vapor-redlines` | 检查蒸汽模式编码约束 |
| `mugsun-app-ship` | 初始化工程并准备上架 |

## 4 个零依赖代码生成器

严禁手写 `pages.json` 与 `config/routes.ts`，统一通过脚手架生成并自动同步双语字典。

```bash
# 1. 新增合规分包单页（自动双登记 routes.ts、pages.json 与 i18n/index.ts）
npm run gen:page -- --subpkg demo --name report --title "业务报表" --auth --dry-run

# 2. 一键生成完整 CRUD 模块（api + list/detail/form 三页 + 路由与双语登记）
npm run gen:module -- --subpkg order --entity order --title "订单" --title-en "Order" --auth --dry-run

# 3. 从 OpenAPI 3.0 或 Swagger 2.0 生成纯 TS 强类型接口（只输出 export type，禁用 interface）
npm run gen:api -- --input scripts/fixtures/sample-openapi.json --out api/generated.ts

# 4. 预览主包标签页及标签栏、路由和双语词条的变更
npm run gen:tab -- --name workspace --title "工作台" --title-en "Workspace" --icon apps --dry-run
```

另用 `npm run gen:icons` 生成应用图标。

`gen:page` 支持 `--subpkg`、`--name`、`--title`、`--title-en`、`--auth` 与 `--dry-run`。

`gen:module` 支持 `--subpkg`、`--entity`、`--title`、`--title-en`、`--auth` 与预览。

使用 `mock` 适配器时，生成的列表、详情和表单共享内存数据。可直接验证分页、筛选、保存和取消。

`gen:api` 支持 `--input`（本地 JSON 或 URL）与 `--out`（省略时输出到标准输出）。

## 静态门禁与环境体检

每次提交前运行环境体检与全量门禁：

```bash
npm run doctor
npm run check:all
```

`npm run check:all` 先执行 9 项静态检查，再运行 `node --test tests/*.test.mjs`（30 个测试文件）。

| 命令 | 检查内容 |
| --- | --- |
| `npm run check:vapor` | 检查 TS、CSS 和 `<ms-*>` 标签，区分未知组件与未安装扩展，核对属性与插槽 |
| `npm run check:i18n` | 中英双语键对齐与模板零硬编码中文 |
| `npm run check:routes` | `config/routes.ts` 与 `pages.json` 路由强一致 |
| `npm run check:secrets` | 密钥、证书与敏感配置文件泄漏扫描 |
| `npm run check:ui` | 离线校验 `uni_modules/.ms-ui-sync.json` SHA-256 完整性 |
| `npm run check:doctor` | 运行 `ms-ui-doctor` 并对关键健康门禁零容忍拦截 |
| `npm run check:boot` | 将适配器路径与本地 `mugsun-boot` Controller 源码比对 |
| `npm run check:release:template` | 校验发布结构项完整，占位符输出 `[TEMPLATE-TODO]` |
| `npm run check:skills` | 校验技能镜像与引用 |
| `npm test` | 运行 `tests/*.test.mjs` Node 原生单元测试 |

发版前另行运行 `npm run check:release` 与 `npm run check:mp-budget`。

## 审查移动端像素与原生体验 {#native}

静态检查通过后，[启动 App H5](/guide/ai-workflow#boot)，用测试账号打开改动的页面。保持 H5 服务运行。

[自主交付](/guide/ai-workflow#autopilot)时，`mugsun-autopilot` 调用 `mugsun_ux_audit_playbook` 获取审查计划。

将 `target` 设为 `"app"`，在 `routes` 中传入实际页面路径。进入 `mugsun-app` 根目录运行像素审查。

```bash
npm run verify:native
```

1. 在 390×844 和 354×760 下切换中英文和亮暗主题。逐张检查截图，核对标题截断、间距不齐和底栏遮挡。
2. 提交采购单并打开详情，再试空列表、出错和重试。用真机检查触控范围、安全区、滚动、键盘避让和返回手势。
3. 记录问题对应的路由和尺寸，修复后重新构建，按原步骤复验。只测过 H5 时，把真机检查列为未验证。

## 下一步

<div class="ms-cards">

- [快速开始与项目初始化](/app/getting-started) 克隆工程并运行 `doctor` 与 `check:all`。
- [核心能力与后端对接](/app/core-and-backend) 查看脚手架生成代码所依赖的核心 Hooks。
- [生产能力与上架过审](/app/production-compliance) 在交付前完成四商店合规与体积检查。

</div>
