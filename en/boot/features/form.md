# Forms

Build drag-and-drop JSON forms for workflows and data capture, or run zero-code CRUD directly over imported physical tables.

![Form Designer page: design, fill, and view submission records for each form](/screenshots/pc/lowcode-forms.png)

## What it does

| Mode | API prefix | Data storage | Best for |
| --- | --- | --- | --- |
| Form Designer | `/system/form/*` | JSON in `sys_form_data` | Ad-hoc data capture and [workflow](./workflow) node forms |
| Online Forms | `/system/online-form/*` | Imported physical tables | Zero-code lists, filters, and CRUD |

- Form Designer integrates FormCreate for visual drag-and-drop fields, validation rules, and enable/disable toggles.
- Online Forms reuse `gen_table` and `gen_column` metadata from [code generation](/en/boot/codegen/import), applying column updates immediately.
- `OnlineService.isRuntimeProtectedTable` automatically shields core system tables from runtime online-form edits.

## Enable it

Both modes start automatically with the backend. To use Online Forms, first import your target business table under Code Generation.

## Use it

### Form Designer (FormCreate)

1. Open System Settings → Form Designer and create a form with a name and unique `formKey` (starts with a letter, immutable after creation).
2. Drag fields and validation rules onto the canvas and save (100 KB schema cap, 50 KB options cap).
3. Fetch the form definition and submit JSON responses over HTTP:

```bash
# Fetch schema by formKey
curl -s http://localhost:8080/system/form/by-key/visit_apply -H "Authorization: $TOKEN"

# Submit form payload (20,000-char limit)
curl -s -X POST http://localhost:8080/system/form/submit-data/visit_apply \
  -H "Authorization: $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"visitor":"Alice","days":2}'
```

### Online Forms (zero-code CRUD)

1. Import a business table under Code Generation and choose which columns appear in lists, filters, and edit forms.
2. Open System Settings → Online Forms, pick the table, and run paginated queries, inserts, updates, and deletes immediately.
3. Or call the paginated runtime API directly:

```bash
curl -s "http://localhost:8080/system/online-form/page?tableId=1&pageNum=1&pageSize=10" \
  -H "Authorization: $TOKEN"
```

## Notes

- Form Designer permissions are `sys:form:list`, `sys:form:save`, and `sys:form:remove`; Online Forms use `sys:online:list` and `sys:online:edit`.
- On `GET /system/form/data/{formKey}`, users without `sys:form:list` only see their own submissions.
- Deleting a form definition also deletes its historical submission records in that tenant.
- Disabled forms reject new submissions; `formKey` cannot be renamed after creation.

::: details Production pitfalls: protected tables, reserved columns, and tenant fail-closed
- `OnlineService.isRuntimeProtectedTable` blocks core system tables so operators cannot mutate auth or permission tables through Online Forms.
- Runtime writes automatically strip reserved audit columns (`tenant_id`, `is_deleted`, `create_time`, `update_time`, `create_user`, `update_user`, `create_by`, `update_by`); the server populates ownership and timestamps itself.
- If an imported physical table lacks a `tenant_id` column, Online Forms treat it as a shared platform table and fail closed to platform super admin only, preventing cross-tenant reads or writes.
- Form Designer submissions cap at 20,000 characters; store large files in [Object storage](./storage) and save only their attachment IDs or URLs in the form payload.
:::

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
