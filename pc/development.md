# 本地开发

三分钟拉起 `mugsun-pc` 本机热更新并直连本地后端，再借助内置测试与门禁守住每一次改动。

## 准备

| 依赖 | 要求 |
| --- | --- |
| Node.js | `22.13` 及以上 |
| pnpm | `11.11` 及以上，`package.json` 锁定为 `pnpm@11.28.2` |
| 后端 | [mugsun-boot](/boot/) `2.0.0` 已在 `8080` 端口就绪，见[快速开始](/guide/getting-started) |

`@mugsun/track-web 1.0.0` 直接从 npm 安装，无需克隆 `mugsun-track` 仓库。

## 启动

<div class="ms-steps">

### 确认后端可达

```bash
curl http://localhost:8080/ping
```

返回正常响应后再启动前端，避免首次打开满屏代理报错。

### 安装依赖并启动热更新

::: code-group

```bash [Gitee（国内推荐）]
git clone https://gitee.com/mugsun/mugsun-pc.git && cd mugsun-pc
pnpm config set registry https://registry.npmmirror.com
pnpm install
pnpm dev
```

```bash [GitHub]
git clone https://github.com/mugsun/mugsun-pc.git && cd mugsun-pc
pnpm install
pnpm dev
```

:::

Vite 就绪后自动打开 <http://localhost:3006> 登录页。

### 登录核对

用 `admin` 和后端 `MUGSUN_INIT_PASSWORD` 登录；看到工作台卡片渲染且浏览器控制台 0 报错即跑通。

</div>

开发期所有 `/api` 请求都会自动剥离 `/api` 前缀并转发到后端。

| 调整项 | 修改位置 |
| --- | --- |
| 更换后端地址 | `.env.development` 的 `VITE_API_PROXY_URL`（默认 `http://localhost:8080`） |
| 更换前端端口 | `.env` 的 `VITE_PORT`（默认 `3006`） |

更改前端端口后，须同步更新后端的 `MUGSUN_FRONT_URL`，否则 OAuth 回跳与跨域校验会不匹配。

