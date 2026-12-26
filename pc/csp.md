# 内容安全策略（CSP）

管理后台非 root Nginx 镜像内置双头 CSP：先用 `report-only` 核验零违规，再切 `enforce` 上线。

本页给出灰度切换步骤、四个环境变量白名单规则、双头策略明细与端到端检查脚本。

## 开启拦截模式

<div class="ms-steps">

### 先在默认模式试运行

默认 `MUGSUN_CSP_MODE=report-only`，浏览器只记录违规、不阻断页面。镜像运行方式见 [Docker 部署](/pc/deploy-docker)。

逐个打开业务菜单，在浏览器控制台核对是否存在意外 CSP 违规。

### 切换为 `enforce` 拦截

```bash
docker run -d -p 8088:8080 \
  -e MUGSUN_API_UPSTREAM=http://<后端地址>:8080 \
  -e MUGSUN_CSP_MODE=enforce \
  mugsun/pc:local
```

### 核对响应头

```bash
curl -sI http://localhost:8088/ | grep -i '^content-security-policy'
```

预期输出同时包含 `Content-Security-Policy` 与 `Content-Security-Policy-Report-Only` 两行。

</div>

::: warning 公网部署必须开启 enforce
`report-only` 仅观察不阻断，不提供实际防护，公网环境须切换为 `enforce`。
:::

## 四个环境变量

| 变量 | 默认 | 说明 |
| --- | --- | --- |
| `MUGSUN_CSP_MODE` | `report-only` | `report-only` 仅报告，`enforce` 严格拦截 |
| `MUGSUN_CSP_REPORT_URI` | 空 | 违规报告上报地址；留空不输出报告指令 |
| `MUGSUN_CSP_TILE_HOSTS` | 空 | 额外放行的地图瓦片域名，空格分隔 |
| `MUGSUN_CSP_TRACK_HOSTS` | 空 | 额外放行的埋点上报域名，空格分隔 |

地图瓦片默认经同源 `/api/system/gis/tile` 代理，通常无需填写 `MUGSUN_CSP_TILE_HOSTS`。

### 启动期白名单校验

容器启动脚本 `15-mugsun-gateway.sh` 严格校验四项变量，不合规直接拒绝启动并打印原因：

| 变量 | 允许写法 | 拒绝写法 |
| --- | --- | --- |
| `MUGSUN_CSP_MODE` | `report-only`、`enforce` | 其他任意值 |
| 域名变量 | `https://tile.example.com`<br>`https://*.example.com`<br>`wss://ws.example.com:8443` | `*`<br>`https://*`<br>`http://tile.example.com` |
| `MUGSUN_CSP_REPORT_URI` | `/api/csp-report`<br>`https://csp.example.com/report` | `http://csp.example.com`<br>`//csp.example.com` |

- 域名须以 `https://` 或 `wss://` 开头并写明具体主机，通配 `*.` 仅允许置于域名前缀。
- 违规报告含页面地址，因此收集地址只允许 `https://` 或同源 `/` 路径，禁止明文 `http://`。

## 下发策略与双头渐进收紧

`enforce` 模式无额外域名时的基础策略如下：

```text
default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self';
worker-src 'self' blob:; child-src 'self' blob:; frame-src 'self'; media-src 'self' blob:;
manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'
```

| 指令 | 说明 |
| --- | --- |
| `script-src 'self'` | 禁止 `eval`、内联脚本与 `https:` 通配 |
| `style-src 'unsafe-inline'` | 兼容 Element Plus 运行时内联样式 |
| `worker-src blob:` | 支持 Cesium 三维地图 Worker |
| `media-src blob:` | 支持视频播放器 MSE 媒体流 |
| `img-src` / `connect-src` | 不暴露第三方底图域名，瓦片全走同源代理 |

