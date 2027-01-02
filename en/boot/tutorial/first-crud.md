# Your first CRUD

Go from a Flyway migration to five permission-guarded endpoints—exercising MyBatis-Flex, Jackson 3 safe 64-bit IDs, and tenant-column conventions end to end.

Continuing in `com.mugsun.boot.note` from [Your first API](./first-api), with entities extending `BaseEntity`.

## Write the code

<div class="ms-steps">

### Add a Flyway migration

Place schema changes in `mugsun-boot-core/src/main/resources/db/migration/`. Never edit the released `V1__baseline.sql`.

Check the target database's migration directory and any Java migrations first. Use the next number after the highest version. If the latest is `V21`, name this script `V22__demo_note.sql`.

```sql
-- V22__demo_note.sql
CREATE TABLE demo_note (
    id          BIGINT PRIMARY KEY,
    title       VARCHAR(100) NOT NULL,
    content     TEXT,
    create_time TIMESTAMP,
    update_time TIMESTAMP,
    is_deleted  INT NOT NULL DEFAULT 0
);
```

`id` and the last three columns back `BaseEntity`. For multi-database deployments, add the same version number under each dialect folder.

For tenant-isolated tables, include `tenant_id VARCHAR(12) NOT NULL DEFAULT '000000'` and declare `private String tenantId;` on the entity.

### Create the entity and Mapper

```java
// note/entity/Note.java
@Table("demo_note")
public class Note extends BaseEntity {

    private String title;
    private String content;

    // getters / setters omitted
}
```

```java
// note/mapper/NoteMapper.java
public interface NoteMapper extends BaseMapper<Note> {
}
```

The launcher already scans `com.mugsun.boot.**.mapper`, so no extra mapper registration is required.

### Write the Service

`mugsun-boot` uses concrete service classes directly without paired `Service`/`ServiceImpl` boilerplate:

```java
// note/NoteService.java
@Service
public class NoteService {

    private final NoteMapper noteMapper;

    public NoteService(NoteMapper noteMapper) {
        this.noteMapper = noteMapper;
    }

    public Page<Note> page(long pageNum, long pageSize, QueryWrapper query) {
        return noteMapper.paginate(pageNum, pageSize, query);
    }

    public Note get(Long id) {
        return noteMapper.selectOneById(id);
    }

    public void add(Note note) {
        noteMapper.insertSelective(note);
    }

    public void edit(Note note) {
        noteMapper.update(note);
    }

    public void remove(Long id) {
        noteMapper.deleteById(id);
    }
}
```

### Write the Controller with permissions

Call `sanitizeForInsert()` and `sanitizeForUpdate()` before writes so clients cannot spoof timestamps or logical-delete flags:

```java
// note/NoteController.java
@RestController
@RequestMapping("/demo/note")
@SaCheckLogin
public class NoteController {

    private final NoteService noteService;

    public NoteController(NoteService noteService) {
        this.noteService = noteService;
    }

    @GetMapping("/page")
    @SaCheckPermission("demo:note:query")
    public R<Page<Note>> page(@RequestParam(defaultValue = "1") long pageNum,
                              @RequestParam(defaultValue = "10") long pageSize) {
        QueryWrapper query = QueryWrapper.create().orderBy("id", false);
        return R.data(noteService.page(pageNum, Math.min(pageSize, 100), query));
    }

    @GetMapping("/{id}")
    @SaCheckPermission("demo:note:query")
    public R<Note> detail(@PathVariable Long id) {
        Note note = noteService.get(id);
        if (note == null) {
            throw new ServiceException("Note not found");
        }
        return R.data(note);
    }

    @PostMapping
    @SaCheckPermission("demo:note:add")
    public R<Long> add(@RequestBody Note note) {
        note.setId(null);
        note.sanitizeForInsert();
        noteService.add(note);
        return R.data(note.getId());
    }

    @PutMapping
    @SaCheckPermission("demo:note:edit")
    public R<Void> edit(@RequestBody Note note) {
        if (note.getId() == null || noteService.get(note.getId()) == null) {
            throw new ServiceException("Note not found");
        }
        note.sanitizeForUpdate();
        noteService.edit(note);
        return R.success("Saved");
    }

    @DeleteMapping("/{id}")
    @SaCheckPermission("demo:note:remove")
    public R<Void> remove(@PathVariable Long id) {
        noteService.remove(id);
        return R.success("Deleted");
    }
}
```

</div>

## Authorization and end-to-end verification

The built-in `admin` role holds every permission code; grant `demo:note:*` to other roles in **Role Management** ([Permissions & attachments](/en/boot/permissions)).

Rebuild and restart the backend, then reuse `$TOKEN` to create a note:

```bash
curl -s -X POST http://localhost:8080/demo/note \
  -H "Authorization: $TOKEN" -H 'Content-Type: application/json' \
  -d '{"title":"First note","content":"hello"}'
```

Expected response—Jackson 3 automatically serializes 64-bit IDs as strings so JavaScript clients never lose precision:

```json
{"code":200,"success":true,"data":"112171937707000102","msg":"Operation succeeded","dataType":null}
```

Verify detail, update, pagination, and logical delete:

```bash
ID=112171937707000102
curl -s http://localhost:8080/demo/note/$ID -H "Authorization: $TOKEN"
curl -s -X PUT http://localhost:8080/demo/note -H "Authorization: $TOKEN" \
  -H 'Content-Type: application/json' -d "{\"id\":\"$ID\",\"title\":\"Updated title\"}"
curl -s "http://localhost:8080/demo/note/page?pageNum=1&pageSize=10" -H "Authorization: $TOKEN"
curl -s -X DELETE http://localhost:8080/demo/note/$ID -H "Authorization: $TOKEN"
```

Paginated responses return `records`, `pageNumber`, `pageSize`, `totalPage`, and `totalRow`. Fetching the deleted ID returns `"Note not found"`.

::: details Common beginner pitfalls
| Symptom | Cause and fix |
| --- | --- |
| Rows leak across tenants | Tenant filtering activates only when the table has `tenant_id VARCHAR(12)` and the entity declares `tenantId` |
| Missing `@SaCheckPermission` | Write routes under `/system/**` trigger derived-code guards; always annotate business endpoints explicitly |
| Flyway duplicate/checksum error | Run `./mvnw clean` from the repo root to clear stale files in `target/`; never edit `V1__baseline.sql` |
| Non-admin caller gets `403` | Register button codes in **Menu Management** and grant them in **Role Management** |
:::

## Next steps

<div class="ms-cards">

- [Your first cache](./first-cache) Add JetCache method caching and automatic write invalidation.
- [Code generation](/en/boot/codegen/) Generate backend code, Vue 3 pages, and menu SQL directly from a table.
- [Data permissions](/en/boot/datascope/) Add `@DataScope` row filtering to business list queries.

</div>
