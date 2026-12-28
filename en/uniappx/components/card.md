---
title: Card
demo: pages/demo/display/card
---

# Card

Structured content card with cover image, title, subtitle, body content, status icon, and footer action slot.

## Basic Usage

Provide `image` to render a top cover; omit it to start directly from the title. `shadow` renders a borderless light-mode elevation shadow, and `headerBorder` adds a `0.5px` hairline under the header.

```vue
<template>
  <ms-card
    image="/static/demo-cover.png"
    image-height="sm"
    title="Media Card"
    subtitle="Supporting subtitle"
    content="Cover image, title, subtitle, and body follow a consistent hierarchy."
    bordered
  />
  <ms-card
    title="Text Card"
    subtitle="No reserved space when image is omitted"
    content="Height adapts naturally to the body content."
    shadow
  />
</template>
```

## Slots & Footer Actions

Customize any region using the default slot or `#image`, `#title`, `#subtitle`, and `#footer`.

```vue
<template>
  <ms-card title="Task Summary" subtitle="Supports body tags and footer actions" bordered>
    <ms-tag theme="primary">In Progress</ms-tag>
    <template #footer>
      <view class="card-actions">
        <ms-button size="sm" variant="outline" theme="default" @click="onCancel">Cancel</ms-button>
        <ms-button size="sm" @click="onConfirm">Details</ms-button>
      </view>
    </template>
  </ms-card>
</template>

<script setup lang="ts">
function onCancel(): void {
  uni.showToast({ title: 'Cancelled', icon: 'none' })
}

function onConfirm(): void {
  uni.showToast({ title: 'Open details', icon: 'none' })
}
</script>
```

## Status Icon & Cover Sizes

Set `status-icon` to render a top-right action icon whose tap emits `@status` without bubbling to `@click`.

```vue
<template>
  <ms-card
    image="/static/demo-cover.png"
    image-height="lg"
    radius="md"
    title="Large Cover Card"
    subtitle="Tap the top-right icon to emit @status independently"
    status-icon="more-line"
    bordered
    @click="onCardTap"
    @status="onStatusTap"
  />
</template>

<script setup lang="ts">
function onCardTap(): void {
  uni.showToast({ title: 'Card tapped', icon: 'none' })
}

function onStatusTap(): void {
  uni.showToast({ title: 'More actions', icon: 'none' })
}
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| title | `string` | `''` | Card title |
| subtitle | `string` | `''` | Card subtitle |
| content | `string` | `''` | Body text |
| image | `string` | `''` | Cover image source |
| imageHeight | `'sm' \| 'md' \| 'lg'` | `'md'` | Cover image height preset |
| statusIcon | `string` | `''` | Top-right status icon name (hidden when empty) |
| radius | `'md' \| 'lg'` | `'lg'` | Corner radius preset |
| bordered | `boolean` | `false` | Show card border |
| headerBorder | `boolean` | `false` | Show a `0.5px` optical hairline below the header |
| shadow | `boolean` | `false` | Apply elevation shadow (borderless in light mode, subtle highlight rim in dark mode) |
| clickable | `boolean` | `false` | Enable whole-card press scale and pointer cursor (does not block `@click`) |
| haptic | `boolean` | `true` | Light haptic feedback on card or status icon tap |
| customClass | `string` | `''` | Extra root CSS class |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| click | — | Emitted when the card is tapped |
| status | — | Emitted when the top-right status icon is tapped (stops propagation) |

## Slots

| Slot | Description |
| --- | --- |
| image | Custom cover area |
| title | Custom title row |
| subtitle | Custom subtitle row |
| default | Custom body content |
| footer | Footer actions area |
