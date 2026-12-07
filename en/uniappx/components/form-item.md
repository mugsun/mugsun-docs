---
title: Form Item
demo: pages/demo/form/form
---

# Form Item

`ms-form-item` is a form field used inside [`ms-form`](./form), made of a label, content, help text and an error message.

You can place input controls in the slot, or use `placeholder`, `text` and `arrow` as a picker row. Inside [`ms-cell-group`](./cell-group), side padding is added and the last divider is removed automatically.

Pass the current value through `value` to take part in validation, covering required fields, built-in rules and length limits. Changing `value` while an error is shown re-validates automatically.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- Types -->
  <ms-form label-align="right" :label-width="72">
    <ms-form-item label="Username" name="name" :value="hName">
      <ms-input v-model="hName" placeholder="Enter username" :bordered="false" />
    </ms-form-item>
    <ms-form-item label="Password" name="password" :value="hPassword" :bordered="false">
      <ms-input
        v-model="hPassword"
        type="password"
        placeholder="Enter password"
        :bordered="false"
      />
    </ms-form-item>
  </ms-form>
  <ms-form label-align="top">
    <ms-form-item label="Nickname" name="nick" :value="vNick" :bordered="false">
      <ms-input v-model="vNick" placeholder="Enter nickname" />
    </ms-form-item>
  </ms-form>
  <!-- States -->
  <ms-form label-align="left" :label-width="72" colon>
    <ms-form-item label="Required" name="req" :value="sReq" required help="Required fields show a red asterisk">
      <ms-input v-model="sReq" placeholder="Enter content" :bordered="false" />
    </ms-form-item>
    <ms-form-item label="Help" name="help" :value="sHelp" help="Helper text appears below">
      <ms-input v-model="sHelp" placeholder="Optional" :bordered="false" />
    </ms-form-item>
    <ms-form-item label="Arrow" name="arrow" :value="sArrow" arrow :bordered="false">
      <ms-input v-model="sArrow" placeholder="Tap to select" readonly :bordered="false" />
    </ms-form-item>
  </ms-form>
</template>

<script setup lang="uts">
const hName = ref('mugsun')

const hPassword = ref('')

const sArrow = ref('')

const sHelp = ref('')

const sReq = ref('')

const vNick = ref('')
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| label | `string` | `''` | Label text |
| name | `string` | `''` | Field name |
| value | `string` | `''` | Value under validation (passed in by the parent page) |
| required | `boolean` | `false` | Whether required |
| requiredMark | `boolean` | `true` | Whether to show a red asterisk when required |
| rule | `'none' \| 'phone' \| 'email' \| 'number'` | `'none'` | Built-in validation: none / phone / email / number |
| min | `number` | `-1` | Minimum number of characters; `-1` for no limit |
| max | `number` | `-1` | Maximum number of characters; `-1` for no limit |
| message | `string` | `''` | Text shown when validation fails; empty uses the default text |
| help | `string` | `''` | Help text |
| arrow | `boolean` | `false` | Whether to show a right arrow; rows with an arrow show a pressed background |
| labelAlign | `'left' \| 'right' \| 'top' \| ''` | `''` | Label alignment; empty follows `ms-form` |
| labelWidth | `number` | `-1` | Label width (px); `-1` follows `ms-form` |
| bordered | `boolean` | `true` | Whether to show the bottom divider |
| text | `string` | `''` | Display text for picker rows; falls back to `value` when empty |
| placeholder | `string` | `''` | Placeholder text for picker rows; setting this or `text` renders the value automatically |
| contentAlign | `'left' \| 'right'` | `'left'` | Content alignment; use `right` to align switches, steppers or ratings to the trailing edge |
| action | `string` | `''` | Trailing text button label (such as sending a code); aligns right of the label when `labelAlign` is `top` |
| actionDisabled | `boolean` | `false` | Whether the trailing action button is disabled |
| errorMessage | `string` | `''` | External error message (for example from an API); non-empty marks the item invalid and clears when emptied |
| fieldBox | `'' \| 'auto' \| 'show' \| 'hide'` | `''` | Overrides input border visibility inside this item; empty follows `ms-form` |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| validate | `message: string` | Fires after this field is validated; `message` is the error text, and an empty string means it passed |
| click | — | Fires when the row is tapped; not fired when the form is disabled |
| action | — | Fires when the trailing action button is tapped without also firing `click` |

## Slots

| Slot | Description |
| --- | --- |
| default | The input control |
