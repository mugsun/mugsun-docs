# 安装与初始化

`@mugsun/track-web` `1.0.0` 是零第三方依赖的自建浏览器埋点 SDK。

只需 `endpoint` 和 `appKey` 两项必填参数，页面浏览、点击、性能与错误即刻开始上报。

服务端须使用独立埋点库 `mugsun_track`，仅支持 **PostgreSQL 或 MySQL 8**。主库用其他产品时，先单独配置兼容的埋点数据源。

## 安装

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

按项目形态选择对应入口：普通页面用主入口，Vue 3 用 `./vue`，需录屏追加 `./replay`，定制运行时用 `./core`。

CI 对 `./core` 与 `./replay` 强制执行 gzip 体积门禁：

| 入口 | 内容 | gzip 门禁 / 实测 |
| --- | --- | --- |
| `@mugsun/track-web` | `createTracker`、非回放插件与 `selfCheck` | 20.16 KB |
| `@mugsun/track-web/vue` | Vue 3 插件、`v-track` 指令、路由模板配对与错误接管 | 约 15 KB |
| `@mugsun/track-web/replay` | 会话回放插件，开启回放后才动态加载 `rrweb` | 门禁 `<= 6 KB`（约 5.5 KB） |
| `@mugsun/track-web/core` | 零 DOM 依赖纯逻辑内核，存储与传输由调用方注入 | 门禁 `≤ 7.68 KB gzip`（实测 7.40 KB） |

## 初始化

先到管理后台「埋点分析 → 接入管理」新建应用拿到 `appKey`。创建成功弹窗里自带可直接复制的接入代码。

### 任意框架

```ts
import { createTracker } from '@mugsun/track-web'

export const tracker = createTracker({
  endpoint: 'https://api.example.com',
  appKey: 'your-app-key',
  release: import.meta.env.VITE_APP_VERSION,
})

tracker.track('order_submit', { amount: 199, channel: 'web' })
```

| 参数 | 说明 |
| --- | --- |
| `endpoint` | 后端根地址。SDK 自动拼接 `/track/collect`，不要写路径；后端挂在 `/api` 前缀下时保留前缀 |
| `appKey` | 应用标识。浏览器里可见，不是机密 |
| `release` | 应用版本号，可选。传入后每条事件自动携带，错误问题单与符号表靠它匹配版本 |

缺少 `endpoint` 或 `appKey` 时，`createTracker` 会直接抛错。

自定义事件名须以字母开头，仅含字母、数字和下划线，最长 64 位。`$` 前缀留给 SDK 内置事件。

### Vue 3

```ts
import { createApp } from 'vue'
import MugsunTrack from '@mugsun/track-web/vue'
import App from './App.vue'
import router from './router'

const app = createApp(App)
app.use(router)
app.use(MugsunTrack, {
  endpoint: 'https://api.example.com',
  appKey: 'your-app-key',
  router,
  release: import.meta.env.VITE_APP_VERSION,
})
app.mount('#app')
```

传入 `router` 后页面访问由路由驱动，`route_path` 记录 `/order/:id` 这类模板以合并统计。

组件里通过 `inject(TRACK_INJECT_KEY)` 或 `this.$track` 获取实例，模板里可直接写指令：

```vue
<template>
  <button v-track:click="'buy_click'">购买</button>
  <div v-track:exposure="{ event: 'banner_view', props: { id: 3 } }">
    活动横幅
  </div>
</template>
```

Vue 插件同时链式包装 `app.config.errorHandler`，把组件错误报成 `$error`，原有处理函数照常执行。

## 识别用户

SDK 为每个浏览器生成匿名 ID，登录前的行为都记在它名下。登录成功后调用 `identify` 绑定业务用户。

```ts
const tracker = createTracker({
  endpoint: 'https://api.example.com',
  appKey: 'your-app-key',
  // 与业务请求携带同一个登录令牌，后端据此裁定用户身份
  headers: () => {
    const token = getAccessToken()
    return token ? { Authorization: token } : {}
  },
})

// 登录成功后
tracker.identify(user.id)

// 退出登录时
tracker.reset()
```

事件归属哪个用户由后端按 `mugsun-boot` 登录令牌裁定，前端单独传入的 `userId` 不算数。

缺少令牌，或令牌用户与 `identify` 传入的不一致时，绑定会被拒绝，事件仍记在匿名访客名下。

页面关闭时通过 `sendBeacon` 发出的批次带不了自定义请求头，同样记为匿名，仍归入同一个匿名 ID。

`reset()` 会清除登录身份、轮换新的匿名 ID 与持久化会话，并一并清除地理超属性 `geo_lon`、`geo_lat` 和 `geo_acc`。

