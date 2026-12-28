# AI 工厂与脚手架

`mugsun-app` 提供零第三方依赖的本地 MCP 服务、规则与技能文件、3 个代码生成器及静态门禁。

## 本地 MCP 自省服务

启动命令为 `npm run mcp`（执行 `node tools/mcp-server.mjs`），当前共注册 **10** 个工具：

| 工具名 | 作用 |
| --- | --- |
| `get_routes` | 返回 `config/routes.ts` 与 `pages.json` 路由表、`RouteParamMap`、权限与 TabBar |
| `get_components` | 扫描 `app-*`、`uni_modules/ms-ui` 与 `uni_modules/ms-kits` 可用组件清单 |
| `get_apis` | 扫描 `api/` 接口模块，返回导出函数清单与支持的后端适配器 |
| `get_tokens` | 读取 `ms-ui` 扁平 CSS 变量（`--ms-*`）与编译期 SCSS 令牌（`$ms-*`） |
| `verify_vapor` | 对单文件或全仓执行蒸汽模式静态红线与 `web-types.json` 体检 |
| `check_page_contract` | 校验双登记路由、`usePageLifecycle`、`inheritAttrs:false`、蒸汽红线与双语门禁 |
| `inspect_component` | 直连 `ms-ui 2.1.0` `llms-index.json` 与 `web-types.json` 查精确 Props/Events/Slots |
| `verify_component_usage` | 校验 `.uvue` 中 `<ms-*>` 的属性名、枚举值与 `#slot` 合法性 |
| `scaffold_module` | 一键生成 CRUD 垂直切片（API + 列表/详情/表单 3 页 + 路由与双语登记），默认预览 |
| `search_uniappx_docs` | 检索 DCloud 官方 uni-app x 文档索引（支持本地缓存与离线降级） |

`search_uniappx_docs` 检索 DCloud 官方文档（共 654 篇）。

索引源为 `https://doc.dcloud.net.cn/uni-app-x/llms.txt`。

## 仓库内置 AI 规则与技能

| 路径 | 用途 |
| --- | --- |
| `AGENTS.md`（`CLAUDE.md` 软链） | 仓库规范、蒸汽模式红线与安全边界 |
| `llms.txt` | 面向 AI 工具的工程结构与关键入口索引 |
| `.cursor/rules/mugsun-app-vapor.mdc` | Cursor 蒸汽模式编码规则 |
| `.hbuilderx/uni-agent/skills/` | 4 套 DCloud `uni-agent` 技能 |
| `uni_modules/ms-ui/{web-types.json,LLM.md,SKILL.md,llms.txt}` | `ms-ui 2.1.0` 组件元数据与文档索引 |

内置技能位于 `.hbuilderx/uni-agent/skills/`：

包含 `app-architecture`、`backend-adapter`、`ms-ui-guide` 与 `vapor-redlines`。

## 3 个零依赖代码生成器

严禁手写 `pages.json` 与 `config/routes.ts`，统一通过脚手架生成并自动同步双语字典。

```bash
# 1. 新增合规分包单页（自动双登记 routes.ts、pages.json 与 i18n/index.ts）
npm run gen:page -- --subpkg demo --name report --title "业务报表" --auth --dry-run

# 2. 一键生成完整 CRUD 模块（api + list/detail/form 三页 + 路由与双语登记）
npm run gen:module -- --subpkg order --entity order --title "订单" --title-en "Order" --auth --dry-run

# 3. 从 OpenAPI 3.0 生成纯 TS 强类型接口（只输出 export type，禁用 interface）
npm run gen:api -- --input scripts/fixtures/sample-openapi.json --out api/generated.ts
```

`gen:page` 支持 `--subpkg`、`--name`、`--title`、`--title-en`、`--auth` 与 `--dry-run`。

`gen:module` 支持 `--subpkg`、`--entity`、`--title`、`--title-en`、`--auth` 与预览。

`gen:api` 支持 `--input`（本地 JSON 或 URL）与 `--out`（省略时输出到标准输出）。

## 静态门禁与环境体检

每次提交前运行环境体检与全量门禁：

```bash
npm run doctor
npm run check:all
```

`npm run check:all` 依次执行 7 项静态门禁与 `node --test tests/*.test.mjs`（8 个测试文件）：

| 命令 | 检查内容 |
| --- | --- |
| `npm run check:vapor` | 蒸汽模式 TS 红线、五端 CSS 守卫与 `web-types.json` 属性校验 |
| `npm run check:i18n` | 中英双语键对齐与模板零硬编码中文 |
| `npm run check:routes` | `config/routes.ts` 与 `pages.json` 路由强一致 |
| `npm run check:secrets` | 密钥、证书与敏感配置文件泄漏扫描 |
| `npm run check:ui` | 离线校验 `uni_modules/.ms-ui-sync.json` SHA-256 完整性 |
| `npm run check:boot` | 将适配器路径与本地 `mugsun-boot` Controller 源码比对 |
| `npm run check:release:template` | 校验发布结构项完整，占位符输出 `[TEMPLATE-TODO]` |
| `npm test` | 运行 `tests/*.test.mjs` Node 原生单元测试 |

发版前另行运行 `npm run check:release` 与 `npm run check:mp-budget`。

## 下一步

<div class="ms-cards">

- [快速开始与项目初始化](/app/getting-started) 克隆工程并运行 `doctor` 与 `check:all`。
- [核心能力与后端对接](/app/core-and-backend) 查看脚手架生成代码所依赖的核心 Hooks。
- [生产能力与上架过审](/app/production-compliance) 在交付前完成四商店合规与体积检查。

</div>
