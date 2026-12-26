# 表单校验

管理后台表单采用双层校验：前端在提交前用 Element Plus 拦截空填与格式错误，后端仍独立校验并对非法入参返回 400。

本页给出两种标准写法（`requiredRule` 与 `computed<FormRules>`）的选用场景及避坑要点。

## 规则

| 场景 | 什么时候校验 | 提示文字 |
| --- | --- | --- |
| 输入框必填 | 光标离开输入框时 | 「请输入」加字段名，例如「请输入名称」 |
| 下拉框和单选必填 | 选的值变化时 | 「请选择」加字段名，例如「请选择类型」 |
| 格式不对，例如编码位数或网址 | 必填通过以后 | 说明正确的格式 |

- 提示用红字显示在字段下面。
- 空着提交时只提示必填，不会先出现格式提示。
- 例如区划编码空着时提示「请输入区划编码」，填了不合规的值才提示「区划编码请填写 2 到 12 位数字」。
- 关掉弹窗再打开，上一次的红字会清掉。
- 保存失败时，例如名称重复，后端返回的提示在页面顶部显示一次，弹窗保持打开。
- 要几个字段一起满足的条件，仍然用顶部提示。例如数据权限要求受控表、部门列和本人列同时填写。

## 两种写法

| 写法 | 适用场景 | 代码位置 |
| --- | --- | --- |
| `requiredRule` 函数 | 仅需必填校验（自带去空格与动态多语言） | `modules/ai/views/shared/formRules.ts`（AI 中心十个页面） |
| `computed<FormRules>` 对象 | 必填叠加正则、长度或自定义格式校验 | 各系统管理页面（用户、角色与行政区划等） |

- 两种写法体验一致，新页面按是否需要格式校验直接选用。
- 提示文字必须走 i18n，中英文词条同步维护。

## 用 requiredRule 写 {#required-rule}

<div class="ms-steps">

### 引入函数

```ts
import { requiredRule } from '../shared/formRules'
```

### 给表单项加 prop 和 rules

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

第二个参数传 `true` 表示这是选择类的字段，提示变成「请选择」。

### 保存前先校验

```ts
async function save() {
  if (!(await formRef.value?.validate().catch(() => false))) return
  // 调用保存接口
}
```

### 打开弹窗时清掉旧提示

```ts
dialogVisible.value = true
nextTick(() => formRef.value?.clearValidate())
```

</div>

- 字段名要用 `$t` 取，词条放在 `zh.json` 和 `en.json` 的 `aiForm` 下。
- 直接传中文的话，英文界面会显示成「Please enter 名称」。
- 提示本身的词条是 `formRules.requiredInput` 和 `formRules.requiredSelect`。
- `requiredRule` 把只填了空格的输入也算成没填。

## 用 rules 对象写 {#rules-object}

格式校验要和必填一起写时，用 `rules` 对象。必填规则放在前面，格式规则放在后面。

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

- 这段来自行政区划页。空着时只显示第一条规则的提示。
- `rules` 包在 `computed` 里，切换语言后提示跟着变。
- 要把只填了空格也算成没填，给必填规则加上 `whitespace: true`。

::: warning 只写 required 不会校验
只写 `<ElFormItem required>`、不写 `prop` 时，Element Plus 只画星号，不做校验。空着提交会直接发到后端。
:::

::: details 表单校验常见避坑
- 打开编辑弹窗忘记 `nextTick(() => formRef.value?.clearValidate())`，会残留上一次的红字提示。
- 直接向 `requiredRule('名称')` 传入写死中文，会导致英文界面拼出混杂文案，必须传 `$t(...)`。
- `rules` 未包在 `computed` 里时，在线切换中英文后已渲染的校验提示不会随之刷新。
:::

## 下一步

<div class="ms-cards">

- [UI 自检](/pc/ui-check) 自动检查每个弹窗的校验提示有没有被挡住。
- [空状态](/pc/empty-state) 没有数据时页面显示什么。

</div>
