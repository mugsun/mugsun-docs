---
title: Chart 图表
demo: pages/demo/media/chart
---

# Chart 图表

`ms-chart` 用原生 canvas 画图表，不依赖第三方图表库。`type` 有八种取值，覆盖折线、柱状、饼图等常见图形。

折线、面积和柱状图可以再传一组对比数据，并按堆叠方式显示；点击图例可以隐藏对应的系列。

这是可选插件，需要单独安装 `uni_modules/ms-chart`，并依赖 `ms-ui`。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 常用图表 -->
  <ms-chart
    type="line"
    :list="gmvTrend"
    :height="240"
    show-tip
    :show-label="false"
    @item-click="onItem"
    @ready="onChartReady"
  />
  <ms-chart type="bar" :list="channelSales" :height="240" show-tip @item-click="onItem" />
  <ms-chart type="pie" :list="categoryShare" :height="260" @item-click="onItem" />
  <!-- 面积、环形与多系列 -->
  <ms-chart type="area" :list="dauTrend" :height="220" smooth :show-label="false" show-tip />
  <ms-chart type="ring" :list="stockHealth" :height="240" show-legend :show-label="false" />
  <ms-chart
    type="bar"
    :list="newBuyer"
    :compare-list="oldBuyer"
    stack
    series-name="新客"
    compare-name="老客"
    show-legend
    show-tip
    :show-label="false"
    @item-click="onItem"
  />
  <!-- 扩展图种 -->
  <ms-chart type="radar" :list="vendorScore" :height="260" @item-click="onItem" />
  <ms-chart type="scatter" :list="skuScatter" :height="260" show-tip :show-label="false" @item-click="onItem" />
  <ms-chart type="funnel" :list="campaignFunnel" :height="280" @item-click="onItem" />
</template>

<script setup lang="ts">
const dauWave = [8200, 8600, 9100, 8800, 9400, 10200, 9800, 11000, 11600, 12100, 11800, 12600]

const gmvWave = [128, 142, 136, 158, 171, 165, 189, 204, 198, 216, 231, 248]

const newWave = [42, 48, 45, 52, 58, 55, 61, 66, 63, 70, 74, 72]

const oldWave = [86, 94, 91, 106, 113, 110, 128, 138, 135, 146, 157, 176]

function point(label: string, x: number, y: number): Record<string, any> {
  const item: Record<string, any> = {}
  item['label'] = label
  item['x'] = x
  item['y'] = y
  item['value'] = y
  return item
}

function row(label: string, value: number): Record<string, any> {
  const item: Record<string, any> = {}
  item['label'] = label
  item['value'] = value
  return item
}

function seriesFrom(base: number[], offset: number): Record<string, any>[] {
  const rows: Record<string, any>[] = []
  for (let i = 0; i < weeks.length; i++) {
    const v = base[(i + offset) % base.length]
    rows.push(row(weeks[i], v))
  }
  return rows
}

const weeks = ['W01', 'W02', 'W03', 'W04', 'W05', 'W06', 'W07', 'W08', 'W09', 'W10', 'W11', 'W12']

const campaignFunnel = ref([
  row('曝光', 128000),
  row('点击', 18600),
  row('落地页', 9200),
  row('加购', 3100),
  row('下单', 1280),
  row('支付', 960),
] as Record<string, any>[])

const categoryShare = ref([
  row('数码配件', 286),
  row('家居日用', 214),
  row('美妆个护', 198),
  row('母婴食品', 156),
  row('运动户外', 132),
  row('其它', 88),
] as Record<string, any>[])

const channelSales = ref([
  row('品牌旗舰', 186),
  row('自营商城', 142),
  row('直播间', 218),
  row('私域社群', 96),
  row('线下门店', 128),
  row('经销批发', 74),
] as Record<string, any>[])

const dauTrend = ref(seriesFrom(dauWave, 0))

const gmvTrend = ref(seriesFrom(gmvWave, 0))

const newBuyer = ref(seriesFrom(newWave, 0))

const oldBuyer = ref(seriesFrom(oldWave, 0))

const skuScatter = ref([
  point('耳机', 89, 420),
  point('支架', 39, 680),
  point('充电宝', 129, 310),
  point('保护壳', 29, 920),
  point('键盘', 249, 160),
  point('鼠标', 99, 380),
  point('音箱', 199, 210),
  point('线材', 19, 1100),
] as Record<string, any>[])

const stockHealth = ref([
  row('周转健康', 62),
  row('预警', 23),
  row('滞销', 11),
  row('缺货', 4),
] as Record<string, any>[])

const vendorScore = ref([
  row('准时率', 92),
  row('品质', 86),
  row('响应', 78),
  row('成本', 71),
  row('柔性', 83),
  row('合规', 88),
] as Record<string, any>[])

function onItem(payload: Record<string, any>) : void {
  console.log('onItem')
}

function onChartReady(_payload: Record<string, any>): void {}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| type | `string` | `'line'` | 图表类型：line / area / bar / pie / ring / radar / scatter / funnel |
| list | `UTSJSONObject[]` | `[]` | 数据项，每项含 `label` 和 `value`；散点图可用 `x` 和 `y` |
| compareList | `UTSJSONObject[]` | `[]` | 第二组数据，用于折线、面积和柱状图的对比；其他类型忽略 |
| height | `number` | `220` | 画布高度（px） |
| showGrid | `boolean` | `true` | 是否显示横向网格和刻度 |
| showLabel | `boolean` | `true` | 是否显示数值或占比标签 |
| showLegend | `boolean` | `false` | 是否显示图例；有两组数据时点击图例可隐藏对应系列 |
| smooth | `boolean` | `false` | 折线图和面积图是否用平滑曲线 |
| showTip | `boolean` | `false` | 点击数据后在图表下方显示提示条 |
| stack | `boolean` | `false` | 柱状图和面积图传入 `compareList` 时按堆叠绘制 |
| seriesName | `string` | `'系列一'` | 主系列图例名 |
| compareName | `string` | `'系列二'` | 对比系列图例名 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| item-click | `payload: UTSJSONObject` | 点击数据点时触发，`payload` 含 `index`、`label` 和 `value`，有对比数据时还有 `compareValue` 和 `compareLabel` |
| ready | `payload: UTSJSONObject` | 图表每次绘制完成后触发，`payload.points` 是数据项数量 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `redraw()` | 重新绘制图表 |