多人共用同一台电脑时，退出登录务必调用 `reset()`，避免下一位用户继承旧身份或旧坐标。

## 常用方法

| 方法 | 作用 |
| --- | --- |
| `track(event, props?)` | 上报自定义事件并返回 `event_id`；未采集或被过滤时返回 `null` |
| `identify(userId)` / `reset()` | 绑定用户 / 清除身份、轮换匿名 ID 与会话并清空地理超属性 |
| `registerSuperProperties(props)` | 注册公共超属性，之后每条事件都会附带 |
| `unregisterSuperProperty(key)` | 移除指定的公共超属性 |
| `timeEvent(name)` / `cancelTimeEvent(name)` | 启动事件计时，下一条同名事件自动带 `duration_ms` / 取消计时 |
| `trackExposure(el, { event, props })` | 元素露出一半且持续 1 秒后上报一次曝光 |
| `trackApiError(payload)` | 手动上报接口失败，见[错误过滤与接口失败](#错误过滤与接口失败) |
| `flush()` / `flushBeacon()` | 立刻冲刷事件队列 / 优先用 `sendBeacon` 冲刷 |
| `optOut()` / `optIn()` / `isOptedOut()` | 停止采集并清空队列 / 恢复采集 / 查询当前退出状态 |
| `getDistinctId()` / `getUserId()` / `getSessionId()` | 读取匿名 ID、当前用户 ID 和会话 ID |
| `selfCheck()` | 运行接入自检，见[接入自检](/track/first-event#接入自检) |
| `destroy()` | 停止采集、清理定时器并卸载全部插件 |

默认队列最多保留 **500 条事件，最长 24 小时**。超量淘汰最早的事件，过期事件会被丢弃。

IndexedDB（IDB）v3 用 `app_key` 和 `seq` 索引保序迁移。受阻时关闭旧标签页。清除站点存储会丢失待发事件。

## 配置项

仅 `endpoint` 和 `appKey` 必填，其余选项均有默认值。

### 基本

| 选项 | 默认值 | 说明 |
| --- | --- | --- |
| `endpoint` | 必填 | 后端服务根地址 |
| `appKey` | 必填 | 应用标识 |
| `release` | 无 | 应用版本号，随每条事件上报 |
| `plugins` | 默认插件 | 传入后会完整替换默认插件集，见[插件](/track/plugins) |
| `headers` | 无 | 附加请求头，支持对象或返回对象的函数 |
| `enabled` | `true` | 设为 `false` 时停用整个 SDK |
| `debug` | `false` | 在浏览器控制台打印 SDK 调试日志 |

### 发送与队列

| 选项 | 默认值 | 说明 |
| --- | --- | --- |
| `batchSize` | `10` | 队列达到该条数即触发发送 |
| `flushInterval` | `5000` | 定时发送间隔，单位毫秒 |
| `maxBatchSize` | `100` | 单次上报请求最多携带的事件条数 |
| `queueCapacity` | `500` | 本地队列上限，超限时丢弃最早事件 |
| `queueMaxAge` | 24 小时 | 队列事件超过该时长自动丢弃，单位毫秒 |
| `retryBaseDelay` | `1000` | 上报失败首次重试等待基数，单位毫秒 |
| `retryMaxDelay` | `30000` | 重试退避等待上限，每次失败翻倍，单位毫秒 |
| `sessionTimeout` | 30 分钟 | 无新活动超过该时长即切分新会话，单位毫秒 |
| `storagePrefix` | `'mst'` | 本地存储键名前缀 |
| `fetchRemoteConfig` | `true` | 启动时是否拉取后台应用配置 |

### 采样与隐私

| 选项 | 默认值 | 说明 |
| --- | --- | --- |
| `sampleRate` | `100` | 采样率（0 到 100），按访客匿名 ID 稳定分桶 |
| `respectDnt` | `true` | 浏览器开启 Do Not Track 时停止采集 |
| `respectGpc` | `false` | 设为 `true` 时，浏览器开启 Global Privacy Control 即停止采集 |
| `maskSelectors` | `[]` | 命中区域跳过自动采集且不录入会话回放 |
| `beforeSend` | 无 | 事件入队前改写属性或返回 `null`/`false` 丢弃 |
| `beforeSendOnError` | `'drop'` | `beforeSend` 抛错时默认丢弃（fail-closed）；设 `'keep'` 发原事件 |
| `ignoreErrors` | 无 | 忽略的错误规则，支持字符串、正则或谓词函数 |
| `skipHandledErrors` | `false` | 设为 `true` 时跳过已处理或预期内的错误 |

### 功能开关

| 选项 | 默认值 | 说明 |
| --- | --- | --- |
| `replayEnabled` | `false` | 会话回放开关，还需注册回放插件 |
| `replaySampleRate` | `10` | 会话回放采样率，0 到 100 |
| `apiMonitorEnabled` | `false` | 接口监控总开关，还需注册 `apiMonitorPlugin` |
| `apiBodyEnabled` | `false` | 是否采集 JSON 接口响应体 |
| `apiBodyMaskEnabled` | `false` | 是否把响应体个人信息字段也脱敏为 `***` |
| `apiBodyMaxBytes` | 1 MB | 超过该字节上限的响应体不采集 |
| `visualRules` | 无 | 圈选规则列表，通常由后台下发 |
| `geoEnabled` | `false` | 精确位置开关，还需注册 `geoPlugin` |

### 和后台配置的关系

SDK 启动时会异步请求一次 `GET {endpoint}/track/config`，把「接入管理」里该应用的开关存进本地缓存。

新拉回的配置在**下次启动**生效，当前会话中途不热更新。代码与后台同时配置时优先级如下：

| 选项 | 最终生效值 |
| --- | --- |
| `sampleRate` | 后台配置优先 |
| `replayEnabled` | 后台配置优先 |
| `replaySampleRate` | 后台配置优先 |
| `enabled` | 任意一侧为关即停用 |
| `maskSelectors` | 代码与后台列表合并去重 |
| 接口监控四个选项 | 代码显式设置优先，未设时用后台配置 |
| `visualRules` | 代码显式设置优先，未设时用后台配置 |
| `geoEnabled` | 代码显式设置优先，未设时用后台配置 |

把 `fetchRemoteConfig` 设为 `false` 只会停止拉新配置，之前已写入本地的缓存仍会在启动时生效。

::: details 常见初始化疑问
- Vue 3 传了 `router` 又自定义 `plugins`：把 `pageviewPlugin({ manual: true })` 加进列表。
- 后台改了采样率或开关没有立刻生效：远端配置写入本地缓存，刷新或下次启动才生效，不在会话中途热切换。
- `identify` 没有关联到登录用户：核对 `headers` 函数是否随请求带上有效登录令牌，无令牌时服务端会拒绝绑定。
:::

## 错误过滤与接口失败

```ts
const tracker = createTracker({
  endpoint: 'https://api.example.com',
  appKey: 'your-app-key',
  beforeSend: (e) => (e.event === 'debug_only' ? null : e),
  ignoreErrors: ['ResizeObserver loop', /^AbortError/],
  skipHandledErrors: true,
})
```

| 选项 | 行为 |
| --- | --- |
| `beforeSend(event)` | 每条业务事件入队前调用。返回 `null`/`false` 丢弃；返回对象时只合并其中的 `props` |
| `beforeSendOnError` | 钩子抛错时默认 `'drop'` 丢弃事件，防未脱敏数据外泄；设 `'keep'` 则发送原事件 |
| `ignoreErrors` | 字符串按错误消息子串匹配，正则按消息测试，函数返回 `true` 即忽略 |
| `skipHandledErrors` | 默认全部上报；设 `true` 后跳过 `HttpError` 以及带 `handled: true`、`expected: true` 的错误 |

`beforeSend` 不作用于会话事件（`$session_start`/`$session_end`）、会话回放和接口响应体。

回放和响应体的遮罩请使用各自的隐私选项，见[隐私与合规](/track/privacy#开启遮罩与过滤)。

错误过滤对 `error` 插件和 Vue 的 `errorHandler` 同时生效；被过滤后原有 `errorHandler` 仍会继续执行。

跳过已处理错误后若仍想统计业务接口失败，可在请求拦截器里手动调用 `trackApiError()`：

```ts
tracker.trackApiError({
  url: '/api/order',
  method: 'POST',
  status: 200,
  bizCode: 40001,
  message: '库存不足',
  durationMs: 132,
})
```

它会上报一条带 `success: false` 和 `source: 'manual'` 的 `api_request` 事件，与[接口监控](/track/plugins#接口监控)统一汇总。

传入的 `url` 同样会先经过敏感参数脱敏，口径见[隐私与合规](/track/privacy#url-敏感参数)。

## 下一步

<div class="ms-cards">

- [第一个事件](/track/first-event) 四步完成接入，验证上报与接入健康。
- [插件](/track/plugins) 了解默认插件、会话回放和接口监控的细节。
- [隐私与合规](/track/privacy) 确认默认脱敏口径和严控遮罩配置。

</div>
