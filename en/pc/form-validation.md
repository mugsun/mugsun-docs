# Form validation

Admin console forms validate in two layers: Element Plus catches missing or malformed fields before sending a request, and the backend validates again and returns HTTP 400 on invalid payloads.

This page compares the two standard patterns (`requiredRule` vs `computed<FormRules>`) and lists common pitfalls.

## Rules

| Case | When it is checked | Message |
| --- | --- | --- |
| Required input box | When the cursor leaves the box | "Please enter" plus the field name, for example "Please enter Name" |
| Required select or radio | When the selected value changes | "Please select" plus the field name, for example "Please select Type" |
| Wrong format, such as the length of a code or a URL | After the required check passes | States the correct format |

- The message appears in red under the field.
- Saving an empty form only shows the required messages. Format messages do not come first.
- For example, an empty region code shows "Enter the region code". Only an invalid value shows "Use 2 to 12 digits for the region code".
- Closing a dialog and opening it again clears the red messages from last time.
- When saving fails, for example because the name already exists, the message from the backend appears once at the top of the page and the dialog stays open.
- A condition that several fields must meet together still uses the message at the top. For example, a data scope rule needs the table, the dept column and the user column filled in together.

## Two ways to write it

| Pattern | When to pick it | Where it lives |
| --- | --- | --- |
| `requiredRule` helper | Required-only fields (includes `whitespace: true` and reactive i18n) | `modules/ai/views/shared/formRules.ts` (10 AI center pages) |
| `computed<FormRules>` object | Required checks combined with regex, length or custom validators | System pages (users, roles, regions, etc.) |

- Both behave identically for users; pick based on whether the field needs format rules.
- Every validation message must go through i18n with matching ZH and EN entries.

## With requiredRule {#required-rule}

<div class="ms-steps">

### Import the function

```ts
import { requiredRule } from '../shared/formRules'
```

### Add prop and rules to the form item

```vue
<ElForm ref="formRef" :model="form">
  <ElFormItem
    :label="$t('aiForm.name')"
    prop="name"
    :rules="requiredRule($t('aiForm.name'))"
  >
    <ElInput v-model="form.name" />
  </ElFormItem>
  <ElFormItem
    :label="$t('aiForm.type')"
    prop="type"
    :rules="requiredRule($t('aiForm.type'), true)"
  >
    <ElSelect v-model="form.type" />
  </ElFormItem>
</ElForm>
```

Pass `true` as the second argument for a field the user selects. The message then starts with "Please select".

### Validate before saving

```ts
async function save() {
  if (!(await formRef.value?.validate().catch(() => false))) return
  // call the save API
}
```

### Clear old messages when the dialog opens

```ts
dialogVisible.value = true
nextTick(() => formRef.value?.clearValidate())
```

</div>

- Get the field name with `$t`. The entries live under `aiForm` in `zh.json` and `en.json`.
- If you pass a Chinese string directly, the English interface shows "Please enter" followed by the Chinese name.
- The entries for the message itself are `formRules.requiredInput` and `formRules.requiredSelect`.
- `requiredRule` also treats input that contains only spaces as empty.

## With a rules object {#rules-object}

Use a `rules` object when a format check goes together with the required check. Put the required rule first and the format rule after it.

```ts
const rules = computed<FormRules>(() => ({
  code: [
    {
      required: true,
      message: t('pages.system.region.codeRequired'),
      trigger: 'blur'
    },
    {
      pattern: /^[0-9]{2,12}$/,
      message: t('pages.system.region.codeRule'),
      trigger: 'blur'
    }
  ]
}))
```

- This snippet comes from the Regions page. When the field is empty, only the message of the first rule shows.
- `rules` is wrapped in `computed`, so the messages follow a language switch.
- To treat input that contains only spaces as empty, add `whitespace: true` to the required rule.

::: warning required alone does not validate
With `<ElFormItem required>` and no `prop`, Element Plus only draws the asterisk and does not validate. An empty form goes straight to the backend.
:::

::: details Common validation pitfalls
- Skipping `nextTick(() => formRef.value?.clearValidate())` when reopening a dialog leaves stale red errors from the previous record.
- Passing a hardcoded label string to `requiredRule` leaks that language into the other locale; always pass `$t(...)`.
- Defining `rules` as a plain object instead of `computed<FormRules>` keeps old error messages frozen after switching locales.
:::

## Next steps

<div class="ms-cards">

- [UI self-check](/en/pc/ui-check) Checks automatically that no validation message in a dialog is covered.
- [Empty states](/en/pc/empty-state) What a page shows when there is no data.

</div>
