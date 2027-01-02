# 第一个事件

五分钟在你的前端项目发出第一条埋点，并在「实时事件流」核对入库与脱敏状态；收不到时用后半页两步排障。

## 安装依赖

在前端工程根目录执行以下命令。其他包管理器与入口选择见[安装与初始化](/track/install)。

```bash
pnpm add @mugsun/track-web
```

服务端须使用独立埋点库 `mugsun_track`，仅支持 **PostgreSQL 或 MySQL 8**。主库用其他产品时，先单独配置兼容的埋点数据源。

## 开始之前

- 后端已启动且埋点模块开启（默认开启，除非设了 `MUGSUN_TRACK_ENABLED=false`）。
- 能够登录管理后台，参见[快速开始](/guide/getting-started)。

## 四步看到事件

<div class="ms-steps">

### 创建应用

进入「埋点分析 → 接入管理」点「新增应用」，保存后在「应用创建成功」弹窗里复制 `appKey`。

### 初始化 SDK

```ts
import { createTracker } from '@mugsun/track-web'

const tracker = createTracker({
  endpoint: 'http://localhost:8080',
  appKey: '<你的 AppKey>',
  debug: true, // 在控制台输出 SDK 日志，联调完关掉
})
```

`endpoint` 填浏览器可达的后端根地址；如果后端挂在 `/api` 前缀下，把前缀一并带上。

### 发一条事件

刷新页面会自动上报 `$pageview`。也可以手动发一条并立刻冲刷队列：

```ts
tracker.track('first_event', { source: 'docs' })
await tracker.flush()
```

### 在网络面板与后台核对

在浏览器网络面板确认 `POST /track/collect` 返回 HTTP 200 及类似下面的 JSON 响应：

```json
{ "code": 200, "success": true, "data": { "received": 2 }, "msg": "操作成功" }
```

打开「埋点分析 → 事件分析」选中该应用，事件列表与下方「实时事件流」里立即出现 `first_event`。

</div>

::: details 顺手验证回放脱敏与隐私配置
启用 `replayPlugin()` 后，输入框在 `1.0.0` 默认全遮为 `***`（`maskAllInputs: true`）。

密码框与 `data-track-mask` 区域始终不录；在控制台执行下面命令可一次查完状态：

```ts
console.table((await tracker.selfCheck()).items)
```
:::

![事件分析页，列表下方是实时事件流](/screenshots/track-event.png)

## 没看到事件

