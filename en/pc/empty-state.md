# Empty states

Every empty or error region in the admin console uses `ArtEmptyState`, combining a dual-tone custom SVG illustration (`ArtIllustration`), guidance copy and optional action buttons.

## Where it is used

| Surface | Empty-state behavior |
| --- | --- |
| Lists using `ArtTable` | Auto-matched SVG illustration plus guidance text (defaults to "No Data") |
| Charts, workbench cards and AI pages | Dedicated dual-tone illustration chosen by `scene` or inferred from copy |

- Guidance should tell users what to do next, such as "No positions yet. Click Add Position to add one".
- Filtered empty results show search-specific copy, such as "No positions match. Adjust filters and try again".
- Failed requests set `error` or pass `error-message` to switch to the error illustration with a Retry button across light and dark modes.

## In a list {#in-table}

List views only need to pass `empty-text` to `ArtTable`; the empty state is built into the table component:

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

| Prop or slot | Description |
| --- | --- |
| `empty-text` | Guidance shown when there is no data; defaults to "No Data" |
| `error-message` | Request failure reason; switches to the error illustration when set |
| `empty-actions` slot | Action buttons such as Add or Retry |

- The empty state stays hidden while the table is loading.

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

## Next steps

<div class="ms-cards">

- [Form validation](/en/pc/form-validation) Required and format validation conventions.
- [UI self-check](/en/pc/ui-check) Run local UI checks and live smoke tests before committing.

</div>
