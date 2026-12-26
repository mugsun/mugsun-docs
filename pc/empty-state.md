# 空状态

管理后台的无数据与失败区域统一使用 `ArtEmptyState`，由双色 SVG 插画、引导文案与可选按钮组成。

## 用在哪里

| 位置 | 无数据时显示什么 |
| --- | --- |
| 使用 `ArtTable` 的列表页 | 自动匹配插画加一句引导，未传引导文字时显示「暂无数据」 |
| 图表、工作台卡片与 AI 助手 | 根据 `scene` 或文案自动匹配专属双色插画与说明 |

- 引导文案须告知下一步操作，例如岗位管理显示「还没有岗位。点「新增岗位」添加一个」。
- 筛选无结果时切换搜索空态文案，例如「没有符合条件的岗位。请改名称、编码或类型后再查」。
- 请求失败时设 `error` 或传 `error-message`，自动切换为错误态插画并给出重试按钮，亮暗主题一致。

## 在列表里用 {#in-table}

列表页只需向 `ArtTable` 传入 `empty-text`，空状态已内置于表格组件中：

```vue
<ArtTable :data="data" :columns="columns" :empty-text="emptyText" />
```

```ts
const emptyText = computed(() =>
  searched.value
    ? t('pages.system.post.emptySearch')
    : t('pages.system.post.emptyList')
)
```

| 属性或插槽 | 说明 |
| --- | --- |
| `empty-text` | 无数据时的引导文案，默认「暂无数据」 |
| `error-message` | 请求失败原因，传入后自动切换为错误态插画 |
| `empty-actions` 插槽 | 放置引导按钮，例如新增或重试 |

- 表格仍在加载时不显示空状态。

## 在其他地方用 {#standalone}

图表、卡片与独立模块可直接引入 `ArtEmptyState`：

```vue
<ArtEmptyState
  scene="empty-chart"
  title="近 30 天还没有调用记录"
  description="AI 应用、助手被调用后，这里按天显示 Token 用量"
  size="compact"
>
  <template #actions>
    <ElButton type="primary">去创建</ElButton>
  </template>
</ArtEmptyState>
```

```ts
import ArtEmptyState from '@/components/core/others/art-empty-state/index.vue'
```

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| `scene` | 定制插画场景：`empty-data`、`empty-search`、`empty-todo`、`empty-notice`、`empty-chart`、`empty-flow`、`empty-ai`、`error-state` | 按标题与说明自动推断 |
| `title` | 主标题，可选 | 空 |
| `description` | 引导说明，也支持通过 `description` 插槽自定义 | 空 |
| `size` | `page` 用于整页列表，`compact` 用于图表与卡片 | `page` |
| `error` | 设为 `true` 强制切换错误态插画 `error-state` | `false` |
| `icon` | 旧版兼容属性，现已由双色 SVG 插画体系接管 | 空 |

- 操作按钮放在 `actions` 插槽中；`page` 使用中号插画（标题 15px），`compact` 使用小号插画（标题 14px）。
- 正式页面文案一律通过 `$t` 从多语言词条读取。

## 下一步

<div class="ms-cards">

- [表单校验](/pc/form-validation) 必填与格式校验提示写法规范。
- [UI 自检](/pc/ui-check) 提交前在本地跑通界面自检与真链路冒烟。

</div>
