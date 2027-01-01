---
title: AI 优先的全栈开发指南
description: 从安装技能到验收采购单，用 MCP 生成 Boot 接口和管理后台，再接入 App H5。
---

# AI 优先的全栈开发指南

跟着做一张采购单，让 AI 先列出要改的文件，再生成接口和页面。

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

[技能仓库](https://github.com/mugsun/mugsun-skills)提供 19 套技能。第二项先预览，再合并项目的 `.mcp.json` 和 `.claude/hooks.json`。

保留克隆目录，重载客户端。若未发现工具，把下列命令注册为 [stdio 服务](https://github.com/mugsun/mugsun-skills/blob/main/mcp/mugsun-mcp-server.mjs)，工作目录设为当前目录。

```bash
node mugsun-skills/mcp/mugsun-mcp-server.mjs
```

把这段发给助手。只装技能时可用下文的 PC 命令预览。

```text
若检出目录里有 mugsun-skills/AGENTS.md 和 mugsun-skills/llms.txt，先读开发规则和工具索引。
调用 MCP 的 tools/list。把 W 替换成工作目录的绝对路径，两次调用用同一个目录。
mugsun_inspect_workspace {"workspaceRoot":"W"}
mugsun_boot_playbook {"workspaceRoot":"W"}
第 9 个工具只生成启动计划。若 ready 为 false，先列出 blockers；缺少工具时按下文手动启动。
调用 mugsun_list_recipes，传 {}，确认返回 crud-standard。
我要做采购单列表，能按单号搜索、编辑标题并保存。先预览，不写文件。
缺少工具或仓库时指出缺项。不要打印凭据。
```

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

### 启动 App H5

在终端 C 将已有的 `mugsun-app` 工程放在同级目录。用 HBuilderX 5.38+ 导入工程，把 [HBuilderX CLI](https://hx.dcloud.net.cn/cli/launch-web) 加入 PATH。

```bash
cd mugsun-app
npm run doctor && cli launch web --project "$PWD" --browser Chrome
```

打开终端 C 输出的地址。默认 `mock` 只验证页面，联调时按[适配器说明](/app/getting-started)切到 `mugsun-boot`。

将 `bootBaseUrl` 指向 `http://localhost:8080`，重启 H5 并检查网络请求。缺少 App 工程时跳过移动端步骤，单独验收 PC。

</div>

## 让 AI 先预览采购单 {#scaffold}

把下面的流程交给助手。工具参数使用绝对路径，含启动手册的统一服务有 9 个带 `mugsun_` 前缀的工具。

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
核对迁移号、权限前缀、路径冲突和双语词条，列出差异后停止。
```

确认预览后，把 `dryRun` 改为 `false` 并加上 `"apply":true`，再次调用生成工具。

逐个文件调用 `mugsun_check_file`，用 `filePath` 传入文件路径。

只做管理后台时，在 PC 仓库改用以下命令，核对预览后去掉 `--dry-run`。同一页面只生成一次。

```bash
pnpm run gen:module -- --name purchase-order --domain biz \
  --title 采购单 --en "Purchase orders" --layout crud --dry-run
```

## 运行 Harness v3.0 检查 {#checks}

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

按[页面开发说明](/pc/development)接入菜单和权限，重新打包并启动 Boot。用有列表和保存权限的测试账号联调。

## 生成移动端页面 {#app}

在 App 根目录用 `node tools/mcp-server.mjs` 注册[独立的 21 工具服务](/app/ai-factory)。把这段发给助手。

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

## 验收界面和数据 {#verify}

保留 PC 开发服务器，另开终端进入 PC 仓库。用实际菜单路径替换示例，不要带 `#` 或查询参数。

```bash
pnpm exec playwright install chromium
pnpm run verify:visual --route /biz/purchase-order --dry-run
pnpm run verify:visual --route /biz/purchase-order --login
```

`scripts/ai-visual-verify.mjs` 先预览 8 种组合。第二条验证命令会打开窗口，请手动登录测试账号。

每种语言（`zh`、`en`）和主题（`light`、`dark`）都检查 1440×900 与 390×844 两种视口。

查看 `test-results/visual/` 下的 PNG 和 `report.json`，排查错页、空白和横向溢出。失败后修复并重跑。

旧版没有此脚本时，运行[界面自检](/pc/ui-check)命令 `pnpm test:ui-check`，再手动验证新路由和 390px 窄屏。

1. 在管理后台新建单号 `PO-01`，按单号查找，刷新后确认只有一条。
2. 在 H5 修改标题并保存，回到管理后台刷新，确认读到新标题。
3. 在 390 像素宽的 H5 和桌面端切换中英文及亮暗主题，检查空列表、加载失败和重试。
4. 让助手附上无敏感信息的截图和测试结果，标出未执行项。

## 下一步

<div class="ms-cards">

- [第一个 CRUD](/boot/tutorial/first-crud) 对照后端接口和权限码。
- [App 工具清单](/app/ai-factory) 查看页面生成与检查工具。

</div>
