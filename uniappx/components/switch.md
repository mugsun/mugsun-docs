---
title: Switch 开关
demo: pages/demo/form/switch
---

# Switch 开关

用于在开启与关闭两种状态之间切换。

## 基础用法

通过 `v-model` 绑定布尔值，常放在 `ms-cell` 的 `#note` 插槽中。

```vue
<template>
  <ms-cell-group theme="card">
    <ms-cell title="消息通知">
      <template #note>
        <ms-switch v-model="checked" />
      </template>
    </ms-cell>
  </ms-cell-group>
</template>

<script setup lang="ts">
const checked = ref(true)
</script>
```

## 尺寸

支持 `sm`、`md`、`lg` 三档尺寸。

```vue
<template>
  <ms-switch v-model="on" size="sm" />
  <ms-switch v-model="on" size="md" />
  <ms-switch v-model="on" size="lg" />
</template>

<script setup lang="ts">
const on = ref(true)
</script>
```

## 文字与图标

通过 `label` 传入 `[开启文案, 关闭文案]`，或使用 `active-icon` / `void-icon`。

```vue
<template>
  <ms-switch v-model="labelOn" :label="['开', '关']" />
  <ms-switch v-model="iconOn" active-icon="checkmark" void-icon="close" />
</template>

<script setup lang="ts">
const labelOn = ref(true)
const iconOn = ref(true)
</script>
```

## 禁用与加载

设置 `disabled` 禁用切换，`loading` 展示加载指示器。

```vue
<template>
  <ms-switch :model-value="true" disabled />
  <ms-switch :model-value="true" loading />
</template>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `boolean` | `false` | 开关状态（支持 `v-model`） |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸 |
| disabled | `boolean` | `false` | 是否禁用 |
| loading | `boolean` | `false` | 是否加载中 |
| label | `string[]` | `[]` | 状态文字 `[开启, 关闭]` |
| activeIcon | `string` | `''` | 开启态图标名 |
| voidIcon | `string` | `''` | 关闭态图标名 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: boolean)` | 状态变化 |
| change | `(value: boolean)` | 用户切换状态时触发 |
