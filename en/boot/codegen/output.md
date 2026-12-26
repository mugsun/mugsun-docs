# Preview and download

Inspect every generated backend, frontend, and SQL file tab by tab under **System Management -> Code Generation**, then download the Zip Slip-verified archive straight into your repositories.

Every bundle ships with Spring Boot 4 annotations, MyBatis-Flex queries, Vue 3 + Element Plus views, and menu grant SQL.

![Code preview dialog showing tabs for each generated file with the entity class open](/screenshots/codegen/gen-preview.png)

## Generated file list

`GenRenderService` renders full-stack artifacts with jfinal Enjoy templates and packs them under `mugsun-boot/` and `mugsun-pc/` with built-in Zip Slip path validation.

Using module `system` and entity `ProductComment` as an example:

| Artifact | Path inside zip |
| --- | --- |
| Entity (`BaseEntity`) | `mugsun-boot/src/main/java/com/mugsun/boot/system/entity/ProductComment.java` |
| MyBatis-Flex Mapper | `mugsun-boot/src/main/java/com/mugsun/boot/system/mapper/ProductCommentMapper.java` |
| Controller (guarded & audited) | `mugsun-boot/src/main/java/com/mugsun/boot/system/controller/ProductCommentController.java` |
| Vue 3 + Element Plus view | `mugsun-pc/src/views/system/productcomment/index.vue` |
| TypeScript API & types | `mugsun-pc/src/api/system/productcomment/index.ts`, `type.ts` |
| Menu & button SQL | `sql/product_comment_menu.sql` |

Master-detail templates also emit the child Entity, child Mapper, and a coordinating `Service`.

::: warning Move backend files into the submodule
`mugsun-boot` is a multi-module project whose core sources live under `mugsun-boot/mugsun-boot-core/src/main/java/`. Move the unzipped Java files into the matching package directory inside `mugsun-boot-core` so Maven compiles them.
:::

## Generated endpoints and annotations

The generated controller maps to `/{module}/{businessKebab}` (for example `/system/productcomment`) with `@SaCheckLogin` at class level:

| Endpoint | Permission & built-in guards | Purpose |
| --- | --- | --- |
| `GET /page` | `@SaCheckPermission("{module}:{business}:list")` + `PageBounds` | Paginated query with bounded page size |
| `GET /detail?id=` | `@SaCheckPermission("{module}:{business}:list")` | Fetch a single record (with children for master-detail) |
| `GET /tree?parentId=` | `@SaCheckPermission("{module}:{business}:list")` | Tree template only; lazy-loads direct children and sets `hasChildren` |
| `POST /submit` | `@SaCheckPermission("{module}:{business}:save")` + `@RepeatSubmit` + `@OperationLog` | Create or update with `sanitizeForInsert/Update` |
| `POST /remove` | `@SaCheckPermission("{module}:{business}:remove")` + `@RepeatSubmit` + `@OperationLog` | Transactional batch delete with `PageBounds.requireBatchLimit` |

If rows also require department-level or owner-level filtering, add `@DataScope` and register the table as described in [Enable on an endpoint](/en/boot/datascope/annotation).

## Ship to your project

<div class="ms-steps">

### Unpack and place backend sources

Unpack `mugsun-gen-<tableId>.zip` beside `mugsun-boot` and `mugsun-pc`, then move the Java files into the matching package under `mugsun-boot-core`.

### Rebuild backend and frontend

Rebuild and restart `mugsun-boot` and `mugsun-pc` to confirm compilation and TypeScript checks pass.

### Run menu SQL and grant roles

Execute `sql/<table>_menu.sql` (includes `list`, `save`, and `remove` codes; adjust `parent_id` if needed), then grant the new menu and buttons under **Roles**.

</div>

## Verify

Click **Preview** on a configured row to inspect the `entity`, `mapper`, `controller`, `vue`, `api`, `type`, and `menu` tabs, then click **Download zip** to save the archive.

::: details 4-step post-unpack integration checklist
- Backend placement: verify Java files live under `mugsun-boot/mugsun-boot-core/src/main/java/...` and compile cleanly via `./mvnw -pl mugsun-boot-server -am compile`.
- Frontend placement: move `.vue` and `.ts` files into `mugsun-pc/src/` and run `pnpm typecheck` in `mugsun-pc`.
- Menu visibility: after running `sql/<table>_menu.sql`, grant the new menu and buttons under **Roles** and refresh the admin console.
- Row-level filtering: add `@DataScope` to the generated `GET /page` handler and register the table if department or owner scoping is required.
:::

## Next steps

<div class="ms-cards">

- [Your first CRUD](/en/boot/tutorial/first-crud) Compare generated files against the hand-written tutorial.
- [Enable on an endpoint](/en/boot/datascope/annotation) Add `@DataScope` row filtering to the generated pagination endpoint.

</div>
