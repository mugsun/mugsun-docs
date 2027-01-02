---
title: AI 优先的全栈开发指南
description: 用一句话描述采购单审批，让 AI 启动本地系统、开发功能、走通审批，再逐像素检查 PC 与 App 并修复问题。
---

# AI 优先的全栈开发指南

## 不用背命令，直接告诉 AI 你想做什么 {#prompt}

> 帮我规划采购单审批。员工提交，主管通过或退回，手机和后台都能查看进度。只给方案，不改代码，不执行命令。

### 三步上手

1. **安装技能**。准备 Node.js 22.15+，在项目目录运行 `npx skills add mugsun/mugsun-skills`，重载助手。
2. **只看方案**。把上面的话发给 AI，先核对角色、页面、权限和验收步骤。
3. **确认后实施**。确认范围后再回复「按确认的方案实施，完成后列出改动、实测结果和未验证项」。

## 交付流程与手工参考

::: details AI 自主交付的六个阶段

确认方案后，可以这样交代完整任务：

> 帮我把本地系统跑起来，加个采购单审批功能，让手机 App 和 PC 后台都好看好用，做完像真实用户一样从头点一遍，逐像素检查界面，修好再交给我。

## AI 自主交付的六个阶段 {#autopilot}

装好[技能和工具](#install)后，把上面一句话发给助手即可。`mugsun-autopilot` 负责选择工具、脚本和参数。

1. **理解意图**。明确谁提交、谁审批、从哪里进入，以及待审批、通过和退回时各自能做什么。
2. **静默启动**。检查工作区，按[启动计划](#boot)启动缺少的服务，确认能登录并打开目标页面。
3. **全栈开发**。核对接口与权限，[预览改动](#scaffold)，实现审批流程、管理后台和 App，再跑[本地检查](#checks)。
4. **模拟真实用户**。用申请人和审批人账号[走通审批](#walkthrough)，刷新两端核对状态和操作记录。
5. **逐像素审查原生体验**。按 `mugsun_ux_audit_playbook` [检查两端](#verify)，逐张看截图，再上真机操作。
6. **自修复循环**。修复问题，重新构建，重走出错步骤并复查，直到已检查的流程没有遗留缺陷。

PC 运行 `pnpm run verify:visual --interactive`，App 运行 `npm run verify:native`。

启动和审查手册只提供计划。助手要实际执行并汇报结果，缺少账号、设备或项目时，列出受阻步骤和未验证项。

以下是助手执行时的技术细节，方便你核对结果或手动复现。

:::

:::: details 用一分钟安装技能

## 用一分钟安装技能 {#install}

准备 Node.js 22.15+，在空目录选一种方式。用第二项启用工具和编辑后检查。

::: code-group

```bash [只装技能]
npx skills add mugsun/mugsun-skills
```

```bash [技能 + MCP + Hooks]
git clone https://github.com/mugsun/mugsun-skills.git
./mugsun-skills/scripts/install.sh --project "$PWD" --with-mcp --with-hooks --dry-run
./mugsun-skills/scripts/install.sh --project "$PWD" --with-mcp --with-hooks
```

:::

[技能仓库](https://github.com/mugsun/mugsun-skills)提供 20 套技能和 10 个 MCP 工具。第二项先预览，再合并项目的 `.mcp.json` 和 `.claude/hooks.json`。

保留克隆目录，重载客户端。若未发现工具，把下列命令注册为 [stdio 服务](https://github.com/mugsun/mugsun-skills/blob/main/mcp/mugsun-mcp-server.mjs)，工作目录设为当前目录。

```bash
node mugsun-skills/mcp/mugsun-mcp-server.mjs
```

先读 `mugsun-skills/AGENTS.md` 和 `mugsun-skills/llms.txt`，用 `tools/list` 核对工具。

用相同的 `workspaceRoot` 调用 `mugsun_inspect_workspace` 和 `mugsun_boot_playbook`。

若 `ready` 为 `false`，先处理 `blockers`，再执行启动计划。只装技能时，可按下文手动启动和预览。

::::

::: details 启动本地全栈

## 启动本地全栈 {#boot}

准备 JDK 25 LTS、Docker Compose v2、Node.js 22.15+ 和 pnpm 11。每个终端都从同一工作目录开始。

<div class="ms-steps">

### 启动数据库和 Boot

在终端 A 克隆源码。已有仓库可跳过对应的克隆命令。

```bash
git clone https://github.com/mugsun/mugsun-boot.git
git clone https://github.com/mugsun/mugsun-pc.git
cd mugsun-boot
```

首次启动前，在本机 Bash 逐项输入独立口令并妥善保存。已有数据卷要沿用原口令，助手可直接复用已注入变量的终端。

```bash
set +x
for key in MUGSUN_POSTGRES_SUPER_PASSWORD MUGSUN_DB_PASSWORD \
           MUGSUN_REDIS_PASSWORD MUGSUN_INIT_PASSWORD; do
  if [ -z "${!key:-}" ]; then
    read -rsp "$key: " "$key" </dev/tty
    printf '\n'
  fi
  export "$key"
done
```

在同一终端启动 PostgreSQL 和 Redis，再打包运行 Boot。保留进程，若命令失败先修复当前步骤。

```bash
docker compose up -d --wait postgres redis &&
./mvnw -pl mugsun-boot-server -am package -DskipTests &&
java -jar mugsun-boot-server/target/mugsun-boot.jar --spring.profiles.active=dev
```

### 验证接口并启动管理后台

在终端 B 运行探针。检查数据库和 Redis 的 `listening`，再确认 `services.boot.healthy` 为真。

```bash
cd mugsun-boot
if [ -f scripts/ai-stack-status.sh ]; then
  bash scripts/ai-stack-status.sh --json
else
  curl -fsS http://localhost:8080/ping
fi
```

Boot 探测 `/actuator/health`，其余服务只检查端口。旧版只有 `/ping` 时，业务码 200 仅表示接口可用。

退出码 0 表示已生成报告。PC 未启动时 `ready` 仍为 `false`，按 `requiredEnv` 和 `nextCommands` 补齐缺项。

在终端 B 继续运行以下命令。开发服务器把 `/api` 请求转给本机 8080 端口。

```bash
cd ../mugsun-pc
pnpm install --frozen-lockfile && pnpm dev
```

PC 启动后在 Boot 目录重跑探针，确认 `ready` 为 `true`。App H5 需单独验证。

打开 <http://localhost:3006>，用本地管理员账号登录。首次登录按提示修改初始口令。

![登录管理后台后显示的工作台](/screenshots/pc-workbench.png)

### 启动 HBuilderX Web 预览

按 `mugsun_boot_playbook` 的计划启动 App H5。命令行不可用时，在 HBuilderX 中运行到 Web，使用预览窗口的实际地址。

在终端 C 将已有的 `mugsun-app` 工程放在同级目录。用 HBuilderX 5.38+ 导入工程，把 [HBuilderX CLI](https://hx.dcloud.net.cn/cli/launch-web) 加入 PATH。

```bash
cd mugsun-app
npm run doctor && cli launch web --project "$PWD" --browser Chrome
```

打开终端 C 输出的地址。默认 `mock` 只验证页面，联调时按[适配器说明](/app/getting-started)切到 `mugsun-boot`。

将 `bootBaseUrl` 指向 `http://localhost:8080`，重启 H5 并检查网络请求。缺少 App 工程时只能验收 PC，移动端仍待验证。

</div>

:::

::: details 预览采购单模块

## 预览采购单模块 {#scaffold}

全栈 MCP 工具名都以 `mugsun_` 开头。以下示例只预览列表和表单，审批规则、状态流转与权限还要单独实现。

```text
将 W 替换为工作目录的绝对路径，B、P、A 分别指向其中的 Boot、PC 和 App 仓库。
1. mugsun_inspect_workspace {"workspaceRoot":"W"}
2. mugsun_inspect_boot_contracts {"bootDir":"B"}
3. mugsun_inspect_pc_catalog {"pcDir":"P"}
4. 有 App 时调用 mugsun_inspect_ui_component {"uiDir":"A","query":"ms-page"}
5. mugsun_list_recipes {} → mugsun_get_recipe {"id":"crud-standard"}
6. 调用 mugsun_scaffold_feature，参数如下。
{
  "name":"purchase-order","title":"采购单","enTitle":"Purchase orders",
  "recipe":"crud-standard","domain":"biz","targets":["boot","pc"],
  "bootDir":"B","pcDir":"P","dryRun":true
}
核对迁移号、权限前缀、路径冲突和双语词条，列出预览差异。
```

确认预览后，把 `dryRun` 改为 `false` 并加上 `"apply":true`，再次调用生成工具。

逐个文件调用 `mugsun_check_file`，用 `filePath` 传入文件路径。

只做管理后台时，在 PC 仓库改用以下命令，核对预览后去掉 `--dry-run`。同一页面只生成一次。

```bash
pnpm run gen:module -- --name purchase-order --domain biz \
  --title 采购单 --en "Purchase orders" --layout crud --dry-run
```

:::

::: details 运行本地检查

## 运行本地检查 {#checks}

正则能找出文本，难以区分注释里的 SQL 和真正的建表语句。以下检查分别读取编译结果或抽象语法树（AST）。

| 检查 | 能发现什么 |
| --- | --- |
| ArchUnit | 从 Java 字节码找出控制器直接依赖 Mapper 的调用 |
| JSqlParser | 从 SQL 语法树核对列宽、空值约束和唯一索引 |
| ESLint | 从 Vue 模板和脚本检查弹窗关闭策略与操作权限 |
| Stylelint | 从样式规则检查硬编码颜色和缺少作用域的 `:deep()` |

支持 Hooks 的客户端在编辑后只检查当前文件，默认给出提示。需要失败退出码时，对文件运行严格检查。

```bash
view=src/views/biz/purchase-order
node mugsun-skills/scripts/post-edit-guard.mjs --strict --file "mugsun-pc/$view/index.vue"
(cd mugsun-boot && ./mvnw -pl mugsun-boot-core -am test \
  -Dtest=ArchUnitArchitectureGuardTest,SqlAstMigrationGuardTest \
  -Dsurefire.failIfNoSpecifiedTests=false)
(cd mugsun-pc && pnpm run prepare:dts &&
  pnpm exec eslint --fix "$view" src/api/purchase-order.ts &&
  pnpm exec stylelint --fix "$view/**/*.vue" &&
  pnpm run typecheck)
```

修复剩余报错，核对测试报告中两组用例都已执行。生成器只提供菜单草稿，先核对父菜单和编号。

按[页面开发说明](/pc/development)接入菜单和权限，重新打包并启动 Boot。分别给申请人和审批人准备测试账号。

服务端要校验角色和单据当前状态。测试申请人无法自行审批，重复点击通过也只产生一次审批记录。

:::

::: details 生成移动端页面

## 生成移动端页面 {#app}

在 App 根目录用 `node tools/mcp-server.mjs` 注册[独立的 21 工具服务](/app/ai-factory)。助手按下面的顺序调用 App 工具。

```text
使用 App 服务，依次执行以下步骤。
plan_feature {"description":"采购单列表、详情与编辑","type":"module","name":"purchase-order"}
get_recipe {"id":"crud"}
get_ui_craft_spec {}
get_tokens {}
inspect_component {"name":"ms-page"}
scaffold_module {"subpkg":"orders","entity":"purchase-order","title":"采购单",
  "titleEn":"Purchase orders","auth":true,"dryRun":true}
核对路由和双语词条。确认后用 dryRun=false 重跑。
对照 GET /biz/purchase-order/page 和 POST /biz/purchase-order/submit 适配分页与字段。
确认移动端会话有权访问。若需独立的 App 接口，先补齐服务端鉴权和测试。
使用 mugsun-app-ui-craft 和提示词 polish_ui_ux，target 传生成的列表页路径。
按 Apple HIG 检查触控范围、大字和暗色对比度。只使用 get_tokens 返回的主题变量。
每页调用 check_page_contract，path 传实际相对路径。最后运行 npm run check:all。
```

`get_tokens` 递归读取导入文件。当前 App 无筛选时返回 469 个 SCSS 令牌，可核对 `scssTokenTotal`。

也可在 App 根目录用 `gen:module` 预览同一套 Apple HIG 页面。它与 `scaffold_module` 二选一。

```bash
npm run gen:module -- --subpkg orders --entity purchase-order \
  --title 采购单 --title-en "Purchase orders" --auth --dry-run
```

确认后去掉 `--dry-run`。使用 `mock` 适配器时，列表、详情和表单共享内存数据，可离线验证筛选和保存。

运行 `npm run check:vapor` 校验 `<ms-*>` 标签。未知组件先核对拼写，缺少扩展时用 `list_addons` 查安装状态。

:::

::: details 按真实角色走通审批

## 按真实角色走通审批 {#walkthrough}

两端连接同一个测试后端，使用同一租户下的两个账号。用测试单据验证以下路径。

1. 申请人在 App 新建 `PO-01` 并提交，审批人在 PC 按单号查到一条待审批记录。
2. 审批人退回并填写原因。申请人重新打开详情，核对原因，修改标题后再次提交。
3. 审批人在 PC 核对新标题并通过。刷新两端，确认状态一致，历史记录完整，审批按钮不再可用。
4. 再检查空列表、加载失败和重试。切回申请人账号，确认看不到审批操作。

:::

::: details 逐像素检查 PC 和 App

## 逐像素检查 PC 和 App {#verify}

分两次调用 `mugsun_ux_audit_playbook`，将 `target` 设为 `pc` 或 `app`，向 `routes` 传入实际路径。

### 检查管理后台

保留 PC 开发服务器，另开终端进入 PC 仓库。用实际菜单路径替换示例，去掉 `#` 和查询参数。

```bash
pnpm exec playwright install chromium
pnpm run verify:visual --route /biz/purchase-order --dry-run
pnpm run verify:visual --interactive --route /biz/purchase-order --login \
  --out test-results/visual/biz-purchase-order
```

受保护路由加 `--login`，用测试账号登录。每条路由单独指定 `--out` 目录，避免覆盖其他路由的截图和报告。

先预览 8 种组合，再在交互审查中打开审批弹窗。检查焦点、按钮和错误提示，详见[交互式审查](/pc/development#visual)。

每种语言（`zh`、`en`）和主题（`light`、`dark`）都检查 1440×900 与 390×844 两种视口。

逐张查看该路由输出目录中的 PNG，对照 `report.json` 排查错页、空白和横向溢出。

旧版缺少此脚本时，可运行[界面自检](/pc/ui-check)命令 `pnpm test:ui-check`，另行记录未完成的交互检查。

### 检查移动端

保持 H5 服务运行，在 App 仓库执行[移动端像素审查](/app/ai-factory#native)。

```bash
npm run verify:native
```

在 390×844 和 354×760 下核对中英文及亮暗主题。逐张检查截图里的文字截断、按钮间距和底部遮挡。

用真机输入退回原因，确认键盘没有挡住提交按钮，返回手势和滚动正常。仅测 H5 时，把真机体验列为未验证。

### 修复并复验

记录复现问题的角色、路由、屏幕尺寸和操作。修复并重新构建，再用同一条件重跑审查和审批流程。

交付时附上脱敏截图、实际测试结果和未验证项。若有缺陷仍能复现，继续修复并复验。

:::

## 下一步

<div class="ms-cards">

- [第一个 CRUD](/boot/tutorial/first-crud) 对照后端接口和权限码。
- [App 工具清单](/app/ai-factory) 查看页面生成与检查工具。

</div>
