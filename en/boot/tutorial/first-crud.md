# Your first CRUD

This tutorial adds a notes table and builds five endpoints—page, detail, create, update, and delete—with permission checks.

Persistence uses MyBatis-Flex with entities extending `BaseEntity`, continuing in `com.mugsun.boot.note` from [Your first API](./first-api).

## Write the code

<div class="ms-steps">

### Add a Flyway migration

Place schema changes under `mugsun-boot-core/src/main/resources/db/migration/`. Never edit the released `V1__baseline.sql`.

The highest built-in main-database migration is Java migration `V17__gis_feature_wrap_index`, so new tables start at `V18`:

```sql
-- V18__demo_note.sql
CREATE TABLE demo_note (
    id          BIGINT PRIMARY KEY,
    title       VARCHAR(100) NOT NULL,
    content     TEXT,
    create_time TIMESTAMP,
    update_time TIMESTAMP,
    is_deleted  INT NOT NULL DEFAULT 0
);
```

`id`, `create_time`, `update_time`, and `is_deleted` map to `BaseEntity`. For multi-database deployments, add the same version under each dialect folder.

For tenant-isolated tables, add `tenant_id VARCHAR(32) NOT NULL DEFAULT '000000'` and declare `tenantId` on the entity.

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

The application already scans `com.mugsun.boot.**.mapper`, so no extra registration is needed.

### Write the Service

`mugsun-boot` uses concrete service classes directly without paired `Service`/`ServiceImpl` interfaces.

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

`sanitizeForInsert()` and `sanitizeForUpdate()` strip timestamps and logical-delete flags from request payloads so clients cannot spoof system columns.

</div>

## Authorization and verification

The built-in `admin` role holds every permission code. Other roles must be granted `demo:note:*` in Role Management; see [Permissions & attachments](/en/boot/permissions).

Rebuild and restart the backend, then reuse `$TOKEN` from the previous section to test create, read, update, page, and delete:

```bash
curl -s -X POST http://localhost:8080/demo/note \
  -H "Authorization: $TOKEN" -H 'Content-Type: application/json' \
  -d '{"title":"First note","content":"hello"}'
```

Expected response (64-bit ID serialized as a string to preserve precision in browsers):

```json
{"code":200,"success":true,"data":"112171937707000102","msg":"Operation succeeded","dataType":null}
```

Continue testing detail, update, pagination, and delete:

```bash
ID=112171937707000102
curl -s http://localhost:8080/demo/note/$ID -H "Authorization: $TOKEN"
curl -s -X PUT http://localhost:8080/demo/note -H "Authorization: $TOKEN" \
  -H 'Content-Type: application/json' -d "{\"id\":\"$ID\",\"title\":\"Updated title\"}"
curl -s "http://localhost:8080/demo/note/page?pageNum=1&pageSize=10" -H "Authorization: $TOKEN"
curl -s -X DELETE http://localhost:8080/demo/note/$ID -H "Authorization: $TOKEN"
```

Paginated responses return `records`, `pageNumber`, `pageSize`, `totalPage`, and `totalRow`. Fetching the deleted ID returns "Note not found".

::: details Troubleshooting
| Symptom | Cause and fix |
| --- | --- |
| Flyway duplicate/checksum error | Run `./mvnw clean` from the repo root to clear stale scripts in `target/` |
| `id` is null after insert | Entity did not extend `BaseEntity` or table lacked `id BIGINT PRIMARY KEY` |
| HTTP `403` for non-admin user | Register button permission codes in Menu Management and grant them to the role |
:::

## Next steps

<div class="ms-cards">

- [Your first cache](./first-cache) Add JetCache method caching and invalidation to note lookups.
- [Code generation](/en/boot/codegen/) Generate backend code, admin console pages, and menu SQL from any table.
- [Data permissions](/en/boot/datascope/) Apply `@DataScope` row filtering to business queries.

</div>
