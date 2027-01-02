# 插件

六个默认插件装上即自动采集浏览、点击、曝光与性能错误，满足绝大多数站点的日常分析。

需要排障录屏、监控接口失败、免代码圈选或按坐标看热力时，再按需追加四个可选插件。

## 一览

| 插件 | 默认注册 | 事件 | 采集内容 |
| --- | --- | --- | --- |
| `pageviewPlugin()` | 是 | `$pageview` | 首次打开和每次路由切换 |
| `pageleavePlugin()` | 是 | `$pageleave` | 离开页面时的可见停留时长 |
| `autocapturePlugin()` | 是 | `$click` `form_submit` | 点击和表单提交，从不采集输入值 |
| `exposurePlugin()` | 是 | `$exposure` | 元素露出一半并停留 1 秒 |
| `webVitalsPlugin()` | 是 | `$web_vitals` | 五项核心性能指标与长任务统计 |
| `errorPlugin()` | 是 | `$error` | 脚本错误、资源加载失败与未处理的 Promise 拒绝 |
| `apiMonitorPlugin()` | 否 | `api_request` | 接口请求的方法、地址、状态码、耗时与可选响应体 |
| `replayPlugin()` | 否 | 回放分块 | 页面 DOM 变化过程，在管理后台重放 |
| `visualTrack()` | 否 | 规则里定的事件名 | 命中管理后台圈选规则的元素点击 |
| `geoPlugin()` | 否 | 不单独发事件 | 精确位置超属性，附在后续每条事件上 |

## 注册插件

传入 `plugins` 会完整替换默认插件集。想在默认基础上追加，先展开 `defaultPlugins()`：

```ts
import {
  createTracker,
  defaultPlugins,
  apiMonitorPlugin,
  visualTrack,
  geoPlugin,
} from '@mugsun/track-web'
import { replayPlugin } from '@mugsun/track-web/replay'

const tracker = createTracker({
  endpoint: 'https://api.example.com',
  appKey: 'your-app-key',
  plugins: [
    ...defaultPlugins(),
    apiMonitorPlugin(),
    visualTrack(),
    geoPlugin(),
    replayPlugin(),
  ],
})
```

注册只是安装插件。回放、接口监控和精确位置还各自受「接入管理」里的开关控制，开关关闭时插件不工作。

Vue 传入 `router` 且自定义 `plugins` 时，请写 `pageviewPlugin({ manual: true })`。

### 生产推荐预设

线上业务常需要错误上下文回放与接口监控，同时遮住敏感区域与个人字段，可直接套用下面配置：

```ts
import {
  createTracker,
  defaultPlugins,
  apiMonitorPlugin,
} from '@mugsun/track-web'
import { replayPlugin } from '@mugsun/track-web/replay'

export const tracker = createTracker({
  endpoint: 'https://api.example.com',
  appKey: 'your-app-key',
  release: import.meta.env.VITE_APP_VERSION,
  // 响应体里的手机号、邮箱与证件号自动脱敏
  apiBodyMaskEnabled: true,
  // 命中区域既不自动采集点击，也整块不录入回放
  maskSelectors: ['.user-card', '#id-number'],
  plugins: [
    ...defaultPlugins(),
    apiMonitorPlugin(),
    // 1.0.0 默认 maskAllInputs: true；按需再加页面文字遮罩
    replayPlugin({
      maskAllInputs: true,
      maskTextSelector: '.sensitive-panel',
    }),
  ],
})
```

```html
<!-- 局部敏感卡片直接加属性，无需维护全局选择器 -->
<section data-track-mask>实名证件与结算账户信息</section>
```

将「回放采样率」设为 `0` 后，仅错误可触发回放上传。较早的操作可能已移出缓冲。

回放默认最多缓冲 **5 分钟或 10 MB**，以先达到的上限为准。关页时回放尾部超出 **44 KB** 的部分会被丢弃。

## 默认插件

### 页面访问和停留

首次打开页面发一条 `$pageview`。之后每次换页，先给上一页补 `$pageleave`，再发新页 `$pageview`。

路径或 hash 变化才算换页，仅改查询参数不算。切后台或关闭页面时也发 `$pageleave`，`duration_ms` 只计页面可见时长。

### 点击和表单

点击链接、按钮或带 `data-track-click` 的元素发 `$click`，提交表单发 `form_submit`。

