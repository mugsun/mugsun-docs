# 性能分析与错误监控

想定位哪个页面加载慢、交互卡顿，或把线上压缩后的报错堆栈还原回源码行号，都在这两页完成。

「性能分析」用五项真实用户指标评估页面体验；「错误监控」按指纹归并前端报错并统计影响会话。

两个页面都在「埋点分析」菜单下，进页面先选应用和时间范围。

![性能分析页，上面是五张指标卡和阈值说明，下面是分位明细表](/readme/track-perf.png)

## 性能指标和评级

指标由 SDK 的性能插件采集，页面第一次切到后台或关闭时上报，每项指标一条。采集方式见[插件](/track/plugins#性能指标)。

| 指标 | 含义 | 良好 | 差 |
| --- | --- | --- | --- |
| LCP | 最大内容绘制 | 不超过 2500 毫秒 | 超过 4000 毫秒 |
| INP | 交互到下一次绘制 | 不超过 200 毫秒 | 超过 500 毫秒 |
| CLS | 累积布局偏移 | 不超过 0.1 | 超过 0.25 |
| FCP | 首次内容绘制 | 不超过 1800 毫秒 | 超过 3000 毫秒 |
| TTFB | 首字节时间 | 不超过 800 毫秒 | 超过 1800 毫秒 |

评级看 P75，也就是四分之三的样本不超过的那个值。P75 落在两条线之间时评为「待改进」。

指标卡上的大数字是 P75，旁边是评级，下面是样本数。样本数是时间范围内收到这项指标的条数。

「分位明细」表列出每项指标的样本数、均值和三个分位数。P75 和 P95 按同一套线标颜色。

### 只看一个页面

在筛选框里填路由模板，按回车或点「查询」，只统计这个页面的样本。

要填完整的路由模板，比如 `/order/:id`。页面没有路由模板时填实际路径。

### 数值是估算的

分位数和均值不是逐条样本算出来的。后端把样本按下面的分界点分组计数，再在组内按比例估算。

| 指标 | 分界点 |
| --- | --- |
| CLS（SDK 按千分制上报，见下文） | 0.01 0.025 0.05 0.1 0.25 0.5 1（对应上报值 10 到 1000） |
| 其余四项，单位毫秒 | 100 250 500 1000 2500 5000 10000 30000 |

`@mugsun/track-web` `1.0.0` 将 CLS 乘以 1000 取整上报，例如 `0.1` 报 `100`、`0.25` 报 `250`。

管理后台展示时自动除以 1000 还原；直接调用 `/system/track/vitals` 时需自行除以 1000。

样本少的时候偏差大。只有一个 1200 毫秒的样本时，P75 显示成 `2125ms`。

超过最后一个分界点的样本按这个分界点算。所以毫秒指标最大显示 `30000ms`，CLS 最大显示 `1.000`。

## 错误监控

列表每个错误指纹一行，按最近发生的时间从新到旧排。指纹怎么算见[插件](/track/plugins#错误)。

| 列 | 说明 |
| --- | --- |
| 错误摘要 | 这一组里最近发生的那条错误的信息 |
| 次数 | 时间范围内这一组错误的条数 |
| 影响会话 | 出现过这一组错误的会话数 |
| 首次发生 | 时间范围内第一次收到的时间，不是历史上的第一次 |
| 最近发生 | 时间范围内最后一次收到的时间 |

点一行的查看按钮打开「错误详情」。上面是指纹、总次数和影响会话数，下面是这一组的每一条错误，新的在前。

![错误详情，展开的一条错误里有页面、会话、堆栈和上下文](/screenshots/track/track-error.png)

展开一条错误能看到这些内容：

| 项 | 说明 |
| --- | --- |
| 页面 | 出错时的页面路径和路由模板 |
| Release | 上报这条错误的应用版本，初始化 SDK 时用 `release` 设置 |
| 会话 | 会话 ID 和访客的匿名 ID |
| 会话回放 | 这个会话有录制时出现「回放」，点开直接播放 |
| 事件ID | 这条错误事件的 ID |
| 堆栈 | 上报上来的原始堆栈 |
| 还原 | 「还原堆栈」按钮，只有带 Release 的错误才有 |
| 上下文 | 这条错误事件的全部属性 |

要把错误交给人跟进、标记已解决，用[错误问题单](/track/error-issues)。

## 还原堆栈

线上的脚本经过压缩混淆，堆栈里的行列号对不上源码。按下面步骤 10 分钟即可接通符号表还原。

<div class="ms-steps">

### 构建隐藏符号表并传 `release`

在 Vite 设 `build.sourcemap: 'hidden'`，生成 `.map` 且不在 JS 末尾加映射注释，防源码泄露。

```ts
// vite.config.ts
import { defineConfig } from 'vite'

export default defineConfig({
  build: { sourcemap: 'hidden' },
})
```

初始化 SDK 时传入与本次发版一致的 `release`，详见[安装与初始化](/track/install#配置项)：

```ts
import { createTracker } from '@mugsun/track-web'

createTracker({
  endpoint: 'https://api.example.com',
  appKey: 'ak_your_app',
  release: import.meta.env.VITE_APP_VERSION, // 例如 1.0.0
})
```

### 上传 `.map` 文件且不发布到公网

构建完成后在「接入管理 → 符号表」手工上传，或在 CI 中调用 `POST /system/track/sourcemap/upload` 批量上传：

```bash
curl -X POST "https://api.example.com/system/track/sourcemap/upload" \
  -H "Authorization: <your-token>" \
  -F "file=@dist/assets/index-8f3a.js.map" \
  -F "appKey=ak_your_app" \
  -F "appRelease=1.0.0"
```

表单字段为 `file`、`appKey` 与 `appRelease`，需 `sys:track-app:edit`；传完删除发布目录 `.map`。

### 在错误详情里点「还原堆栈」

展开一条带 `Release` 的错误，点「还原」一行的按钮。页面拉取对应 `.map` 并在浏览器内换算，高亮展示原始源文件路径和行列号。

</div>

符号表按文件名匹配：堆栈里是 `index-8f3a.js`，就会在同一个 `appRelease` 下找 `index-8f3a.js.map`。

换算在浏览器里做，页面会下载用到的符号表。一个 Release 最多取 100 个符号表文件来匹配。

还原不出来时，按钮的位置会显示原因：

| 提示 | 原因 |
| --- | --- |
| 该 Release 尚未上传符号表，上传符号表后可还原 | 这个应用的这个 Release 下没有符号表 |
| 堆栈帧未匹配到该 Release 的符号表文件 | 文件名对不上，或者符号表里查不到这个位置 |

::: details 符号表还原与错误告警常见排查
- 看不到「还原堆栈」按钮：SDK 初始化时未传 `release`，该条错误不带版本号，须补传 `release` 重新发版。
- 提示未匹配到符号表：核对上传时的 `appRelease` 是否与 SDK `release` 完全一致，以及文件名是否严格等于脚本名加 `.map`。
- 上传失败：仅收 20 MB 内含 `mappings` 的 `.map` JSON，Release 与文件名仅限字母、数字和 `.` `-` `_`。
- 开启告警却收不到站内信：确认本租户存在角色编码为 `admin` 且状态正常的启用用户，同时检查 Redis 是否正常连接。
:::

## 错误告警

应用打开「错误告警」后，后端每收到一条带指纹的错误就按两条规则判断，命中就发站内信。

| 规则 | 什么时候发 |
| --- | --- |
| 新错误 | 一个指纹第一次出现时发一次，之后 7 天内不再按这条规则发 |
| 高频错误 | 同一个指纹 10 分钟内的次数达到「告警阈值」时发一次，这 10 分钟内不再发 |

告警阈值可填 1 到 1000，默认 10。开关和阈值在应用的编辑表单里，见[接入管理](/track/apps#应用管理)。

低流量内部系统建议设为 3 到 5，常规站点保持 10，高流量公开站点可调至 30 到 100。

两条规则各判各的。阈值设成 1 时，一个新指纹的第一条错误会同时触发两条规则，发出两封站内信。

站内信的标题是「埋点错误告警」。正文写明应用、错误指纹和命中的规则，并带错误监控页的链接。正文里的时间是 UTC。

收件人是应用所属租户里，角色编码为 `admin` 的角色下状态正常的用户。没有这样的用户时不发。

告警只发站内信。判断或发送失败只记日志，不影响错误入库。站内信在哪里看见[站内信与公告](/boot/features/message)。

## 数据多久更新

性能分析的结果在后端缓存 45 秒。错误列表和错误详情每次都查库，不缓存。

时间范围按后端收到事件的时间算，和[数据概览](/track/overview#数据多久更新)一样。

## 权限

| 权限 | 能做什么 |
| --- | --- |
| `sys:track-perf:list` | 打开性能分析 |
| `sys:track-error:list` | 打开错误监控、查看详情并还原堆栈（含只读查询和读取符号表） |
| `sys:track-app:edit` | 在接入管理上传和删除符号表 |
| `sys:track-replay:list` `sys:track-replay:view` | 在错误详情里看到会话回放入口并播放，两个都要有 |
| `sys:track-app:list` | 加载页面顶部的应用下拉 |

只能看到本租户的应用和数据。

## 接口

接口都在 `/system/track` 下面，都是 GET，要登录。

| 路径 | 权限 | 参数 |
| --- | --- | --- |
| `/vitals` | `sys:track-perf:list` | `appKey` `days` `routePath` |
| `/errors/page` | `sys:track-error:list` | `appKey` `days` `pageNum` `pageSize` |
| `/errors/detail` | `sys:track-error:list` | `appKey` `fingerprint` `days` `pageNum` `pageSize` |
| `/sourcemap/raw` | `sys:track-error:list` | `id` |

`days` 默认 7，可取 1 到 90。`pageSize` 默认 10，最大 500。

| 路径 | 返回 |
| --- | --- |
| `/vitals` | 有样本的指标各一项，字段是 `metric` `count` `avg` `p50` `p75` `p95` |
| `/errors/page` | 每行有 `fingerprint` `eventCount` `sessionCount` `firstTime` `lastTime` `message` |
| `/errors/detail` | 每行有 `eventId` `sessionId` `distinctId` `urlPath` `routePath` `time` `message` `release` `stack` `props` |
| `/sourcemap/raw` | 符号表文件的原文 |

`/vitals` 里 `cls` 的四个数值是实际值乘以 1000，比如 `100` 表示 0.1。其余指标的单位是毫秒。

`props` 是 JSON 字符串。时间都是毫秒时间戳。

## 下一步

<div class="ms-cards">

- [错误问题单](/track/error-issues) 把错误指派给人，跟到修好。
- [会话回放与用户细查](/track/replay) 看出错前用户做了什么。
- [接入管理](/track/apps) 上传符号表，打开错误告警。

</div>
