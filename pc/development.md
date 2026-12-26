# 本地开发

在本机启动 `mugsun-pc` 并直连本地后端。后文涵盖常用脚本、质量门禁、测试套件、会话存储与新增页面步骤。

## 准备

| 依赖 | 要求 |
| --- | --- |
| Node.js | `22.13` 及以上 |
| pnpm | `11.11` 及以上，`package.json` 锁定为 `pnpm@11.28.2` |
| 后端 | [mugsun-boot](/boot/) `1.0.0` 已在 `8080` 端口运行，见[快速开始](/guide/getting-started) |

`@mugsun/track-web 1.0.0` 直接从 npm 安装，无需克隆 `mugsun-track` 仓库。

## 启动

<div class="ms-steps">

### 安装依赖

```bash
git clone https://github.com/mugsun/mugsun-pc.git && cd mugsun-pc
pnpm install
```

### 启动开发服务器

```bash
pnpm dev
```

终端输出本地地址后，浏览器会自动打开 <http://localhost:3006>。

### 登录核对

用 `admin` 和启动后端时配置的 `MUGSUN_INIT_PASSWORD` 登录，确认进入工作台且控制台无报错。

</div>

开发模式下，所有 `/api` 请求会自动去掉 `/api` 前缀并转发到后端。

| 需求 | 改哪里 |
| --- | --- |
| 更换后端地址 | `.env.development` 的 `VITE_API_PROXY_URL`，默认 `http://localhost:8080` |
| 更换前端端口 | `.env` 的 `VITE_PORT`，默认 `3006` |

更换前端端口后，须同步更新后端的 `MUGSUN_FRONT_URL`，否则 OAuth 授权回跳与跨域检查会不匹配。

