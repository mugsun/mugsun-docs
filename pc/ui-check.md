# UI 自检与质量门禁

管理后台提供两层自动化门禁：无后端 Playwright UI 自检（CI 必过），以及直连后端的冒烟、巡检与变异测试。

改动表单、弹窗、独立挂载组件或核心 HTTP 工具后，按下方三步在本地验证通过再提交。

## 无后端 UI 自检检查什么

| 测试文件 | 检查范围 |
| --- | --- |
| `form-layout.spec.ts` | 自动遍历路由打开新增与编辑弹窗，空提交核对红字校验提示与标签无重叠、无裁剪 |
| `auth-ux.spec.ts` | 校验登录切换 60fps 零位移（`drift <= 0.5px`、`CLS === 0`）、零位图、调色盘联动与注册/找回页 |
| `standalone-apps.spec.ts` | 打开每个通过 `createApp` 独立挂载的应用，校验控制台零报错 |
| `ai-drawer-focus.spec.ts` | 核对 AI 助手抽屉打开、Tab 焦点环与 Esc 关闭归还焦点 |
| `feedback-attachment.spec.ts` | 校验反馈管理附件列与图片预览弹窗 |
| `flow-user-select.spec.ts` | 校验待办工作台与审批中心的选人弹窗 |

- 测试位于 `e2e-ui/`，所有接口在浏览器内 Mock，无需后端与数据库，视口固定 1440×900。
- 每条用例均在中英双语 × 亮暗主题四套组合（如 `zh-light`、`en-dark`）下运行。

### 表单布局与焦点细则 {#form-layout}

- 页面从路由表自动发现，带必填项的表单页同样纳入检查，普通查询栏跳过。
- 校验提示不得与同表单其他项重叠，不得被外层 `overflow` 裁切，也不得超出视口；表单标签文字不得溢出。

### AI 抽屉焦点细则 {#ai-drawer}

- 打开抽屉焦点落入输入框；Tab 至模型选择器出现 2px `:focus-visible` 描边；按 Esc 焦点回到「AI」按钮。
- 抽屉仍在加载或加载失败时，48px 顶栏与关闭按钮保持可用。

## 本地运行 UI 自检

```bash
pnpm install
pnpm exec playwright install chromium
pnpm test:ui-check
```

仅首次需要安装 Chromium。命令会在 `3092` 端口自动启停开发服务器。

| 需求 | 命令 |
| --- | --- |
| 更换端口 | `UI_CHECK_PORT=3093 pnpm test:ui-check` |
| 单跑一套主题与语言 | `pnpm test:ui-check --project en-dark` |
| 单跑一个测试文件 | `pnpm test:ui-check standalone-apps` |
| 仅查部分路由 | `UI_CHECK_ONLY='^/gis' pnpm test:ui-check form-layout` |

- 设置 `UI_CHECK_ONLY` 后会放开弹窗数与提示数下限校验。
- Linux 宿主机须预先安装中文字体（`sudo apt-get install -y fonts-noto-cjk`），否则中文标签宽度偏移会触发误报。

### 改完页面的本地三步快检

```bash
# 1. 只跑改动的路由（秒级反馈）
UI_CHECK_ONLY='^/system/role' pnpm test:ui-check form-layout --project zh-light

# 2. 跑齐四套语言与明暗主题矩阵
pnpm test:ui-check

# 3. 涉及登录、路由或 HTTP 核心工具时，补跑真链路冒烟与零 eval 守卫
pnpm test:smoke && pnpm check:dist-eval
```

::: details 本地误报与基线漂移排障
- Linux 无中文字体时中文标签会回退为等宽/西文字体导致误报溢出，装完 `fonts-noto-cjk` 后重跑即可消除。
- 增删弹窗或必填字段触发基线报错时，在同一次提交里同步更新 `form-layout.spec.ts` 的 `BASELINE`。
- 中英文打开的弹窗数不一致，通常是非标准新增按钮文字未加入 `ADD_RE` 或未登记到 `NOT_DIALOG`。
:::

### 阅读输出与基线守卫 {#coverage}

终端逐条输出已打开弹窗（`◻`）与失败项（`✗`），截图与 JSON 报告写入 `e2e-ui-report/`（CI 失败时保留 7 天）：

```text
✗ /ai/model 新增弹窗 · 「Please enter Model name」：与表单项「Remark」重叠 6px
◻ 弹窗 /gis/layer 新增「入库图层」
```

| 漏检守卫项 | 触发失败条件 |
| --- | --- |
| 按钮或弹窗异常 | 新增/编辑按钮被遮挡点不动、连点两次未弹出、页面未加载或路由预热失败 |
| 基线数量不足 | 低于 `form-layout.spec.ts` `BASELINE` 减 2（当前基线 78 弹窗 / 140 提示，下限 76 / 138） |

增删弹窗或必填字段时须在同一次提交更新 `BASELINE`；数量不一致时比对中英文弹窗清单即可定位差异。

## 写新页面时的约定 {#conventions}

| 场景 | 写法约定 |
| --- | --- |
| 不开弹窗的「新增」按钮 | 登记至 `e2e-ui/support/session.ts` 的 `NOT_DIALOG`（含精确路由、中英文正则与原因，现有 4 条：`/ai/assistant`、`/system/message-send`、`/track/funnel`、`/system/gen-modeling`） |
| 非标准文字的新增按钮 | 默认识别「新增/添加/新建/创建」与 Add/New/Create；特殊文字（如 `/gis/layer`「入库图层」）补入 `ADD_RE` |
| 独立 `createApp` 应用 | 同文件须含 `el.id = '...'` 挂载点声明，并自行 `.use(i18n)` 避免 `Need to install with app.use function` |

## 覆盖边界 {#limits}

- `pnpm test:ui-check` 仅在 1440px 宽度下使用前端 Mock 验证界面布局与交互，不替代真实后端联调。
- 涉及真实登录、国密传输、WebSocket 建连、全路由巡检与核心逻辑变异测试时，使用下方实证门禁。

## 真实后端冒烟与全仓门禁 {#real-ui-gates}

启动本机后端与开发服务器后，运行零 Mock 的真链路测试与静态门禁（103 页全覆盖实证见[安全与工程质量](/guide/security)）：

| 命令 | 检查范围 |
| --- | --- |
| `pnpm test:smoke` | 黄金链路冒烟：真登录、WS 换票建连、核心页零报错、零中断请求与登出 |
| `pnpm test:smoke:interactive` | 交互式真链路冒烟：真实点击表单、筛选与弹窗交互 |
| `pnpm test:patrol` | 全菜单无头巡检：自动遍历全站菜单，校验 0 控制台报错与 0 页面异常 |
| `pnpm test:mutation` | StrykerJS 变异测试：守卫 `http/error.ts` 与 `http/lang.ts` 达到 90% 断门阈值 |
| `pnpm check:cdc` | 跨栈接口契约检查，校验前后端路径与结构一致 |
| `pnpm check:wild-buttons` | AST 扫描未绑权限或未受控的动作按钮 |
| `pnpm check:dist-eval` / `pnpm check:dist-budget` | 生产构建零 `eval` 与体积预算守卫 |

## 下一步

<div class="ms-cards">

- [表单校验](/pc/form-validation) 必填与格式校验提示写法规范。
- [空状态](/pc/empty-state) 列表与卡片无数据及错误态统一组件。
- [内容安全策略（CSP）](/pc/csp) 在 Docker 镜像中跑通严格 CSP 端到端检查。
- [本地开发](/pc/development) 完整命令列表与两套 Playwright 端到端套件。

</div>
