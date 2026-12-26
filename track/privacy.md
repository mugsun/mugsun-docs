# 隐私与合规

本页用源码实证说明 `@mugsun/track-web` `1.0.0` 的真实采集边界：哪些保护零配置生效、哪些内容硬屏蔽、哪些场景需加配收紧。

全部数据只发往 `endpoint` 指向的自建后端，不经过任何第三方 SaaS。

::: danger 先告知，再采集
《个人信息保护法》要求在隐私政策里告知采集范围、用途和保存期限；涉及证件号、银行卡号、行踪轨迹时还须取得单独同意。

这是接入方的法定义务。SDK 默认开启采集不代表用户已同意，请以公司法务意见为准。
:::

<TrackPipelineDiagram />

## 默认行为

`1.0.0` 默认尊重 DNT、遮罩回放输入框（`maskAllInputs: true`）、脱敏 URL 与响应体凭证键。

页面正文回放默认按原文录、响应体个人信息默认不遮且错误全部上报；含个人信息页面请按[开启遮罩与过滤](#开启遮罩与过滤)收紧。

| 项目 | 默认行为 |
| --- | --- |
| Do Not Track | 尊重（`respectDnt: true`），浏览器开启即停采 |
| Global Privacy Control | 默认忽略；适用地区需退出保护时设 `respectGpc: true` |
| 用户退出 | 调用 `optOut()` 立刻停采停录并清空本地队列；`optIn()` 恢复 |
| 登出重置 | `reset()` 清除登录身份、换匿名 ID 与会话，并清掉地理超属性 |
| 自动采集输入 | `$click` 和 `form_submit` 从不读取输入框或文本域的值 |
| 会话回放 | 默认关；开启后输入框默认遮罩（`maskAllInputs: true`），正文默认原文 |
| 接口响应体 | 默认关；开启后凭证键始终换 `***`，个人信息字段需开 `apiBodyMaskEnabled` |
| 错误与自定义事件 | 默认全部上报，可用 `ignoreErrors`、`skipHandledErrors`、`beforeSend` 过滤 |

### 取得同意之前

在用户同意隐私政策之前，有三种控制方式：

- 推迟调用 `createTracker()`，等用户同意后再初始化。
- 先初始化并立刻调用 `optOut()`，同意后再调 `optIn()`；退出状态持久化在本地，刷新不丢。
- 如果只是不录屏、不采响应体，不注册 `replayPlugin()` 且不开 `apiBodyEnabled` 即可。

::: details 上线前 30 秒隐私自检命令
在浏览器控制台运行下面命令，重点核对 `consent`、`privacy` 与 `replay` 三行是否无告警：

```ts
const { items } = await tracker.selfCheck()
console.table(items.filter((x) => ['consent', 'privacy', 'replay'].includes(x.id)))
```
:::

### 始终不采集的内容

以下内容内置硬屏蔽，没有任何开关可以放开：

- 密码框（`input[type="password"]`）：自动采集与回放均不触碰。
- 带 `data-track-mask` 的元素，以及 `maskSelectors` 命中的整块区域。
- 回放里的银行卡（`autocomplete^="cc-"`）与一次性验证码（`autocomplete="one-time-code"`）输入框。
- 回放里的 `canvas` 画面。
- 登录、取令牌、发验证码等凭证接口的响应体，判定规则见[插件](/track/plugins#接口监控)。

## URL 敏感参数

SDK 上报的所有地址都会先脱敏敏感参数值，普通业务参数保留：

```text
/api/order?id=42&token=abc      →   /api/order?id=42&token=***
/cb#access_token=abc            →   /cb#access_token=***
/#/login?code=abc               →   /#/login?code=***
```

以下六类来源全部经过同一套 URL 脱敏：

| 来源 | 属性 |
| --- | --- |
| 接口监控 | `api_request` 的 `url`（含手动 `trackApiError`） |
| 公共属性 | `referrer` |
| 自动采集 | 链接的 `href` |
| 错误 | `resource_url` 和 `filename`（堆栈帧 URL 另剥离查询串与 hash） |
| 回放页面地址 | 每次 Meta 快照记录的 `location.href` |
| 回放 DOM 属性 | `href` `src` `srcset` `imagesrcset` `action` `xlink:href` `formaction` `poster` `data` |

`url_path` 只取路径部分，本来就不含查询参数和 hash。

### 哪些键会被遮

凭证键在 URL 和 JSON 响应体里都会被替换成 `***`：

```text
token  access_token  refresh_token  id_token  authorization  auth  jwt
api_key  apikey  x-api-key  secret  client_secret  private_key  access_key  secret_key
password  passwd  pwd  cookie  set-cookie  session  session_id  jsessionid
x-amz-signature  x-amz-security-token  x-goog-signature
```

下面这组键只在 URL 里脱敏（含云存储预签名参数）；响应体里常是业务字段，所以保留原值：

```text
code  sign  signature  ticket  otp
sig  q-signature  x-oss-signature  x-oss-security-token  x-cos-security-token
```

键名比对忽略大小写、`_` 和 `-`，因此 `accessToken` 与 `Refresh-Token` 都会命中。

归一后要求精确相等，`tokenCount` 和 `sessionTimeout` 不会被误伤。

### 查询参数以外的位置

| 位置 | 处理 |
| --- | --- |
| hash 参数 | 与查询参数同样脱敏，覆盖 OAuth 隐式流与 hash 路由 |
| 路径参数 | `;jsessionid=…` 替换为 `;jsessionid=***` |
| 地址内 userinfo | `https://user:pass@host/` 里的 `user:pass` 替换为 `***` |
| `srcset` 候选列表 | 逐个候选脱敏 URL 并保留倍率描述符，`data:` 候选跳过 |

协议、主机和路径其余部分逐字保留，相对地址同样生效。

### 遮不到的地方

以下位置不在 URL 脱敏范围内：

- 样式里的 CSS `url()`。
- 自定义 `data-*` 属性。
- `iframe` 的 `srcdoc` 和 `meta` 的 `content`。
- 页面正文里直接渲染出来的地址。
- 嵌在路径段里的令牌，如 `/reset/<token>`。
- 用户名或密码里含反斜杠的地址，以及缺 `//` 的 `https:u:p@h`。

这些位置可能含敏感信息时，给元素加 `data-track-mask`，让回放整块跳过。

`data-track-mask` 须在录制启动或节点插入时就已经存在；事后再加遮不住已经录下的快照。

## 响应体中的凭证字段

开启响应体采集后，JSON 里凭证键的值始终替换为 `***`，不受 `apiBodyMaskEnabled` 开关影响。

| 类别 | 键 | 什么时候遮 |
| --- | --- | --- |
| 凭证 | 上述第一组清单，如 `token` `password` `cookie` `session` | 始终 |
| 个人信息 | `phone` `mobile` `email` `idcard` `id_card` `bankcard` `bank_card` | 开启 `apiBodyMaskEnabled: true` 时 |
| 业务字段 | `code` `sign` `signature` `ticket` `otp` | 默认不遮 |

`code` 和 `ticket` 呈 JWT 形态，或长度 >= 16 且含字母数字（豁免大写下划线码）时也会替换：

```text
{"code":0,"msg":"ok","data":{"sign":true,"ticket":1}}   →   原样上传
{"code":"E1001"}                                         →   原样上传
{"code":"INVALID_PARAMETER_VALUE"}                       →   原样上传
{"code":"SplxlOBeZQQYbYS6WxSbIA"}                        →   {"code":"***"}
```

| 情况 | 处理 |
| --- | --- |
| JSON 嵌套超过 8 层 | 超深子树整体替换为 `***`，绝不原样放行 |
| 响应不是 JSON | 直接跳过，涵盖 HTML、纯文本、SSE 与二进制 |
| 声明是 JSON 但解析失败 | 丢弃响应体，事件标记 `body_skipped: 'unparsable'` |

自定义键名里的令牌（如 `sessionKey`、`userToken`）不在默认清单内。此类字段较多时请关闭 `apiBodyEnabled`。

## 开启遮罩与过滤

URL 凭证脱敏、响应体凭证脱敏和回放输入遮罩（`maskAllInputs: true`）默认生效。需要遮正文或个人字段时按需加配：

```ts
import { createTracker, defaultPlugins, apiMonitorPlugin } from '@mugsun/track-web'
import { replayPlugin } from '@mugsun/track-web/replay'

const tracker = createTracker({
  endpoint: 'https://api.example.com',
  appKey: 'your-app-key',
  // 响应体里的手机号、邮箱、证件号、银行卡号也换成 ***
  apiBodyMaskEnabled: true,
  // 这些区域跳过自动采集且不录入回放
  maskSelectors: ['.user-card', '#id-number'],
  // 业务事件入队前改写属性或返回 null 丢弃
  beforeSend: (e) => {
    if (e.props?.phone) e.props.phone = '***'
    return e
  },
  plugins: [
    ...defaultPlugins(),
    apiMonitorPlugin(),
    // 遮住全页正文；输入框默认已遮罩（maskAllInputs 默认 true）
    replayPlugin({ maskTextSelector: '*', maskAllInputs: true }),
  ],
})
```

| 想做的事 | 用什么 |
| --- | --- |
| 回放里遮掉页面正文 | `maskTextSelector`：传 `'*'` 全遮或传 `.user-info` 局部遮；属性文字见[选项和遮罩](/track/plugins#选项和遮罩) |
| 回放里控制输入框遮罩 | `maskAllInputs` 默认 `true`（全遮）；仅需录原文时显式传 `false` |
| 整块区域跳过采集与回放 | 元素加 `data-track-mask`，或把选择器加入 `maskSelectors` |
| 响应体脱敏个人信息 | 设 `apiBodyMaskEnabled: true`，或在后台打开「响应体脱敏」 |
| 跳过已处理或预期错误 | `skipHandledErrors: true` |
| 改写或丢弃特定业务事件 | `beforeSend`（抛错默认丢弃事件） |

`beforeSend` 不管会话事件、回放和响应体；后两者请用表内对应选项。跳过的接口错误如需补报见[错误过滤与接口失败](/track/install#错误过滤与接口失败)。

```html
<!-- 该区域不录入回放，里面的点击也不自动采集 -->
<div data-track-mask>身份证号：…</div>
```

## 严格遮罩预设 {#strict-masking}

需要全量遮罩回放正文、输入内容以及响应体个人信息字段时，可直接采用以下最小配置：

```ts
import { createTracker, defaultPlugins } from '@mugsun/track-web'
import { replayPlugin } from '@mugsun/track-web/replay'

const tracker = createTracker({
  endpoint: 'https://api.example.com',
  appKey: 'your-app-key',
  // 响应体里的手机号、邮箱、证件号换成 ***
  apiBodyMaskEnabled: true,
  plugins: [
    ...defaultPlugins(),
    // 遮住全部页面正文；maskAllInputs 在 1.0.0 默认即为 true
    replayPlugin({ maskTextSelector: '*', maskAllInputs: true }),
  ],
})
```

同时核对后台应用表单里的「响应体脱敏」开关：代码未显式设置 `apiBodyMaskEnabled` 时，SDK 下次启动按后台配置执行。

若要一并跳过已处理业务错误，再加 `skipHandledErrors: true`。

![开启文字与输入遮罩后的会话回放界面，页面正文显示为星号](/screenshots/track/track-replay-masked.png)

## 查看权限与保留期

回放和响应体比普通事件更敏感，各自拥有独立的查看权限与保留期：

| 数据 | 查看权限 | 保留期 |
| --- | --- | --- |
| 普通事件 | 各分析页对应查看权限 | 「数据保留期」，默认 90 天 |
| 会话回放 | `sys:track-replay:view` | 「回放保留期」，默认 14 天 |
| 接口响应体 | `sys:track-user:view-body` | 「响应体保留期」，默认 7 天 |

保留期在应用表单里按应用配置。每次查看回放或响应体都会记录操作日志，便于事后审计。

## 合规建议

- 在隐私政策中写明采集范围与保留期，并提供调用 `optOut()` 的退出入口。
- 含个人信息的卡片或表单块加 `data-track-mask` 或配进 `maskSelectors`。
- 开启响应体采集前先评估必要性；可能含个人信息时务必打开 `apiBodyMaskEnabled`。
- 错误消息里可能带手机号、订单号或后端异常文本，必要时在 `beforeSend` 里清洗。
- 登出或切换账号务必调用 `reset()`，避免沿用前一位用户的匿名 ID、会话或精确坐标。
- 回放与响应体查看权限按最小权限分配，保留期尽量设短。

<div class="ms-cards">

- [插件](/track/plugins) 了解凭证接口判定规则和各插件采集细节。
- [安全清单](/boot/security-checklist) 上线前逐项核对的后端安全配置。

</div>
