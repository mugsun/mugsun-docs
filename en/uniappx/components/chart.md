---
title: Chart
demo: pages/demo/media/chart
---

# Chart

`ms-chart` draws charts on a native canvas without any third-party chart library. `type` takes eight values that cover common shapes such as line, bar and pie.

Line, area and bar charts accept a second series for comparison and can stack the two; tapping a legend item hides that series.

This is an optional plugin. Install `uni_modules/ms-chart` separately; it depends on `ms-ui`.

## Basic usage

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

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| type | `string` | `'line'` | Chart type: line / area / bar / pie / ring / radar / scatter / funnel |
| list | `UTSJSONObject[]` | `[]` | Data items, each with `label` and `value`; scatter charts may use `x` and `y` |
| compareList | `UTSJSONObject[]` | `[]` | Second series for comparison in line, area and bar charts; ignored by other types |
| height | `number` | `220` | Canvas height (px) |
| showGrid | `boolean` | `true` | Whether to show horizontal grid lines and ticks |
| showLabel | `boolean` | `true` | Whether to show value or percentage labels |
| showLegend | `boolean` | `false` | Whether to show the legend; with two series, tapping an item hides that series |
| smooth | `boolean` | `false` | Whether line and area charts use smooth curves |
| showTip | `boolean` | `false` | Show a tip bar below the chart after a data point is tapped |
| stack | `boolean` | `false` | Stack the two series when `compareList` is set on bar and area charts |
| seriesName | `string` | `'系列一'` | Primary series legend name; the default is Chinese for "Series 1" |
| compareName | `string` | `'系列二'` | Compare series legend name; the default is Chinese for "Series 2" |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| item-click | `payload: UTSJSONObject` | Fires when a data point is tapped; `payload` has `index`, `label` and `value`, plus `compareValue` and `compareLabel` when a second series is set |
| ready | `payload: UTSJSONObject` | Fires after each draw completes; `payload.points` is the number of data items |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `redraw()` | Redraws the chart |
