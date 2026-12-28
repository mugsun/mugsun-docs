# Empty states

Every empty and failure region in the admin console uses `ArtEmptyState`, combining eight dual-tone custom SVG illustrations (`ArtIllustration`), guidance copy and action slots across light and dark modes.

This page covers `ArtTable` empty/retry wiring, standalone card usage and common pitfalls.

## Where it is used

| Surface | Empty-state behavior |
| --- | --- |
| Lists using `ArtTable` | Auto-matched SVG illustration plus guidance text (defaults to "No Data") |
| Charts, workbench cards and AI pages | Dedicated dual-tone illustration chosen by `scene` or inferred from copy |

- Guidance should tell users what to do next, such as "No positions yet. Click Add Position to add one".
- Filtered empty results show search-specific copy, such as "No positions match. Adjust filters and try again".
- Failed requests set `error` or pass `error-message` to switch to the error illustration with a Retry button across light and dark modes.

## In a list {#in-table}

`ArtTable` mounts `ArtEmptyState` internally: pass `empty-text` for empty guidance, `error-message` to switch to the error illustration, and `#empty-actions` for a Retry or Create button:

```vue
<ArtTable
  :loading="loading"
  :data="data"
  :columns="columns"
  :empty-text="emptyText"
  :error-message="errorMessage"
>
  <template #empty-actions>
    <ElButton v-if="errorMessage" type="primary" @click="reload">
      {{ $t('common.retry') }}
    </ElButton>
  </template>
</ArtTable>
```

```ts
const emptyText = computed(() =>
  searched.value
    ? t('pages.system.post.emptySearch')
    : t('pages.system.post.emptyList')
)
```

| Prop or slot | Description |
| --- | --- |
| `empty-text` | Guidance shown when there is no data; defaults to "No Data" |
| `error-message` | Request failure reason; switches to `error-state` when non-empty |
| `empty-actions` slot | Action buttons such as Add or Retry |

- Passing `:loading="loading"` keeps the empty state hidden while fetching so it never flickers.
- `ArtEmptyState` spans full CSS Grid width (`grid-column: 1 / -1`) and centers vertically inside flex cards and drawers (`.art-card:has(> .art-empty-state)`).
- `ArtIllustration` declares static fallbacks before `@supports (color: color-mix(...))` for older browser engines.

## Elsewhere {#standalone}

For charts, cards and standalone sections, use `ArtEmptyState` directly:

```vue
<ArtEmptyState
  scene="empty-chart"
  title="No calls in the last 30 days"
  description="Daily token usage appears here once AI apps or assistants are called."
  size="compact"
>
  <template #actions>
    <ElButton type="primary">Create one</ElButton>
  </template>
</ArtEmptyState>
```

```ts
import ArtEmptyState from '@/components/core/others/art-empty-state/index.vue'
```

| Prop | Description | Default |
| --- | --- | --- |
| `scene` | Custom SVG scene: `empty-data`, `empty-search`, `empty-todo`, `empty-notice`, `empty-chart`, `empty-flow`, `empty-ai`, `error-state` | Inferred from title & description |
| `title` | Optional heading | Empty |
| `description` | Guidance line; also customizable via the `description` slot | Empty |
| `size` | `page` for tables and full sections; `compact` for charts and cards | `page` |
| `error` | Forces the `error-state` illustration when `true` | `false` |
| `icon` | Legacy compatibility prop superseded by the SVG illustration set | Empty |

- Place buttons in the `actions` slot; `page` renders medium illustrations (15px title) and `compact` renders small ones (14px title).
- Always pull production copy from i18n with `$t`.

::: details Common empty-state pitfalls
- Wrap standalone cards and charts with `v-if="!loading && list.length === 0"` so the empty illustration never flashes before initial data arrives.
- Switch to `empty-search` copy when filters return zero rows so users adjust filters instead of assuming no records exist.
- Prefer explicit `scene` values on new pages rather than the legacy `icon` compatibility prop.
:::

## Next steps

<div class="ms-cards">

- [Form validation](/en/pc/form-validation) Required and format validation conventions.
- [UI self-check](/en/pc/ui-check) Run local UI checks and live smoke tests before committing.

</div>
