# 空间行为

门店签到、外勤巡检或区域营销活动想知道事件集中在哪条街、哪个商圈，用「空间行为」在地图上直接下钻分析。

页面在「埋点分析 → 空间行为」，按缩放级别从 11 公里热力格平滑缩到 11 米事件点，还能从地图单点一键跳进会话回放。

它使用 SDK 上报的精确坐标，与数据概览里按 IP 归属地聚合的省份分布相互独立，区别见 [GIS 与地图](/pc/gis#track)。

## 先让事件带上坐标

精确坐标默认不采集，没有坐标的事件不会出现在这一页。

<div class="ms-steps">

### 打开应用的开关

在「埋点分析 → 接入管理」里编辑应用，打开「精确位置」。开关不会立刻生效：SDK 启动时取到新配置，下一次启动才用上。

### 注册定位插件

定位插件不在默认插件里，要自己加：

```ts
import { createTracker, defaultPlugins, geoPlugin } from '@mugsun/track-web'

const tracker = createTracker({
  endpoint: 'https://api.example.com',
  appKey: 'your-app-key',
  plugins: [...defaultPlugins(), geoPlugin()],
})
```

### 用户同意定位

浏览器会弹出定位授权，每次会话最多问一次。用户同意后后续事件带上坐标；拒绝、失败或登出调用 `reset()` 时清除旧坐标。

</div>

::: warning 位置是敏感个人信息
采集精确位置之前，要在隐私政策里说明用途，并取得用户的单独同意，见[隐私与合规](/track/privacy)。
:::

### 自己带坐标

不用插件也可以。事件属性里有下面任意一组键，后端都认：

| 经度 | 纬度 |
| --- | --- |
| `geo_lon` | `geo_lat` |
| `$geo_lon` | `$geo_lat` |
| `longitude` | `latitude` |
| `lon` | `lat` |
| `geo.lon` 或 `geo.lng` | `geo.lat` |

```ts
tracker.track('store_checkin', { geo_lon: 116.3975, geo_lat: 39.9087 })
```

坐标按 WGS84 算。后端把经纬度四舍五入到 4 位小数再存，大约 11 米。

超出范围或者不是数字的坐标会被丢掉，事件本身照常入库。

## 实战：从门店签到热力下钻到单点回放

以下示例演示如何上报门店签到事件，并从城市级热力逐层放大定位单次异常会话：

<div class="ms-steps">

### 上报带坐标的门店签到事件

用户同意定位后 `geoPlugin()` 会自动附带坐标；也可在业务签到事件里直接传入 WGS84 坐标：

```ts
tracker.track('store_checkin', {
  geo_lon: 116.3975,
  geo_lat: 39.9087,
  store_id: 'BJ-01',
})
```

### 从 11 公里热力格缩到 11 米

在「空间行为」选中应用、时间范围并筛选事件 `store_checkin`，先看「聚合热力」。

缩放级别 `<= 5` 为 11 公里粗格；持续放大到 `>= 12` 级，地图自动重查并细化到 11 米级网格。

### 切到事件点并直达会话回放

切到「事件点」点击具体标记，右侧「选中点」显示事件名、坐标、页面与时间；点「查看回放」直达该会话录屏。

</div>

## 在后台查看

<div class="ms-steps">

### 选应用、时间和模式

选应用和时间范围，再选「聚合热力」或「事件点」，点「查询」。只想看某些事件时，在事件名框里选，或者直接输入。

### 看热力

「聚合热力」把坐标相近的事件合成一格，每一格的热度按里面的事件数算。地图标题旁边显示符合条件的事件总数。

### 看单个事件

切到「事件点」，点地图上的一个点，右边的「选中点」显示事件名、坐标、页面和时间。

「查看回放」跳到这次会话的回放，「用户画像」跳到用户细查。

### 放大看细节

查询过一次以后，拖动或缩放地图会按当前视野自动重新查询。放大以后格子变小，能看到更细的分布。

</div>

| 界面上的提示 | 含义 |
| --- | --- |
| 结果已截断，请放大地图或收窄筛选后再查 | 格子超过 5000 个，或者点超过 2000 个，只显示了一部分 |
| 暂无空间数据 | 这个范围和时间里没有带坐标的事件 |
| 没有会话回放权限，无法跳转回放 | 缺 `sys:track-replay:view` |

工具栏上的「漏斗 ID」「漏斗步骤号」和「仅转化」是预留的，目前不起筛选作用。勾上「仅转化」会得到空结果。

## 格子有多大

聚合时按经纬度的小数位数分格，位数越多格子越小。页面按地图的缩放级别自动选：

| 精度 | 缩放级别 | 一格大约多大 |
| --- | --- | --- |
| 1 | 5 及以下 | 11 公里 |
| 2 | 6 到 8 | 1.1 公里 |
| 3 | 9 到 11 | 110 米 |
| 4 | 12 及以上 | 11 米 |

调接口时可以用 `gridPrecision` 直接指定精度，它比 `zoom` 优先。两个都不传时按精度 2。

## 权限

| 权限 | 能做什么 |
| --- | --- |
| `sys:track-spatial:list` | 打开页面和查询 |
| `sys:track-replay:view` | 从选中的点跳到会话回放 |

该权限包含在主库单基线 `V1__baseline.sql` 中，在角色管理里按需勾选「埋点分析 → 空间行为」。

## 接口

`GET /system/track/spatial`，要登录，要有 `sys:track-spatial:list`。每个用户每分钟最多请求 60 次。

| 参数 | 必填 | 说明 |
| --- | --- | --- |
| `appKey` | 是 | 应用的 AppKey |
| `days` | 否 | 1 到 30，默认 7 |
| `mode` | 否 | `agg` 是热力格，`points` 是事件点。默认 `agg` |
| `bbox` | 否 | 查询范围，写成 `minLon,minLat,maxLon,maxLat`，不能跨 180° 经线 |
| `zoom` | 否 | 1 到 20，用来决定精度 |
| `gridPrecision` | 否 | 1 到 4，比 `zoom` 优先 |
| `eventNames` | 否 | 事件名，多个用逗号隔开 |

热力格模式下，响应的 `data` 是这样：

```json
{
  "mode": "agg",
  "cells": [
    { "lon": 116.4, "lat": 39.91, "count": 128, "weight": 128 }
  ],
  "geoCount": 342,
  "truncated": false
}
```

| 字段 | 说明 |
| --- | --- |
| `cells` | 热力格，按 `count` 从大到小，最多 5000 个 |
| `points` | 事件点，从新到旧，最多 2000 个。只在 `points` 模式下有 |
| `geoCount` | 符合条件的事件总数，是截断之前的数 |
| `truncated` | 结果有没有被截断 |

每个点带下面这些字段。接口不返回 IP，也不返回定位精度 `geo_acc`。

| 字段 | 说明 |
| --- | --- |
| `lon` `lat` | 经纬度 |
| `eventName` `eventId` `ts` | 事件名、事件 ID 和时间 |
| `urlPath` | 事件发生的页面 |
| `sessionId` `distinctId` | 会话和访客 |
| `userId` | 登录用户。是字符串，前端不要转成数字，转了会丢精度 |

时间范围按租户的看板时区算，看的是事件到达后端的时间。

`funnelId`、`funnelSteps` 与 `windowHours` 为预留项，仅校验格式；`convertedOnly=true` 返回空结果。

也可直接用 `curl` 按矩形视野验证事件点接口：

```bash
curl -G "https://api.example.com/system/track/spatial" \
  -H "Authorization: <your-token>" \
  --data-urlencode "appKey=ak_your_app" \
  --data-urlencode "mode=points" \
  --data-urlencode "eventNames=store_checkin" \
  --data-urlencode "gridPrecision=4" \
  --data-urlencode "bbox=116.30,39.85,116.50,39.98"
```

::: details 隐私清理、精度与常见排查
- 登出防串位：调用 `tracker.reset()` 自动清掉 `geo_lon`、`geo_lat` 与 `geo_acc`，不带给下一位用户。
- 拒绝授权怎么处理：用户拒绝定位或定位失败时，SDK 立即清空旧地理超属性，且本会话不再重复弹窗。
- 坐标精度与脱敏：后端统一圆整到 4 位小数（约 11 米），接口绝不返回 IP 和 `geo_acc`。
- `userId` 丢失精度：`userId` 以字符串下发，前端切勿转成 Number，防止雪花 ID 超出 53 位精度。
- 勾选「仅转化」查不到数据：工具栏的漏斗筛选项目前为预留项，取消勾选即可正常出数；另注意单用户每分钟限流 60 次。
:::

## 演示数据

后端启动时带上 `mugsun.lab.seed-fronttest=true`，会建一个演示应用，并写入一批带坐标的事件。

演示应用的 AppKey 是 `ak_lab_spatial_demo`。应用已经存在时不会重复写入。

开发管理后台时，把环境变量 `VITE_TRACK_SPATIAL_MOCK` 设成 `true`，页面会改用本地的假数据。它只在开发模式下有效。

## 下一步

<div class="ms-cards">

- [插件](/track/plugins#精确位置) 定位插件什么时候请求授权，带上哪些属性。
- [GIS 与地图](/pc/gis#track) 埋点里三处地图各自用什么数据。
- [隐私与合规](/track/privacy) 采集之前要告知用户并取得同意。

</div>
