---
title: Search
demo: pages/demo/form/search
---

# Search

Keyword search input with debounced live queries, blur-safe trailing actions, smooth center-to-left focus gliding, and built-in persistent search history chips.

Use `ms-search` for list filters and dedicated search pages; for searchable multi-select pickers in a bottom sheet, use [Picker Selected](./picker-selected).

## Debounced search and action button

Bind `v-model` and set `debounce` to throttle `@search` callbacks; `action` reveals smoothly when focused or non-empty by default:

```vue
<template>
  <ms-search
    ref="searchRef"
    v-model="keyword"
    :debounce="250"
    action="Cancel"
    placeholder="Search ticket ID or title"
    @search="onLiveSearch"
    @confirm="onSubmit"
    @action="onCancel"
  />
</template>

<script setup lang="ts">
const keyword = ref('')
const searchRef = ref<MsSearchComponentPublicInstance | null>(null)

function onLiveSearch(val: string): void {
  console.log('debounced search:', val)
}

function onSubmit(val: string): void {
  uni.showToast({ title: 'Search: ' + val, icon: 'none' })
}

function onCancel(): void {
  keyword.value = ''
  searchRef.value?.blur()
}
</script>
```

## Persistent search history

Pass a non-empty `history-key` to store deduplicated recent queries locally with single-item removal and clear-all controls:

```vue
<template>
  <ms-search
    v-model="query"
    history-key="ms_demo_orders"
    history-show-mode="focus"
    :history-max="8"
    action="Search"
    action-visibility="always"
    @confirm="onQuery"
    @history-select="onQuery"
  />
</template>

<script setup lang="ts">
const query = ref('')

function onQuery(val: string): void {
  console.log('run query:', val)
}
</script>
```

## Centered glide, read-only entry, and slots

Enable `center` to glide placeholder content smoothly left upon focus, or use `readonly` with `@click` as a static home-page search trigger:

```vue
<template>
  <ms-search v-model="a" center placeholder="Glides left on focus" />
  <ms-search shape="square" readonly placeholder="Tap to open search page" @click="goSearchPage" />
</template>

<script setup lang="ts">
const a = ref('')

function goSearchPage(): void {
  uni.navigateTo({ url: '/pages/search/index' })
}
</script>
```

::: details Cross-platform tips and gotchas
- Both `action-visibility="focus"` and `history-show-mode="focus"` hold a `160ms` keep-alive window on blur so tapping Cancel or a history chip is never swallowed by focus loss.
- `center` measures container width (via `createSelectorQuery` on WeChat Mini Program) and animates leftward with GPU `translateX` when focused.
- With `debounce > 0`, `v-model` updates immediately to keep IME composition smooth while `@input` and `@search` fire after the debounce interval.
- On Web, pressing `Escape` clears text first and blurs when empty; on native and Mini Program targets, `blur()` calls `uni.hideKeyboard()` automatically.
- Inside `ms-form`, `disabled` and `readonly` states are inherited; read-only mode renders `<text>` and emits `@click` without raising the soft keyboard.
:::

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | Bound keyword (`v-model`) |
| placeholder | `string` | `'(localized)'` | Input placeholder text (auto-localized) |
| shape | `'round' \| 'square'` | `'round'` | Capsule or rounded rectangle shape |
| action | `string` | `''` | Trailing action button text (hidden when empty) |
| actionVisibility | `'focus' \| 'always'` | `'focus'` | Shows action on focus/non-empty or always |
| center | `boolean` | `false` | Centers idle content and glides left when focused |
| clearable | `boolean` | `true` | Shows clear button when non-empty |
| disabled | `boolean` | `false` | Disables input and actions |
| readonly | `boolean` | `false` | Renders static text for tap-to-navigate triggers |
| maxlength | `number` | `-1` | Maximum input length (`-1` for unlimited) |
| leftIcon | `string` | `'search'` | Leading icon name (`''` hides icon) |
| confirmType | `'return' \| 'search' \| 'send' \| 'next' \| 'go' \| 'done'` | `'search'` | Soft keyboard confirm key type |
| confirmHold | `boolean` | `false` | Keeps keyboard open on confirm |
| debounce | `number` | `0` | Debounce delay in ms for `@input` and `@search` (`0` fires immediately) |
| autoFocus | `boolean` | `false` | Focuses input automatically on mount |
| adjustPosition | `boolean` | `true` | Pushes page upward when keyboard appears |
| cursorSpacing | `number` | `16` | Distance between cursor and keyboard (px) |
| historyKey | `string` | `''` | Local storage key enabling persistent recent search chips |
| historyShowMode | `'always' \| 'focus'` | `'always'` | Shows history panel always or only while focused |
| historyMax | `number` | `8` | Max persisted history entries (case-insensitive deduplication) |
| historyTitle | `string` | `'(localized)'` | History section title (auto-localized) |
| historyDeletable | `boolean` | `true` | Shows per-chip delete button |
| haptic | `boolean` | `true` | Light haptic feedback on clear, action, and history taps |
| customClass | `string` | `''` | Extra root CSS class |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:modelValue | `(value: string)` | Immediately syncs bound value |
| input | `(value: string)` | Fires on input (throttled by `debounce`) |
| search | `(value: string)` | Fires alongside `input` or on selecting a history chip |
| focus | `(event: UniInputFocusEvent)` | Fires when input gains focus |
| blur | `(event: UniInputBlurEvent)` | Fires when input loses focus |
| clear | — | Fires on clear button tap or `clear()` |
| confirm | `(value: string)` | Fires on keyboard confirm or history tap and saves history |
| action | `(value: string)` | Fires when trailing action button is tapped |
| click | — | Fires when tapping the search box (ignored while disabled) |
| keyboardheightchange | `(event: UniInputKeyboardHeightChangeEvent)` | Forwards keyboard height change events |
| history-select | `(keyword: string)` | Fires when a history chip is tapped |
| history-remove | `(keyword: string)` | Fires when a single history entry is removed |
| history-clear | — | Fires when all history entries are cleared |

## Slots

| Slot | Description |
| --- | --- |
| left | Custom leading area inside the search box (replaces `leftIcon`) |
| right | Extra trailing content inside the search box after clear icon |
| action | Custom trailing action area replacing default `action` button |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `focus()` | Focuses the input (no-op while disabled or read-only) |
| `blur()` | Blurs input and dismisses soft keyboard |
| `clear()` | Clears input text and emits `clear` |
| `addHistory(keyword: string)` | Appends and persists a history keyword manually |
| `removeHistory(keyword: string)` | Removes one keyword from persisted history |
| `clearHistory()` | Clears all persisted history entries |
