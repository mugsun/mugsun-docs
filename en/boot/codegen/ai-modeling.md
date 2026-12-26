# AI-assisted modeling

When you do not have a database table yet, describe the domain under **System Management -> Dynamic Tables** and let `AiModelService` generate an editable schema draft.

Nothing touches metadata or the database until a human reviews the draft and explicitly confirms it.

## Writing a description

In rule mode, put the English table name and label in the first segment, followed by one segment per column (English name, label, and type keyword), separated by commas, semicolons, or newlines:

```text
product_comment Product Comment; content Comment Text textarea, score Score int, author Author string, comment_time Comment Time datetime
```

Paste the description under **Rule Modeling** and click **Generate Draft** to inspect and edit every column:

![Rule modeling tab showing the description input above and generated draft columns below](/screenshots/codegen/gen-modeling-draft.png)

Type keywords determine the default Java type and Element Plus form control:

| Type keywords | Java type | Element Plus control |
| --- | --- | --- |
| `textarea`, `text`, description/notes | `String` | `ElInput` (multiline) |
| `decimal`, `money`, price/amount | `BigDecimal` | `ElInputNumber` |
| `long`, `bigint`, serial ID | `Long` | `ElInputNumber` |
| `int`, `integer`, count/score | `Integer` | `ElInputNumber` |
| `datetime`, `timestamp` | `LocalDateTime` | `ElDatePicker` |
| `date` | `LocalDate` | `ElDatePicker` |
| `boolean`, `switch`, flag | `Integer` | `ElSwitch` |
| `select`, status/type | `String` | `ElSelect` |

Columns without a type keyword default to `String` and a single-line input. The draft appends `id` and audit columns automatically, and `DdlService` also adds `tenant_id` when creating the physical table.

## Connecting an LLM

When `mugsun-boot-ai` is enabled and a chat model is configured, `AiModelService` delegates first to `GenAiDraftEnhancer` to produce structured drafts from plain natural language.

You can describe the table in plain prose (for example, "track daily store foot traffic and revenue"); the enhancer uses the default chat model configured in AI Center.

If the AI module is off, the LLM call fails, or returned identifiers fail validation, modeling falls back to the rule parser automatically.

::: tip Natural language with LLM enabled
The placeholder text on the page describes rule-parser syntax; once an LLM is configured, plain sentences work just as well.
:::

## Confirm and create the table

After reviewing the draft, choose one of two actions:

| Action | Behavior |
| --- | --- |
| Confirm and create (`build = true`) | Saves metadata and runs dialect-specific DDL in one transaction; DDL failure rolls back metadata too |
| Save metadata only (`build = false`) | Stores the draft so you can preview DDL and create the table later under **Dynamic Table Management** |

Table and column names must start with a lowercase letter and contain only lowercase letters, digits, and underscores. `DdlService` blocks creating or rebuilding protected tables:

| Protection type | Protected table names |
| --- | --- |
| Prefixes | `sys_`, `flyway_`, `flow_`, `qrtz_`, `act_`, `biz_`, `help_`, `viz_`, `ai_`, `gis_`, `track_` |
| Exact names | `gen_table`, `gen_column`, `gen_config`, `spatial_ref_sys` |

## Manage created tables

**Dynamic Table Management** lists all saved modeling tables with five actions:

| Action | Behavior |
| --- | --- |
| Column config | Edit columns; renaming generates `RENAME COLUMN`, adding generates `ADD COLUMN` |
| Preview DDL | Returns dialect-specific SQL without modifying the database |
| Create table | Runs `CREATE TABLE` when the physical table does not yet exist |
| Incremental sync | Executes `ADD` and `RENAME` statements while preserving existing rows |
| Force rebuild | Runs `DROP` + `CREATE` and wipes all rows (platform superadmin only) |

## Verify

Paste the sample description under **Rule Modeling** and click **Generate Draft**; adjust any inferred type or label directly in the table.

Click **Confirm and Create**, then switch to **Dynamic Table Management** to confirm `product_comment` is listed:

![Dynamic table management tab listing tables with column config, DDL preview, and create actions](/screenshots/codegen/gen-modeling-manage.png)

You can also test via API: `/system/gen/ai/draft` returns a draft without writing to the database, and passing `table`, `columns`, and `"build": true` to `/system/gen/ai/confirm` persists and creates the table:

```bash
curl -s -X POST http://localhost:8080/system/gen/ai/draft \
  -H "Authorization: $TOKEN" -H 'Content-Type: application/json' \
  -d '{"description":"product_comment Product Comment; score Score int"}'
```

Expected response: a JSON draft containing `table` metadata and `columns` (pre-populated with `id`, audit columns, and `tenant_id`).

::: details Tips for cleaner LLM modeling drafts
- Mention the table purpose, key numeric/date types, and status enum values in one paragraph (e.g., "Store inspection log with store code, inspection date, integer score, status enum pending/verified, and multiline remarks").
- Avoid protected prefixes (`sys_`, `ai_`, `gis_`, `track_`) or `DdlService` will reject table creation on confirm.
- Fields mentioning both date and time infer `LocalDateTime` first; switch back to `LocalDate` directly in the draft table if needed.
:::

## Next steps

<div class="ms-cards">

- [Import an existing table](./import) Fine-tune templates, dictionary bindings, and query options.
- [Preview and download](./output) Inspect generated full-stack code and unpack the zip into your repos.

</div>