::: details 代理不通或登录报加密失败
- 接口返回 502 或连接被拒：核对 `curl http://localhost:8080/ping` 与 `VITE_API_PROXY_URL` 端口一致。
- 报「加密报文解密失败」：后端重启换了未持久化密钥，刷新页面重拉即可，见[常见问题](/guide/faq#transport-key)。
- 联调本地 `mugsun-track`：在 `.npmrc` 写入 `@mugsun/track-web=link:../mugsun-track` 再重装。
:::

## 常用命令与质量门禁

| 命令 | 作用 |
| --- | --- |
| `pnpm dev` / `pnpm serve` | 启动开发服务器 / 预览 `dist/` 构建产物 |
| `pnpm build` / `pnpm typecheck` | TypeScript 类型检查并打包 / 仅类型检查 |
| `pnpm gen:api` | 读取后端 `/v3/api-docs` 生成 `src/types/api/openapi.d.ts` |
| `pnpm test` | 运行 Vitest 单元测试与属性测试，上次实测 3083 项单测，当前有 218 个测试文件 |
| `pnpm test:mutation` | 运行 StrykerJS 变异测试（HTTP 错误与语言模块 90% 阈值） |
| `pnpm test:ui-check` | 运行无后端 [UI 自检](/pc/ui-check)（中英 × 亮暗四组合） |
| `pnpm test:smoke` | 真链路黄金冒烟（零 Mock，校验登录、WS 与核心页零报错） |
| `pnpm test:patrol` | 全菜单无头巡检，逐页校验控制台与网络零异常 |
| `pnpm test:e2e` | Playwright 端到端测试，见[下文](#e2e) |
| `pnpm run verify:visual --interactive` | [逐像素审查路由与交互状态](#visual) |
| `pnpm check:cdc` / `pnpm check:wild-buttons` | 跨栈契约校验 / 按钮权限与动作规范 AST 检查 |
| `pnpm check:dist-eval` / `pnpm check:dist-budget` | 校验生产产物零 `eval` / 产物体积预算门禁 |
| `pnpm lint` / `pnpm fix` | ESLint 检查 / 自动修复 |

## 用脚手架预览业务模块 {#scaffold}

在 PC 根目录运行以下命令。预览会列出接口、视图、单元测试和两份语言文件。

```bash
pnpm run gen:module -- --name purchase-order --domain biz \
  --title 采购单 --en "Purchase orders" --layout crud --dry-run
```

布局可选 `crud`、`tree-table`、`master-detail` 或 `cockpit`。确认路径后去掉 `--dry-run` 生成文件。

ESLint 的 6 条规则检查 Vue 和脚本的语法树，包括路由单根节点、弹窗关闭策略和危险操作权限。

Stylelint 的两条规则检查硬编码十六进制颜色和缺少作用域的 `:deep()`。按[全栈指南](/guide/ai-workflow#checks)对改动文件执行 `--fix`。

对话框的遮罩关闭配置可以自动修复。权限码与主题色仍需对照业务和设计规范复核。

## 逐像素审查页面交互 {#visual}

保持后端和 PC 开发服务器运行。另开终端进入 `mugsun-pc` 根目录，用实际菜单路径替换示例，去掉 `#` 和查询参数。

```bash
pnpm exec playwright install chromium
pnpm run verify:visual --route /biz/purchase-order --dry-run
pnpm run verify:visual --interactive --route /biz/purchase-order --login \
  --out test-results/visual/biz-purchase-order
```

受保护路由加 `--login`，用测试账号登录。每条路由单独指定 `--out` 目录，避免覆盖其他路由的截图和报告。

先预览 8 种组合，再在 1440×900 和 390×844 下分别检查中英文与亮暗主题。

1. 执行搜索，打开审批弹窗，留空必填项并提交。检查错误提示是否可见、焦点是否正确、弹窗是否越界。
2. 逐张查看该路由输出目录里的 PNG，对照 `report.json` 排查错页、空白、文字裁切和横向溢出。
3. 修复后重新构建，在出错的尺寸下重复交互。对比新截图，刷新页面确认保存的改动仍在。

[自主交付](/guide/ai-workflow#autopilot)时，`mugsun-autopilot` 调用 `mugsun_ux_audit_playbook` 获取审查计划。

将 `target` 设为 `"pc"`，在 `routes` 中传入改动的路径。按计划实际操作并记录结果。

## 新增一个页面

<div class="ms-steps">

### 实现后端接口

在后端编写控制器并用 `@SaCheckPermission` 声明权限码，见[第一个 CRUD](/boot/tutorial/first-crud)。

### 同步强类型接口定义

```bash
pnpm gen:api
```

命令读取运行中的 `/v3/api-docs`，自动更新 `src/types/api/openapi.d.ts`。

### 登记菜单与按钮权限

在「系统管理 → 菜单管理」登记路由和按钮权限码，前端侧栏菜单与路由由后端 `/auth/info` 自动下发。

### 编写页面并过门禁

业务页放 `src/views/`；独立可选模块放 `modules/<名称>/` 并配开关。

提交前跑完 `pnpm test:ui-check` 与 `pnpm test:smoke` 验证布局和真链路。

</div>

关闭三个内置可选模块的做法见[关闭可选模块](/pc/#关闭可选模块)。

## 白标定制与视觉舞台 {#white-label}

二开换牌不用重绘背景图：改 `src/config/index.ts` 的 `systemInfo.name` 即可。

未设 `systemInfo.logo` 且名称非 `Mugsun` 时，`brandMeta.ts` 自动生成主题色首字徽标。

认证页布局与舞台集中配置在 `src/config/modules/authStage.ts`（`AppConfig.authStage`）：

| 字段 | 可选值与说明 | 默认值 |
| --- | --- | --- |
| `layout` | `'split'`（左右分屏大留白）或 `'center'`（居中极简卡片） | `'split'` |
| `pattern` | 背景肌理：`'grid'`、`'fluted'`、`'minimal'`、`'custom'` | `'grid'` |
| `heroStyle` | 分屏主图：`'artwork'`、`'minimal'`、`'custom'` | `'artwork'` |
| `heroImage` | `heroStyle: 'custom'` 时的 `{ light, dark }` 主图地址 | 空 |
| `customImage` | `pattern: 'custom'` 时的 `{ light, dark }` 背景图地址 | 空 |
| `headline` | 分屏主标题，支持 i18n key 或直出文案 | `'login.leftView.title'` |
| `subtitle` | 分屏副标题，支持 i18n key 或直出文案 | `'login.leftView.subTitle'` |
| `copyright` | 底部版权文案；设为 `false` 或空串隐藏 | `'© 2026 Mugsun'` |

- 登录、403/404/500、锁屏、授权伴随页与设置抽屉均采用零图片毛玻璃加内联轻量 SVG。
- 涉及组件：`AuthHeroArtwork`、`ArtExceptionArtwork` 与 `ArtAmbientBackdrop`。
- 设置缩略图使用 `SettingPreviewThumb`，移除 16 个旧版位图与粗描边 SVG。
- `vite.config.ts` 启用 `lightningcss`（`chrome100`、`safari15.4`）与 `color-mix()` 回退。

## 权限模式与跨域

这两个构建期变量定义在 `.env` 中：

| 变量 | 默认 | 说明 |
| --- | --- | --- |
| `VITE_ACCESS_MODE` | `backend` | 菜单与权限来源，仅支持 `backend` 或 `frontend` |
| `VITE_WITH_CREDENTIALS` | `false` | 设为 `true` 时跨源请求携带 Cookie |

- `backend`：菜单与按钮权限全由后端下发，生产环境必须使用该模式。
- `frontend`：菜单与权限读取前端路由配置，仅适合小型原型或本地演示。

仅当管理后台与后端分域部署且需要 Cookie 时，才开启 `VITE_WITH_CREDENTIALS=true` 并在后端同步放行凭据。

## 端到端测试 {#e2e}

端到端测试直连真实后端且不自动解验证码，因此拆为两套分别运行：

| 套件 | 命令 | 后端要求 |
| --- | --- | --- |
| 主套 | `pnpm test:e2e` | 验证码关闭，PowerJob Server 在 `7700` 端口可达 |
| 验证码开启套 | `pnpm test:e2e:captcha-on` | 验证码保持开启（默认） |

运行前先用 `pnpm dev:e2e` 在 `3007` 端口启动前端，并将后端 `MUGSUN_FRONT_URL` 指向该端口。

### 主套

- 关闭验证码可设 `mugsun.captcha.enabled=false`，或在平台租户设置里临时关闭。
- 开跑前会先探测 `/auth/captcha/config`，验证码仍开启或接口异常会直接失败。
- 定时任务用例要求后端开启 `--powerjob.worker.enabled=true`，`7700` 不通时直接报错。

需要测试自动拉起本地 PowerJob 容器时，附加 `E2E_START_POWERJOB=1`：

```bash
E2E_START_POWERJOB=1 E2E_POWERJOB_CONTAINERS=my-pj-db,my-pj pnpm test:e2e
```

容器名用逗号分隔，默认值为 `powerjob-mysql,powerjob-server`。

### 验证码开启套

- 用例位于 `e2e/captcha-on/`，不依赖 PowerJob。
- 断言不带 `captchaToken` 的登录、注册和找回密码发码均被拒（HTTP 200，`code` 为 `40013`）。
- 后端返回 `enabled=false` 时，相关用例会自动跳过并打印原因。

## 登录状态存在哪里 {#登录状态存在哪里}

| 内容 | 存放位置 | 失效时机 |
| --- | --- | --- |
| 访问令牌、刷新令牌、登录标记 | `sessionStorage`，键 `sys-v{version}-user-session` | 关闭当前标签页 |
| 语言、用户信息、搜索历史 | `localStorage` | 手动清除或切换租户清理 |
| 锁屏口令 | 仅存内存（加盐 SHA-256 哈希） | 刷新页面 |

同一标签页内刷新保持登录态，新开标签页或重开浏览器需重新登录，以降低 XSS 长期窃取令牌的风险。

登录与标注 `@ApiEncrypt` / `@ApiDecrypt` 的敏感接口自动走 SM2 / SM4-GCM 加密通道，密钥规则见[密钥与加密](/boot/crypto-keys)。

::: warning 锁屏不构成安全边界
锁屏仅用于临时遮挡界面，解锁在浏览器本地校验，刷新页面即解除锁屏。
:::

## 个人中心头像

个人中心调用 `POST /auth/avatar/upload` 上传头像。

- 仅接受 `png` `jpg` `jpeg` `gif` `webp` 五种格式，单张不超过 2MB。
- 上传成功后立即更新个人中心与顶栏头像。
- 头像读取地址形如 `/auth/avatar/raw/{id}`，免登录访问，可直接放进 `<img src>`。

后端存储与安全校验规则见[权限与附件 · 头像](/boot/permissions#头像)。

## 下一步

<div class="ms-cards">

- [管理后台概述](/pc/) 模块目录、页面清单与实测基线。
- [UI 自检](/pc/ui-check) 表单布局、焦点与真链路冒烟门禁。
- [Docker 部署](/pc/deploy-docker) 构建非 root Nginx 镜像并接入网关。
- [安装与初始化](/track/install) 为业务应用接入 `@mugsun/track-web`。

</div>