| 模式 | 下发响应头 | 策略内容 |
| --- | --- | --- |
| `report-only` | `Content-Security-Policy-Report-Only` | 上述基础策略 |
| `enforce` | `Content-Security-Policy` | 上述基础策略 |
| `enforce` | `Content-Security-Policy-Report-Only` | 在上述策略中移除 `style-src` 的 `'unsafe-inline'`，用于提前观察更严策略影响 |

### 收集违规报告

配置 `MUGSUN_CSP_REPORT_URI` 后，浏览器会向该地址 POST 上报违规 JSON（无需登录态，收集端须做限流）。

后端仅在[只读演示模式](/boot/demo-mode)下自带 `/api/csp-report` 收集端；其他部署场景请接入自有收集端。

## 拦截模式下的已知限制

| 功能 | 表现 | 处理建议 |
| --- | --- | --- |
| 表单设计器 | 规则内手写函数与公式不会执行（控制台记 1 条 eval 违规） | 改用组件事件或后端规则 |
| 菜单图标 | 未打进离线图标集的图标显示空白 | 按下一节重新生成离线图标集 |
| 外域 iframe 菜单 | 被 `frame-src 'self'` 拦截 | 改为新窗口打开链接 |
| 会话回放 | 被录页面的外域图片与字体不加载 | 仅影响视觉还原，无需放宽策略 |

## 改前端代码时要注意 {#frontend}

- 禁止引入 `eval` 与 `new Function`，生产构建通过 `pnpm check:dist-eval` 守卫零 `eval`。
- 禁止在 `index.html` 写内联脚本，主题初始化脚本独立存放于 `/theme-init.js`。
- 图标全部读取本地离线集，运行时不向 `api.iconify.design` 发起外域请求。

::: details 新增图标与常见 CSP 踩坑排障
- 前端源码里的图标会自动扫描；仅在后端菜单表配置的图标，先追加到 `scripts/offline-icons.extra.txt`。
- 改完后按 `scripts/gen-offline-icons.mjs` 顶部命令重生成离线图标集并提交。
- 表单设计器里手写公式会触发 `script-src 'self'` 拦截（禁用 `eval`），请改用组件事件或后端规则。
- `pnpm dev` 不下发 CSP 头，验拦截须跑镜像或 `scripts/ci/run-csp-e2e.sh`。
:::

## 检查拦截模式 {#check}

仓库内置全自动 CSP 端到端验证脚本，并在 CI 每次推送时自动执行：

```bash
scripts/ci/run-csp-e2e.sh
```

- 需要 Docker 与 OpenSSL，且同一父目录下存在 `mugsun-core`、`mugsun-boot` 与 `mugsun-pc`。
- 脚本自动生成临时密钥，以 `enforce` 模式拉起整栈，跑完后自动清理。
- 加 `KEEP=1` 可保留环境排查问题，截图与报告输出到 `test-results/csp/`。

| 检查项 | 断言要求 |
| --- | --- |
| 响应头 | 含拦截策略且不含 `unsafe-eval`、`*` 或 `https:` |
| 全菜单与双语 | 逐页打开 0 拦截违规，中英文切换正常 |
| 离线图标与地图 | 侧栏图标零外域请求，二维与三维地图正常渲染 |
| WebSocket 与注入 | 同源可连、伪造来源被拒；内联脚本注入被拦截并上报 |
| 埋点、回放与收集端 | 上报与回放无拦截；报告去参入库且超限返回 429 |

::: tip 仅对 Nginx 镜像运行
`pnpm dev` 与 `pnpm serve` 不下发 CSP 响应头，验证拦截模式必须运行容器镜像。
:::

## 下一步

<div class="ms-cards">

- [Docker 部署](/pc/deploy-docker) 构建非 root 镜像并配置可信网关。
- [底图瓦片代理安全](/pc/gis-tile-security) 了解瓦片同源代理与 SSRF 防护。
- [安全与工程质量](/guide/security) 查看完整等保加固与供应链门禁。

</div>
