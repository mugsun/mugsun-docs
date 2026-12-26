---
title: Chart 图表
demo: pages/demo/media/chart
---

# Chart 图表

五端跨端图表扩展包：默认内置原生 2D Canvas 引擎零依赖直出，Web 端可选按需接入 Apache ECharts 6。

引入 `uni_modules/ms-chart`（自动依赖 `ms-ui`）即可零依赖绘制八种常用图表，无需额外 `npm install`。

Web 端如需完整 ECharts 6 能力，可按需安装 `echarts` 并调用 `enableMsChartECharts()`。

## 基础用法

传入 `type` 与 `list` 即可绘制折线、柱状与饼图等八种图表，右侧手机支持实时点选交互：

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

## 原生 ECharts 配置与图片导出

需要双轴混合或自定义标记线时，直接传入 Apache ECharts 6 `:option`，自动适配亮暗并支持导出 PNG：

```vue
<template>
  <ms-chart ref="chartRef" :option="customOption" :height="260" />
  <ms-button size="sm" variant="outline" @click="onExport">导出 PNG</ms-button>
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
    uni.showToast({ title: '已导出图片', icon: 'none' })
  }
}
</script>
```

::: details 跨端提示与避坑
- Web 端用 Apache ECharts 6（支持完整 `:option` 与 `getChart()`），App 与小程序用原生 2D Canvas。
- 仅构建 Web H5 时需要 `npm install echarts`；纯 App 或微信小程序工程无需安装额外依赖。
- 切换明暗主题、品牌预设或适老化大字时图表会自动重绘，无需手动调用 `redraw()`。
- `exportFile()` 在 Web 端返回 PNG Data URL，在 App 与小程序端返回本地临时文件路径并触发 `@export`。
- 数据为空且未传 `:option` 时，组件自动展示空态插画，不会渲染空白画布。
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| option | `Record<string, any> \| null` | `null` | 标准 Apache ECharts Option（传入后优先按原生配置渲染） |
| type | `'line' \| 'area' \| 'bar' \| 'pie' \| 'ring' \| 'radar' \| 'scatter' \| 'funnel'` | `'line'` | 简明模式图表类型 |
| list | `Record<string, any>[]` | `[]` | 数据项，含 `label`/`value`（散点图支持 `x`/`y`） |
| compareList | `Record<string, any>[]` | `[]` | 第二系列对比数据（折线、面积、柱状图生效） |
| height | `number` | `220` | 图表画布高度（px） |
| showGrid | `boolean` | `true` | 是否显示网格线与刻度 |
| showLabel | `boolean` | `true` | 是否显示数值或占比标签 |
| showLegend | `boolean` | `false` | 是否显示交互图例（双系列支持点击显隐） |
| smooth | `boolean` | `false` | 折线与面积图是否平滑曲线 |
| showTip | `boolean` | `false` | 点击数据后在底部显示数值提示条 |
| stack | `boolean` | `false` | 柱状或面积图含 `compareList` 时是否堆叠 |
| seriesName | `string` | `'系列一'` | 主系列图例名 |
| compareName | `string` | `'系列二'` | 对比系列图例名 |
| palette | `string[]` | `[]` | 自定义系列色板（为空时跟随主题协调色板） |
| emptyText | `string` | `'暂无数据'` | 空数据占位文案 |
| haptic | `boolean` | `true` | 点选数据与切换图例轻触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| item-click | `payload: Record<string, any>` | 点击数据点触发，含 `index`、`label`、`value` 及可选对比字段 |
| ready | `payload: Record<string, any>` | 首次绘制完成时触发，含 `points` 数量 |
| export | `payload: { path: string }` | 调用 `exportFile()` 成功导出 PNG 后触发 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `redraw()` | 强制重新绘制图表 |
| `select(index: number)` | 高亮并选中指定下标数据点 |
| `clearSelection()` | 清除当前高亮与底部提示条 |
| `setOption(opt: Record<string, any>, notMerge?: boolean)` | 命令式更新 ECharts 配置对象 |
| `exportFile(): Promise<string>` | 导出 2 倍清晰度 PNG（Web 为 Data URL，App/小程序为文件路径） |
| `getChart(): any` | 获取底层 ECharts 实例（Web 端有效） |
