# Import an existing table

Already have tables in your database? Introspect their schema under **System Management -> Code Generation** and wire up templates, controls, and dictionaries in minutes.

Re-importing or clicking **Sync** refreshes columns incrementally from the live schema without overwriting your manual control or comment edits.

## Import workflow

<div class="ms-steps">

### Choose a datasource

Select the primary datasource or any registered external datasource that passed its connection probe.

### Pick a table and fill metadata

Choose a business table from the list (protected system tables are filtered out automatically), then fill in the module name, base package, table prefix, and author.

### Import metadata

Click **Import**. The backend introspects columns, infers Java types and Element Plus controls, and writes metadata to `gen_table` and `gen_column`.

</div>

Deleting a table configuration removes only the codegen metadata; it never drops the underlying database table.

Re-importing the same table or clicking **Sync** refreshes columns from the live schema while preserving your customized field settings.

## Datasources and presets

Two helper pages save repetitive configuration:

| Console page | Purpose & safeguards |
| --- | --- |
| System Management -> Gen Datasources | Register additional databases with connection probing, `JdbcUrlValidator` checks, encrypted password storage, and masked display |
| System Management -> Gen Schemes | Save reusable module, base package, prefix, and author presets; active presets prefill the import form |

## Column configuration

Click **Configure** on any imported row to customize template and column options:

![Column configuration dialog showing per-column comments, controls, dict codes, and visibility switches](/screenshots/codegen/gen-config.png)

| Setting | Details |
| --- | --- |
| Template category | Single table (`crud`), lazy tree (`tree` with parent field such as `parent_id`), or master-detail (`master` with child table and foreign key) |
| Column attributes | Customize Java types (`String`, `Long`, `BigDecimal`, `LocalDateTime`, etc.), labels, and Element Plus controls |
| Dictionary binding | Assign a dict code to select, radio, or checkbox fields so the generated view calls `useDict`; empty dict codes safely fall back to text inputs |
| Visibility toggles | Control whether each column appears in the table list, edit form, or search filters |

## Verify

After importing a table (or confirming a dynamic modeling table), click **Configure**, adjust a control or toggle, and click **Save**.

Open **Preview** on that row to confirm the generated files reflect your saved settings immediately.

::: details Troubleshooting missing tables and external datasources
- Table missing from the picker: tables with protected prefixes (`sys_`, `flyway_`, `flow_`, `ai_`, `gis_`, `track_`) are filtered out automatically.
- Refreshing after `ALTER TABLE`: click **Sync** on the existing row to pull in newly added columns while keeping your saved controls and dict bindings intact.
- External datasource rejected with `400`: verify the JDBC URL passes `JdbcUrlValidator` (no embedded protocols or risky parameters) and responds within the connection probe timeout.
:::

## Next steps

<div class="ms-cards">

- [Preview and download](./output) Inspect generated backend, frontend, and SQL files and download the zip.
- [Forms](/en/boot/features/form) Use imported table metadata directly as an online form without generating code.

</div>