| 事件 | 属性 | 说明 |
| --- | --- | --- |
| `$click` | `tag` `element_id` `element_class` `element_text` `href` | 文本最多 64 字符，链接里的敏感参数先脱敏 |
| `form_submit` | `form_id` `form_name` `form_action` `form_method` | 提交地址只保留路径 |

输入框和文本域的值从不采集。密码框、带 `data-track-mask` 的元素以及 `maskSelectors` 命中区域连点击也不记。

### 曝光

元素有一半以上进入视口且持续满 1 秒计一次有效曝光。同一会话里同元素同参数只报一次，列表滚动不重复计数。

Vue 里用 `v-track:exposure` 指令，其他框架调用 `trackExposure()`；不传事件名时默认上报 `$exposure`。

### 性能指标

页面首次切到后台或关闭时，逐项上报采到的指标。每项指标一条 `$web_vitals`，属性是 `metric` 和 `value`。

| `metric` | 指标 | 单位与口径 |
| --- | --- | --- |
| `lcp` | 最大内容绘制 | 毫秒，取整 |
| `inp` | 交互到下一次绘制 | 毫秒，以耗时最长的交互近似 |
| `cls` | 累计布局偏移 | 千分制整数（`0.25` 报 `250`），对齐服务端直方图 |
| `fcp` | 首次内容绘制 | 毫秒，取整 |
| `ttfb` | 首字节时间 | 毫秒，取整 |

`1.0.0` 将 CLS 乘以 1000 取整后上报（例如 `0.25` 上报为 `250`），与后端直方图桶界和[性能分析](/track/perf-errors)一致。

长任务统计附在首条指标事件上，属性名是 `longtask_count` 和 `longtask_total_ms`。

### 错误

每条 `$error` 带 `error_type` 标明错误来源：

| `error_type` | 来源 |
| --- | --- |
| `js` | 未捕获的脚本运行时错误 |
| `resource` | 图片、脚本、样式等资源加载失败 |
| `promise` | 未处理的 Promise 拒绝 |
| `vue` | Vue 组件内错误，由 Vue 插件上报 |

堆栈最多保留 4096 字符，并自动去掉堆栈帧 URL 的查询串和 hash，防止令牌或签名外泄。

`error_fingerprint` 由错误消息与堆栈首帧脚本地址算出（不含行列号），[错误问题单](/track/error-issues)按它归并。

计算指纹前已剥离脚本 URL 查询参数，避免动态签名参数把同一个错误拆成多条问题单。

## 会话回放

回放基于 `rrweb` 录制 DOM 变化，在「埋点分析 → 会话回放」播放。回放启用后才动态加载 `rrweb`，不占首屏体积。

以下三个条件同时满足才开始录制：

- 已从 `@mugsun/track-web/replay` 注册 `replayPlugin()`。
- 应用在「接入管理」打开了「会话回放」。
- 当前访客被主采样抽中，且未调用 `optOut()`。

::: warning 页面文字默认不遮罩
`1.0.0` 默认遮罩全部输入框（`maskAllInputs: true`），但页面正文仍按原文录制。

