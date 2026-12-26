# Forms

The backend provides two form modes: drag-and-drop Form Designer stores submissions in `sys_form_data`, while Online Forms run zero-code CRUD directly against imported business tables.

![Form Designer page: design, fill, and view submission records for each form](/screenshots/pc/lowcode-forms.png)

## What it does

| Mode | API prefix | Data storage | Best for |
| --- | --- | --- | --- |
| Form Designer | `/system/form/*` | JSON in `sys_form_data` | Ad-hoc data capture and [workflow](./workflow) node forms |
| Online Forms | `/system/online-form/*` | Imported physical tables | Zero-code lists, filters, and CRUD |

- Form Designer integrates FormCreate for visual drag-and-drop fields, validation rules, and enable/disable controls.
- Online Forms reuse `gen_table` and `gen_column` metadata from [code generation](/en/boot/codegen/import), applying column edits immediately without restarts.
- `OnlineService.isRuntimeProtectedTable` automatically hides protected system tables from online form editing.

## Enable it

Both modes start automatically with the backend. To use Online Forms, first import your target business table in Code Generation.

## Use it

### Form Designer (FormCreate)

1. Open System Settings → Form Designer, create a form with a name and unique `formKey` (starts with a letter, immutable after creation).
2. Drag fields and validation rules onto the canvas and save (100 KB schema cap, 50 KB options cap).
3. Render the form via `GET /system/form/by-key/{formKey}` and submit data to `POST /system/form/submit-data/{formKey}`.

### Online Forms (zero-code CRUD)

1. Import a business table under Code Generation and choose which columns appear in lists, filters, and edit forms.
2. Open System Settings → Online Forms, pick the table, and perform paginated queries, inserts, updates, and deletes immediately.

## Notes

- Form Designer permissions are `sys:form:list`, `sys:form:save`, and `sys:form:remove`; Online Forms use `sys:online:list` and `sys:online:edit`.
- On `GET /system/form/data/{formKey}`, users without `sys:form:list` only see their own submissions.
- Deleting a form definition also removes its historical submission records within that tenant.
- Disabled forms reject new submissions; individual submission JSON payloads are capped at 20 KB.

## Verify

Inspect saved form definitions:

```sql
SELECT name, form_key, status FROM sys_form WHERE is_deleted = 0;
```

Inspect imported business tables available to Online Forms:

```sql
SELECT table_name, table_comment FROM gen_table WHERE is_deleted = 0;
```

## Next steps

<div class="ms-cards">

- [Workflow](./workflow) Bind custom forms to approval nodes with per-node field permissions.
- [Import existing tables](/en/boot/codegen/import) Import and configure table metadata for Online Forms.

</div>
