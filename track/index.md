# 埋点概述

[`@mugsun/track-web`](https://www.npmjs.com/package/@mugsun/track-web) 是 MIT 开源的自建浏览器埋点 SDK，当前正式版 `1.0.0`。

全部数据直报至自有 `mugsun-boot` 后端，零第三方 SaaS 托管；自带离线队列、默认输入脱敏与极低首屏体积。

![管理后台里的会话回放页](/readme/track-replay.png)

## 从哪里开始

<div class="ms-cards">

- [安装与初始化](/track/install) 多入口按需引入，查看全部方法和配置项。
- [第一个事件](/track/first-event) 四步完成接入，用自检和接入健康排障。
- [插件](/track/plugins) 六个默认插件、四个可选插件，以及回放和接口监控。
- [隐私与合规](/track/privacy) 默认脱敏口径、遮罩配置和合规清单。

</div>

| 特点 | 默认行为与限制 |
| --- | --- |
| 零第三方依赖 | 独立 `mugsun_track` 库自建落盘，支持 PostgreSQL 与 MySQL 8 |
| 极低体积开销 | `./core` 门禁 `≤ 7.68 KB gzip`，`./replay` 门禁 `<= 6 KB` 按需懒加载 `rrweb` |
| 默认隐私优先 | 尊重 DNT、URL 与响应体凭证自动脱敏，回放输入框默认全遮罩（`maskAllInputs: true`） |
| 离线重试 | IndexedDB 队列按指数退避重试，服务端按 `event_id` 去重。事件可能丢失。 |

## 接入

::: code-group

```bash [pnpm]
pnpm add @mugsun/track-web
```

```bash [npm]
npm install @mugsun/track-web
```

```bash [yarn]
yarn add @mugsun/track-web
```

:::

```ts
import { createTracker } from '@mugsun/track-web'

const tracker = createTracker({
  endpoint: 'https://your-host', // 后端根地址，不用加路径
  appKey: 'your-app-key',        // 在「埋点分析 → 接入管理」里创建
})

tracker.track('button_click', { name: 'buy' })
```

创建后六个默认插件会自动采集页面、交互与错误。业务事件调用 `tracker.track()` 上报。

包内提供四个导出入口，CI 对核心与回放入口设了 gzip 体积门禁：

| 入口 | 内容 | gzip 门禁 / 实测 |
| --- | --- | --- |
| `@mugsun/track-web` | 完整入口：`createTracker`、非回放插件与 `selfCheck` | 20.16 KB |
| `@mugsun/track-web/vue` | Vue 3 插件、`v-track` 指令、路由模板配对与错误接管 | 约 15 KB |
| `@mugsun/track-web/replay` | 会话回放独立入口，启用后才动态加载 `rrweb` | 门禁 `<= 6 KB`（约 5.5 KB） |
| `@mugsun/track-web/core` | 零 DOM 依赖纯逻辑内核，存储与传输均可注入 | 门禁 `≤ 7.68 KB gzip`（实测 7.40 KB） |

## 数据怎么流动

<TrackPipelineDiagram />

<div class="ms-flow ms-flow--3">

1. SDK 采集事件，先写 IndexedDB 离线队列，再成批上报。
2. 后端 `/track/collect` 按 `event_id` 去重，异步落库 `mugsun_track`。
3. 管理后台「埋点分析」读取聚合与明细数据，展示看板和回放。

</div>

服务端须使用独立埋点库 `mugsun_track`，仅支持 **PostgreSQL 或 MySQL 8**。主库用其他产品时，先单独配置兼容的埋点数据源。

PostgreSQL 为主路线，按月自动分区，执行 `db/track/migration/T1__baseline.sql`。

MySQL 8 提供等价非分区单基线 `db/track/migration-mysql/T1__baseline.sql`。

## 采集哪些数据

六个默认插件开箱即用，另外四个按需注册，详见[插件](/track/plugins)。

| 插件 | 默认 | 采集内容 |
| --- | --- | --- |
| `pageviewPlugin` | 开 | 首次打开与路由切换 |
| `pageleavePlugin` | 开 | 页面可见停留时长 |
| `autocapturePlugin` | 开 | 点击与表单提交，从不采集输入值 |
| `exposurePlugin` | 开 | 元素露出一半且停留 1 秒的有效曝光 |
| `webVitalsPlugin` | 开 | LCP、INP、CLS、FCP、TTFB 与长任务统计 |
| `errorPlugin` | 开 | 脚本错误、资源加载失败与未处理的 Promise 拒绝 |
| `apiMonitorPlugin` | 关 | 接口请求的方法、地址、状态码、耗时与可选响应体 |
| `replayPlugin` | 关 | 基于 `rrweb` 的会话回放，默认遮罩全部输入框 |
| `visualTrack` | 关 | 按管理后台下发的圈选规则命中点击事件 |
| `geoPlugin` | 关 | 征得用户授权后采集约 11 米精度的坐标 |

采样率和功能开关都在[接入管理](/track/apps)里改。SDK 启动时拉取远端配置，前端无需重新发版。

## 在管理后台里查看

「埋点分析」菜单包含这些分析与运维页面：

| 用途 | 页面 |
| --- | --- |
| 看流量与事件 | [数据概览、事件分析](/track/overview) |
| 看转化与回访 | [漏斗分析、留存分析](/track/funnel-retention) |
| 看页面去向 | [访问路径](/track/journey) |
| 查性能与报错 | [性能分析、错误监控](/track/perf-errors)和[错误问题单](/track/error-issues) |
| 还原用户现场 | [会话回放、用户细查](/track/replay) |
| 用中文提问查数 | [问数据](/track/ask) |
| 按坐标看热力 | [空间行为](/track/spatial) |
| 管应用与接入排障 | [接入管理](/track/apps) |

![性能分析页](/readme/track-perf.png)

## 看板怎么统计 {#看板趋势}

- 每天从当地时区 0 点起算，默认 `Asia/Shanghai`，用 `MUGSUN_TRACK_TIMEZONE` 改。
- 按天趋势会补齐所选范围内的每一天，没有数据的日子显示 0。
- 每天的 UV 是当天去重后的设备数，按匿名 ID 计算。
- 「来源」取来源页主机名，直接访问和站内跳转记为 `direct`。

时区支持按租户单独覆盖，配置项是 `mugsun.track.timezone.tenants`。

## 断网和关闭页面时

- 事件先写入 IndexedDB，断网或刷新后自动按指数退避补发。
- 平时优先 `fetch`，失败降级 XHR；页面隐藏或关闭时优先 `sendBeacon`。
- `sendBeacon` 无法确认收件。下次启动可补发仍在队列中的事件，服务端按 `event_id` 去重。
- 默认队列最多保留 **500 条事件，最长 24 小时**。超量淘汰最早的事件，过期事件会被丢弃。
- 回放默认最多缓冲 **5 分钟或 10 MB**，以先达到的上限为准。关页时回放尾部超出 **44 KB** 的部分会被丢弃。
- IndexedDB（IDB）v3 用 `app_key` 和 `seq` 索引保序迁移。受阻时关闭旧标签页。清除站点存储会丢失待发事件。

## 服务端接口

| 接口 | 用途 |
| --- | --- |
| <span style="white-space:nowrap">`POST /track/collect`</span> | 批量接收事件（支持明文或 gzip） |
| <span style="white-space:nowrap">`GET /track/config`</span> | 下发 SDK 的远端应用配置与圈选规则 |
| <span style="white-space:nowrap">`POST /track/replay`</span> | 接收会话回放分块（独立通道） |
| <span style="white-space:nowrap">`POST /track/api-body`</span> | 接收接口响应体（独立通道） |
| <span style="white-space:nowrap">`POST /track/visual/draft`</span> | 保存圈选模式提交的规则草稿 |

`/track/*` 公开访问，无需登录。`appKey` 在浏览器里可见，只用于标识应用，不能当作密钥。

::: details 管理后台自己的埋点
管理后台内置了这套 SDK，所以数据概览里会包含管理后台自身的访问记录。

它默认会上报已提示用户的请求错误，如业务校验失败和网络失败，主动取消的请求不上报。

构建时设 `VITE_TRACK_SKIP_HANDLED_ERRORS=true`，即可跳过这类已处理错误。
:::

## 目前的限制

- SDK 面向浏览器环境运行。
- 数据只上报到自建的 `mugsun-boot` 后端，不提供托管云服务。
- 会话回放不录制 canvas 画面。

## 下一步

<div class="ms-cards">

- [错误问题单](/track/error-issues) 按指纹归并前端错误，支持指派、解决与复发追踪。
- [问数据](/track/ask) 用一句中文只读查询埋点指标，不生成 SQL。
- [空间行为](/track/spatial) 在地图上查看聚合热力格或单条带坐标事件。
- [升级指南](/track/upgrade) 了解单基线建库、历史 UV 回填与时间线索引运维。

</div>