页面展示个人信息时，请按[隐私与合规](/track/privacy#开启遮罩与过滤)配置 `maskTextSelector` 或 `data-track-mask`。
:::

### 录了不一定上传

录制先写入内存环形缓冲（默认保留最近 5 分钟、上限 10 MB）。是否上传取决于应用的「回放采样率」：

| 情况 | 结果 |
| --- | --- |
| 会话命中回放采样率 | 每 5 秒或每攒满 50 条录制事件上传一块 |
| 未命中，但会话里触发 `$error` | 立刻强制上传，缓冲区里出错前的过程也一并上传 |
| 未命中，且全程无错 | 不上传，缓冲区随会话结束丢弃 |

把回放采样率设为 0，即可只上传发生过前端错误的会话。

### 页面关闭时

页面切到后台（切标签页、锁屏、切应用）时，缓冲剩余数据先压缩，再经 `sendBeacon` 或 `fetch keepalive` 发走。

页面真正关闭（`pagehide`）时来不及压缩，尾部数据按单块不超过 32 KB、总计不超过 44 KB 的明文发出，超出丢弃。

浏览器为卸载请求总共只留约 64 KB 额度，普通事件收尾也要占用，所以回放只占其中 44 KB。

遇到缺块时，播放器尝试从下一个全量快照恢复。默认每 3 分钟生成一次快照。若后续快照也丢失，缺口可能更长。

播放器顶部会提示缺失块数；开头缺块提示「回放缺少首屏快照」，缺块后无后续快照则提示「后续录制不完整」。

### 选项和遮罩

| 选项 | 默认值 | 说明 |
| --- | --- | --- |
| `maskAllInputs` | `true` | 默认将全部输入框值录成 `***`；仅在确实需要原文时显式传 `false` |
| `maskTextSelector` | 无 | 命中元素的页面文本显示为 `*`；传 `'*'` 遮罩全页正文，传 `false` 等价不传 |
| `checkoutEveryNms` | `180000` | 全量快照间隔（毫秒），默认 3 分钟；传 `false` 关闭 |
| `chunkIntervalMs` | `5000` | 定时切块上传间隔，单位毫秒 |
| `eventsPerChunk` | `50` | 攒够多少条录制事件即切块上传 |
| `bufferMaxAge` | 5 分钟 | 内存环形缓冲保留时长，单位毫秒 |
| `bufferMaxBytes` | 10 MB | 内存环形缓冲字节上限 |
| `maxRetries` | `3` | 单块上传失败后的指数退避重试次数 |

无论 `maskAllInputs` 取何值，以下元素始终整块屏蔽不录：

- 密码框（`input[type="password"]`）。
- 带 `data-track-mask` 的元素，以及本地和远端合并后的 `maskSelectors` 命中区域。
- 银行卡字段（`autocomplete` 以 `cc-` 开头的输入框）。
- 一次性验证码字段（`autocomplete="one-time-code"`）。
- `canvas` 画面（`recordCanvas` 固定关闭）。

下图是开启页面文字遮罩后录制的回放：正文全部显示为星号，页面结构与操作轨迹仍清晰可见。

![打开文字遮罩后的会话回放，文字是星号，搜索框里的占位提示还是原文](/screenshots/track/track-replay-masked.png)

`maskTextSelector` 只遮罩元素正文，`placeholder`、`title` 等属性仍原样录制，因此图里搜索框占位提示可见。

如果元素属性里含有敏感信息，直接给该元素加 `data-track-mask`，整块节点都不会进入录制。

::: details 回放与插件常见排查
- 关闭页丢尾块：`pagehide` 明文预算上限 44 KB，超额丢弃，播放器会跳到下一全量快照。
- 画布内容空白：`recordCanvas` 固定关闭，页面里的图表或签名 `canvas` 不会录入回放。
- 占位提示仍可见：`maskTextSelector` 只遮元素正文，属性敏感请改加 `data-track-mask`。
- 停用或配额满：接入健康报 `STORAGE_FULL` 时停止收块，见[会话回放](/track/replay)。
- Vue 重复发 PV：传了 `router` 又自定义 `plugins` 时，须用 `pageviewPlugin({ manual: true })`。
:::

## 接口监控

`apiMonitorPlugin()` 包装 `fetch` 和 XHR，为每次请求发 `api_request`（跳过 `/track/*`）。

| 属性 | 含义 |
| --- | --- |
| `url` | 完整请求地址，敏感参数值已脱敏为 `***`，见[隐私与合规](/track/privacy#url-敏感参数) |
| `method` | 请求方法（大写） |
| `status` | HTTP 状态码；网络失败时为 0，原因写在 `error_message` |
| `duration_ms` | 请求耗时，单位毫秒 |
| `success` | 状态码在 200 到 399 之间为 `true` |
| `response_size` | 响应体字节大小 |
| `body_ref` | 采到的响应体关联编号（即事件 `event_id`） |
| `body_skipped` | 未采集响应体的原因 |

### 开关

| 开关 | 默认 | 作用 |
| --- | --- | --- |
| `apiMonitorEnabled` | 关 | 总开关；关闭时不包装 `fetch` 和 XHR |
| `apiBodyEnabled` | 关 | 采集 JSON 响应体，走独立通道 `/track/api-body`，不占事件队列 |
| `apiBodyMaskEnabled` | 关 | 是否将个人信息字段脱敏为 `***`；凭证类键不论开关始终脱敏 |
| `apiBodyMaxBytes` | 1 MB | 响应体超过该字节上限时跳过采集 |

前三个开关对应应用表单里的「接口监控」「响应体采集」和「响应体脱敏」。代码里显式设置的值优先于后台配置。

### 哪些响应体不采集

开启响应体采集后，以下情况仍不采集响应体，事件元数据照常上报并在 `body_skipped` 标明原因：

| `body_skipped` | 情况 |
| --- | --- |
| `size` | 响应体大小超过 `apiBodyMaxBytes` |
| `credential` | 命中凭证接口硬屏蔽，如登录、取令牌或发验证码 |
| `unparsable` | 声明为 JSON 但无法解析，无法安全脱敏 |

`Content-Type` 不含 `json` 的响应（如 HTML、SSE、文件下载）直接静默跳过，不会克隆读体。

### 凭证接口怎么判定

请求路径先做 URL 解码并转小写，命中下表任一规则即硬屏蔽响应体，无法关闭：

| 规则 | 关键词 | 命中示例 |
| --- | --- | --- |
| 路径包含片段 | `/auth/login` `/auth/refresh` `/oauth/token` `/auth/social` `/register` `/signup` `/sign-up` `/password` `/forgot` `/reset-password` `/change-password` `/captcha` `/mfa` `/2fa` `/totp` `/verify-code` `/verification-code` | `/api/auth/login` |
| 路径整段匹配 | `login` `signin` `sign-in` `logout` `token` `sso` `cas` | `/api/login` `/login.do` |
| 路径包含子串 | `captcha` `verifycode` `verificationcode` | `/getCaptcha` `/user/verifyCode` |
| 按非字母切词命中 | `sms` `otp` `sendcode` `getcode` `checkcode` | `/api/sms/send` `/user/getCode` |
| 动词紧接验证码词 | `send` `get` `resend` `check` `verify` `validate` 接 `sms` `otp` `smscode` `mobilecode` `phonecode` `emailcode` `msgcode` | `/sendSms` `/getSmsCode` |
| 令牌获取或刷新 | `get` `refresh` `renew` `issue` `exchange` + 可选中间词 + `token`；或 `token` + `exchange`/`refresh` | `/getToken` `/refresh-token` `/tokenExchange` |

`/monitor/loginLog/list`、`/tokens/stats` 和 `/smsTemplate/list` 这类业务路径不会误中。

规则宁可多拦：`/getTokenList`、`/passwordPolicy/list` 也会被拦下，代价只是少采一次响应体。

如果某个自定义接口返回令牌却未命中上述命名，请关闭 `apiBodyEnabled`。

## 圈选

圈选用于不改前端代码新增点击埋点：在页面选中元素并命名事件，确认后由后台下发规则。页面需先注册 `visualTrack()`。

<div class="ms-steps">

### 进入圈选

到「接入管理 → 圈选规则」选应用点「进入圈选」，输入目标页面地址。

后台签发 30 分钟有效令牌并在新窗口打开该页面；刷新页面会使令牌失效，需重新进入。

### 点选元素

页面进入圈选模式，悬停高亮元素；点击目标元素填写事件名提交为草稿，按 Esc 退出。

### 确认规则

草稿回传到后台草稿栏。确认后变为正式规则随 `/track/config` 下发；丢弃则不生效。

</div>

![在页面里圈选元素，选中的按钮被高亮](/screenshots/track/track-visual-inspect.png)

规则生效后，命中点击按规则事件名上报，附带 `vs_selector` 和 `element_text` 两个属性。

没有启用规则时插件不挂载任何事件监听，屏蔽区域内的点击也不会触发圈选规则。

## 精确位置

应用开启「精确位置」并注册 `geoPlugin()` 后，每次会话最多向浏览器请求一次定位授权。

用户同意后，SDK 将 `geo_lon`、`geo_lat` 和 `geo_acc` 写入超属性，经纬度保留 4 位小数（约 11 米精度）。

用户拒绝或定位失败时会清除旧的地理超属性，且本会话不再弹窗；登出调用 `reset()` 也会一并清除。

[空间行为](/track/spatial)页展示的就是这组坐标。

## 下一步

<div class="ms-cards">

- [隐私与合规](/track/privacy) 了解默认脱敏口径与严格遮罩预设。
- [配置项](/track/install#配置项) 查看全部 SDK 选项和默认值。
- [错误问题单](/track/error-issues) 按指纹归并前端错误并跟进处理。

</div>