::: details 代理不通或登录报加密失败
- 接口返回 502 或连接被拒：执行 `curl http://localhost:8080/ping` 核对后端端口。
- 报「加密报文解密失败」：后端重启换了未持久化密钥，刷新页面重拉即可，见[常见问题](/guide/faq#transport-key)。
- 联调本地 `mugsun-track`：在 `.npmrc` 写入 `@mugsun/track-web=link:../mugsun-track` 再重装。
:::

## 常用命令与质量门禁

| 命令 | 作用 |
| --- | --- |
| `pnpm dev` / `pnpm serve` | 启动开发服务器 / 预览 `dist/` 构建产物 |
| `pnpm build` / `pnpm typecheck` | TypeScript 类型检查并打包 / 仅类型检查 |
| `pnpm gen:api` | 读取后端 `/v3/api-docs` 生成 `src/types/api/openapi.d.ts` |
| `pnpm test` | 运行 Vitest 单元测试与属性测试（871 项） |
| `pnpm test:mutation` | 运行 StrykerJS 变异测试（HTTP 错误与语言模块 90% 阈值） |
| `pnpm test:ui-check` | 运行无后端 [UI 自检](/pc/ui-check)（中英 × 亮暗四组合） |
| `pnpm test:smoke` | 真链路黄金冒烟（零 Mock，校验登录、WS 与核心页零报错） |
| `pnpm test:patrol` | 全菜单无头巡检，逐页校验控制台与网络零异常 |
| `pnpm test:e2e` | Playwright 端到端测试，见[下文](#e2e) |
| `pnpm check:cdc` / `pnpm check:wild-buttons` | 跨栈契约校验 / 按钮权限与动作规范 AST 检查 |
| `pnpm check:dist-eval` / `pnpm check:dist-budget` | 校验生产产物零 `eval` / 产物体积预算门禁 |
| `pnpm lint` / `pnpm fix` | ESLint 检查 / 自动修复 |

## 新增一个页面

<div class="ms-steps">

### 实现后端接口

在后端编写控制器并用 `@SaCheckPermission` 声明权限码，见[第一个 CRUD](/boot/tutorial/first-crud)。

### 同步接口类型

```bash
pnpm gen:api
```

### 登记菜单与按钮权限

在「系统管理 → 菜单管理」登记路由与按钮权限码。前端侧栏菜单和路由由后端 `/auth/info` 动态下发。

### 编写页面与自检

业务页放在 `src/views/`；成块的可选功能放在 `modules/<名称>/` 并配开关。

提交代码前在本地运行 `pnpm test:ui-check` 验证布局与校验提示。

</div>

关闭三个内置可选模块的做法见[关闭可选模块](/pc/#关闭可选模块)。

## 权限模式与跨域

这两个变量定义在 `.env` 中，构建时生效。

| 变量 | 默认 | 说明 |
| --- | --- | --- |
| `VITE_ACCESS_MODE` | `backend` | 菜单与权限来源，仅支持 `backend` 或 `frontend` |
| `VITE_WITH_CREDENTIALS` | `false` | 设为 `true` 时跨源请求携带 Cookie |

- `backend`：菜单与按钮权限全部由后端返回，生产环境必须使用该模式。
- `frontend`：菜单与权限读取前端路由配置，仅适合小型原型或本地静态演示。

仅当管理后台与后端分域部署且需要携带 Cookie 时，才开启 `VITE_WITH_CREDENTIALS=true` 并在后端同步放行凭据。

## 端到端测试 {#e2e}

端到端测试直连真实后端且不自动解验证码，因此拆为两套分别运行。

| 套件 | 命令 | 后端要求 |
| --- | --- | --- |
| 主套 | `pnpm test:e2e` | 验证码关闭，PowerJob Server 在 `7700` 端口可达 |
| 验证码开启套 | `pnpm test:e2e:captcha-on` | 验证码保持开启（默认） |

运行前先用 `pnpm dev:e2e` 在 `3007` 端口启动前端，并将后端的 `MUGSUN_FRONT_URL` 指向该端口。

### 主套

- 关闭验证码可设 `mugsun.captcha.enabled=false`，或在平台租户设置里临时关闭。
- 开跑前会先查 `/auth/captcha/config`，若验证码仍开启或接口异常会立即失败。
- 定时任务用例要求后端开启 `--powerjob.worker.enabled=true`，`7700` 不通时直接报错。

需要测试代为启动本地 PowerJob 容器时，附加 `E2E_START_POWERJOB=1`：

```bash
E2E_START_POWERJOB=1 E2E_POWERJOB_CONTAINERS=my-pj-db,my-pj pnpm test:e2e
```

容器名用逗号分隔，默认值为 `powerjob-mysql,powerjob-server`。

### 验证码开启套

- 用例位于 `e2e/captcha-on/`，不依赖 PowerJob。
- 断言不带 `captchaToken` 的登录、注册和找回密码发码均被拒（HTTP 200，`code` 为 `40013`）。
- 若后端明确返回 `enabled=false`，相关用例会自动跳过并打印原因。

## 登录状态存在哪里 {#登录状态存在哪里}

| 内容 | 存放位置 | 失效时机 |
| --- | --- | --- |
| 访问令牌、刷新令牌、登录标记 | `sessionStorage`，键 `sys-v{version}-user-session` | 关闭当前标签页 |
| 语言、用户信息、搜索历史 | `localStorage` | 手动清除或切换租户清理 |
| 锁屏口令 | 仅存内存（加盐 SHA-256 哈希） | 刷新页面 |

同一标签页内刷新保持登录态，新开标签页或重开浏览器需重新登录，以降低 XSS 长期窃取令牌的风险。

登录与标注 `@ApiEncrypt` / `@ApiDecrypt` 的敏感请求自动走 SM2 / SM4-GCM 加密通道，密钥规则见[密钥与加密](/boot/crypto-keys)。

::: warning 锁屏不构成安全边界
锁屏仅用于临时遮挡界面，解锁在浏览器本地比对，刷新页面后即解除锁屏。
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
