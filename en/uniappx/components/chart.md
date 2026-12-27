---
title: Chart
demo: pages/demo/media/chart
---

# Chart

Cross-platform chart pack: renders via a zero-dependency native 2D Canvas engine on all five platforms by default, with optional Apache ECharts 6 opt-in on Web.

Install `uni_modules/ms-chart` (auto-depends on `ms-ui`) to render all eight shorthand chart types and standard `:option` charts without installing any npm packages.

For advanced Web-only ECharts 6 features, optionally install `echarts` and call `enableMsChartECharts()` in `App.uvue`.

## Basic usage

Pass `type` and `list` to render line, bar, pie, area, ring, radar, scatter, and funnel charts with built-in tap tooltips—try tapping data points in the right-hand phone preview:

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 常用图表 -->
  <ms-chart
    ref="gmvChart"
    type="line"
    :list="gmvTrend"
    :height="240"
    show-tip
    :show-label="false"
    @item-click="onItem"
    @ready="onChartReady"
  />
  <ms-chart :list="channelSales" @item-click="onItem" />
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

## Native ECharts options and PNG export

For dual-axis combos, markLines, or custom tooltips, pass any standard Apache ECharts 6 `:option`. Colors and typography sync with your active light/dark theme automatically, and `exportFile()` captures 2x PNGs:

```vue
<template>
  <ms-chart ref="chartRef" :option="customOption" :height="260" />
  <ms-button size="sm" variant="outline" @click="onExport">Export PNG</ms-button>
</template>

<script setup lang="ts">
const chartRef = ref<MsChartComponentPublicInstance | null>(null)
const customOption = ref<Record<string, any>>({
  xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] },
  yAxis: { type: 'value' },
  series: [{ type: 'line', smooth: true, data: [120, 182, 191, 234, 290] }],
})

async function onExport(): Promise<void> {
  const path = await chartRef.value?.exportFile()
  if (path != null && path.length > 0) {
    uni.showToast({ title: 'Exported', icon: 'none' })
  }
}
</script>
```

::: details Cross-platform tips and gotchas
- Web mounts Apache ECharts 6 natively with full `:option` and `getChart()` access; App and Mini Program render through the built-in 2D Canvas engine.
- Run `npm install echarts` only if you build for Web H5; App and WeChat Mini Program builds need no extra npm packages.
- Toggling dark mode, brand presets, or large-font scaling triggers an automatic redraw with no manual `redraw()` call required.
- `exportFile()` returns a 2x PNG Data URL on Web and a local temporary file path on App / Mini Program while emitting `@export`.
- When `list` is empty and no `:option` is provided, the component displays an empty chart illustration instead of a blank canvas.
:::

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| option | `Record<string, any> \| null` | `null` | Standard Apache ECharts Option (takes precedence over shorthand props) |
| type | `'line' \| 'area' \| 'bar' \| 'pie' \| 'ring' \| 'radar' \| 'scatter' \| 'funnel'` | `'line'` | Shorthand chart type |
| list | `Record<string, any>[]` | `[]` | Data rows with `label`/`value` (or `x`/`y` for scatter) |
| compareList | `Record<string, any>[]` | `[]` | Secondary comparison series for line, area, and bar charts |
| height | `number` | `220` | Canvas height (px) |
| showGrid | `boolean` | `true` | Displays horizontal grid lines and ticks |
| showLabel | `boolean` | `true` | Displays value or percentage labels |
| showLegend | `boolean` | `false` | Shows interactive legend (tap to toggle dual series) |
| smooth | `boolean` | `false` | Smooth curves for line and area charts |
| showTip | `boolean` | `false` | Displays a summary bar below the chart when a point is tapped |
| stack | `boolean` | `false` | Stacks `list` and `compareList` on bar and area charts |
| seriesName | `string` | `'系列一'` | Primary series legend name (auto-localized) |
| compareName | `string` | `'系列二'` | Comparison series legend name (auto-localized) |
| palette | `string[]` | `[]` | Custom series colors (uses theme-coordinated palette when empty) |
| emptyText | `string` | `'暂无数据'` | Empty placeholder text (auto-localized) |
| haptic | `boolean` | `true` | Light haptic feedback on point tap and legend toggle |
| customClass | `string` | `''` | Extra CSS class on root |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| item-click | `payload: Record<string, any>` | Fires on data point tap with `index`, `label`, `value`, and optional compare fields |
| ready | `payload: Record<string, any>` | Fires once initial draw completes with `points` count |
| export | `payload: { path: string }` | Fires after `exportFile()` produces a PNG |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `redraw()` | Forces an immediate chart redraw |
| `select(index: number)` | Highlights and selects the data point at `index` |
| `clearSelection()` | Clears active highlight and bottom tip bar |
| `setOption(opt: Record<string, any>, notMerge?: boolean)` | Imperatively applies an ECharts option object |
| `exportFile(): Promise<string>` | Exports a 2x PNG (Data URL on Web, temp path on App/MP) |
| `getChart(): any` | Returns the underlying ECharts instance (Web only) |
