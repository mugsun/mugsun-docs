# Code generation

Skip repetitive Entity, Mapper, Controller, and CRUD page boilerplate: start from an existing table or natural-language modeling to generate ready-to-build full-stack code and menu SQL.

Generated artifacts target Spring Boot 4, JDK 25, Jackson 3, MyBatis-Flex, and Vue 3 + Element Plus out of the box.

![Code generation page with the datasource and import controls on top and imported tables below](/screenshots/codegen/gen-list.png)

Sign in as a platform superadmin and open **System Management -> Code Generation** to pick a datasource, import tables, and preview or download code.

## Choose an entry point

<div class="ms-cards">

- [AI-assisted modeling](./ai-modeling) Start without a table: describe what you need, edit the draft, and run multi-dialect DDL after confirmation.
- [Import an existing table](./import) Start from an existing table: introspect columns, pick a template, and map Element Plus controls and dicts.
- [Preview and download](./output) Inspect generated MyBatis-Flex and Element Plus files tab by tab and download a ready-to-unpack zip.

</div>

AI-assisted modeling lives under **System Management -> Dynamic Tables**, while the other two steps live under **System Management -> Code Generation**. Both write to the same `gen_table` and `gen_column` metadata.

## Templates and dialect coverage

`GenRenderService` and `SqlDialect` cover common CRUD patterns across all supported database families:

| Dimension | Coverage |
| --- | --- |
| Backend stack | Spring Boot 4, MyBatis-Flex `BaseEntity`, `@SaCheckPermission`, `@RepeatSubmit`, and `@OperationLog` |
| Frontend stack | Vue 3, TypeScript, Element Plus tables and forms with automatic `useDict` bindings |
| Template modes | Single table (`crud`), lazy tree (`tree` implementing `INode`), and master-detail (`master`) |
| DDL dialects | PG family (PostgreSQL, openGauss, KingbaseES), Oracle family (Oracle, Dameng DM8), MySQL, SQL Server |

## Permissions and platform guard

Because code generation introspects database metadata and runs DDL, every `/system/gen*` endpoint requires platform superadmin (`000000` + `admin`) plus the matching permission code:

| Permission code | Purpose |
| --- | --- |
| `sys:gen:list` | List datasources, tables, and configs; generate modeling drafts |
| `sys:gen:import` | Import an existing table into codegen metadata |
| `sys:gen:edit` | Save column configs, sync metadata, and delete table configs |
| `sys:gen:preview` | Preview generated files, preview DDL statements, and download zip |
| `sys:gen:ddl` | Confirm drafts, create physical tables, run incremental sync, or force rebuild |