| 现象 | 原因和处理 |
| --- | --- |
| 网络面板没有 `/track/collect` 请求 | 浏览器开了 Do Not Track，或代码设了 `enabled: false`、调用过 `optOut()`，或采样率低于 100 未抽中 |
| 请求地址变成 `…/track/collect/track/collect` | `endpoint` 多写了路径，只填到后端根地址为止 |
| 无状态码，控制台报网络或跨域错误 | 地址不通或代理未转发。后端允许任意来源跨域，排查 Nginx 或网关是否放行 `/track/` |
| 返回 HTTP 400 | `appKey` 不存在，或应用已停用，到「接入管理」核对 |
| 返回 HTTP 429 | 单 IP 上报超过每分钟上限，检查是否在循环或渲染函数里调用了 `track` |
| 返回 HTTP 200，但看板为空 | 核对看板选中的应用和时间范围；或事件被服务端丢弃，查[接入健康](#接入健康) |

## 接入自检

排障时先在浏览器控制台运行 `selfCheck()`，让 SDK 自己核对一遍配置与连通性：

```ts
const report = await tracker.selfCheck()
console.table(report.items)
```

每条检查项包含 `id`、`status`、`message` 和 `fix`，顶层 `status` 取最差的一项。

| 检查项 | 检查什么 |
| --- | --- |
| `config.endpoint` | 地址是否合法、是否误拼 `/track`、HTTPS 页面是否上报到 HTTP |
| `config.appKey` | `appKey` 格式是否合法（无多余空格或非法字符） |
| `config.conflict` | 冲突配置，例如开了接口监控或回放却未注册对应插件 |
| `config.enabled` | 本地 `enabled: false` 或远端停用导致采集关闭 |
| `ping` | 真实请求 `GET /track/config`，区分断网/跨域、应用不存在与已停用 |
| `sampling` | 采样率设置，以及当前设备是否在采样桶内 |
| `consent` | Do Not Track、Global Privacy Control 与 `optOut()` 状态 |
| `privacy` | 开启响应体采集但未开个人信息脱敏，或关闭了 `respectDnt` |
| `queue` | 本地队列积压比例，达到容量 80% 时告警 |
| `replay` | 开启回放但未加载插件，或未设 `maskTextSelector` / 显式关闭输入遮罩 |
| `filters` | 当前生效的 `beforeSend`、`ignoreErrors` 与 `skipHandledErrors` |

自检不发送任何用户数据，也不写入事件队列。只用 `@mugsun/track-web/core` 时需自行注入 `runSelfCheck`。

## 接入健康

自检看浏览器侧；后端是否收到、为何拒收，在「接入管理 → 接入健康」页签查看。

| 列 | 含义 |
| --- | --- |
| 最近收到事件 | 最后一次收到事件的时间；超过 24 小时未收到标黄，从未收到显示「从未收到」 |
| 7 天失败 / 7 天告警 | 最近 7 天被拒收或修正的次数，按级别汇总 |
| 拒绝原因 | 每个原因码今天与 7 天次数、最近发生时间与样本说明，附带修复建议 |

后端共定义 19 个原因码，页面上每条都会给出中文说明和修复建议：

| 原因码 | 级别 | 含义 |
| --- | --- | --- |
| `APP_DISABLED` | 失败 | 应用采集开关已关闭，服务端拒收全部上报 |
| `BAD_PAYLOAD` | 失败 | 请求体为空、不是 JSON 对象，或 gzip 压缩内容损坏 |
| `PAYLOAD_TOO_LARGE` | 失败 | 单次上报请求体超过上限，返回 HTTP 413 |
| `SCHEMA_ERROR` | 失败 | 事件缺少必填字段、字段超长，或事件列表格式无效 |
| `BAD_EVENT_NAME` | 失败 | 自定义事件名不合法，或使用了 `$` 保留前缀 |
| `TS_ABSURD` | 失败 | 事件时间早于 2020 年，或比服务器时间晚 7 天以上 |
| `RATE_LIMITED` | 失败 | 同一 IP 对该应用的上报超过每分钟上限，返回 HTTP 429 |
| `EVENT_DISABLED` | 告警 | 事件在「事件定义」里被停用，服务端静默丢弃 |
| `CLOCK_SKEWED` | 告警 | 客户端时钟与服务器差超 24 小时；事件收下，发生时间改为接收时间 |
| `BATCH_TRUNCATED` | 告警 | 单次上报条数超过上限，超出部分被截掉 |
| `QUEUE_FULL` | 告警 | 服务端写入队列已满，触发背压丢弃部分事件 |
| `IDENTIFY_REJECTED` | 告警 | `identify` 缺少登录令牌，或令牌用户与传入 `userId` 不一致 |
| `TENANT_MISMATCH` | 告警 | 登录令牌所属租户与应用租户不一致，事件按令牌租户归属 |
| `REPLAY_DISABLED` | 告警 | SDK 在上传回放，但应用未打开会话回放开关 |
| `REPLAY_TOO_LARGE` | 告警 | 回放块或单个会话回放超过体积上限，后续块不再接收 |
| `API_BODY_DISABLED` | 告警 | SDK 在上传接口响应体，但应用未打开响应体采集 |
| `API_BODY_TOO_LARGE` | 告警 | 接口响应体超过体积上限被拒收 |
| `STORAGE_FULL` | 告警 | 当天存储额度用完，或存储盘剩余空间低于下限，回放和响应体被拒收 |
| `SERVER_BUSY` | 告警 | 服务端暂时繁忙返回 HTTP 503，SDK 会自动退避重试 |

::: warning 拒绝次数可能被外部刷高
`appKey` 在浏览器里是公开的，外部发坏请求也能让拒绝计数上涨。

这只会引起误报，读不到任何业务数据，也不影响正常事件入库。拿不准时以 `selfCheck()` 为准。
:::

页签对应两个查询接口，都需要 `sys:track-app:list` 权限，且仅返回本租户应用：

| 接口 | 返回 |
| --- | --- |
| `GET /system/track/app/health/summary` | 每个应用一行，含最近收到时间、7 天失败/告警次数与前三个原因码 |
| `GET /system/track/app/health?appKey=` | 单个应用详情，包含带说明与修复建议的 `reasons` 列表 |

拒绝计数存于 Redis，按 UTC 日期分天累计并保留 8 天。不存在的 `appKey` 不会写入 Redis。

## 下一步

<div class="ms-cards">

- [插件](/track/plugins) 了解默认插件、会话回放与接口监控。
- [隐私与合规](/track/privacy) 确认默认脱敏口径与遮罩选项。
- [错误问题单](/track/error-issues) 按指纹归并错误并跟进解决。

</div>
