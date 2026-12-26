# 第一个 CRUD

这一节新增一张笔记表，写出分页、详情、新增、修改与删除五个接口，并接入权限码校验。

持久层使用 MyBatis-Flex，实体继承 `BaseEntity`，代码延续[上一节](./first-api)的 `com.mugsun.boot.note` 包。

## 编写代码

<div class="ms-steps">

### 添加 Flyway 迁移脚本

脚本放在 `mugsun-boot-core/src/main/resources/db/migration/`。

已发布的 `V1__baseline.sql` 不可修改。

主库当前最高版本为 Java 迁移 `V17__gis_feature_wrap_index`，因此新增业务表从 `V18` 起递增：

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

`id` 与最后三列对应 `BaseEntity` 字段，多库部署时同步补齐各端方言同号脚本。

需租户隔离的业务表追加 `tenant_id VARCHAR(32) NOT NULL DEFAULT '000000'`。

实体类同步声明 `tenantId` 字段即可参与自动隔离。

### 定义实体与 Mapper

```java
// note/entity/Note.java
@Table("demo_note")
public class Note extends BaseEntity {

    private String title;
    private String content;

    // getter / setter 省略
}
```

```java
// note/mapper/NoteMapper.java
public interface NoteMapper extends BaseMapper<Note> {
}
```

启动类已自动扫描 `com.mugsun.boot.**.mapper`，不需要手动注册 Mapper。

### 编写 Service

`mugsun-boot` 约定直接写具体 Service 类，无需成对声明 `Service` 与 `ServiceImpl`。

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

### 编写控制器与权限码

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
            throw new ServiceException("笔记不存在");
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
            throw new ServiceException("笔记不存在");
        }
        note.sanitizeForUpdate();
        noteService.edit(note);
        return R.success("已保存");
    }

    @DeleteMapping("/{id}")
    @SaCheckPermission("demo:note:remove")
    public R<Void> remove(@PathVariable Long id) {
        noteService.remove(id);
        return R.success("已删除");
    }
}
```

`sanitizeForInsert()` 与 `sanitizeForUpdate()` 会清除前端提交的时间和删除标记，避免客户端伪造系统字段。

</div>

## 权限与验证

内置 `admin` 角色默认拥有全部权限码，其他角色须先在「角色管理」授予 `demo:note:*` 权限码，详见[权限与附件](/boot/permissions)。

重新构建并启动后端，沿用上一节的 `$TOKEN` 依次验证新增、查询、修改、分页和删除：

```bash
curl -s -X POST http://localhost:8080/demo/note \
  -H "Authorization: $TOKEN" -H 'Content-Type: application/json' \
  -d '{"title":"第一条笔记","content":"hello"}'
```

预期返回的新记录主键（长整型自动转为字符串，防止前端精度丢失）：

```json
{"code":200,"success":true,"data":"112171937707000102","msg":"操作成功","dataType":null}
```

继续调用查询、修改、分页和删除接口：

```bash
ID=112171937707000102
curl -s http://localhost:8080/demo/note/$ID -H "Authorization: $TOKEN"
curl -s -X PUT http://localhost:8080/demo/note -H "Authorization: $TOKEN" \
  -H 'Content-Type: application/json' -d "{\"id\":\"$ID\",\"title\":\"改过的标题\"}"
curl -s "http://localhost:8080/demo/note/page?pageNum=1&pageSize=10" -H "Authorization: $TOKEN"
curl -s -X DELETE http://localhost:8080/demo/note/$ID -H "Authorization: $TOKEN"
```

分页响应包含 `records`、`pageNumber`、`pageSize`、`totalPage` 与 `totalRow`。

删除后再次查询该主键，接口返回「笔记不存在」。

::: details 常见问题排查
| 现象 | 原因与处理 |
| --- | --- |
| 启动报 Flyway 版本冲突 | 修改或删除过旧脚本时，在根目录先运行 `./mvnw clean` 清理 `target/` 残留 |
| 新增后 `id` 为空 | 实体未继承 `BaseEntity`，或建表语句漏掉 `id BIGINT PRIMARY KEY` |
| 非管理员调用返回 `403` | 在管理后台「菜单管理」登记按钮权限码并在「角色管理」勾选授权 |
:::

## 下一步

<div class="ms-cards">

- [第一个缓存](./first-cache) 给笔记详情加上 JetCache 方法缓存与写后失效。
- [代码生成](/boot/codegen/) 从建表语句一键生成整套后端代码、管理后台页面与菜单 SQL。
- [数据权限](/boot/datascope/) 给业务列表接入 `@DataScope` 行级过滤。

</div>
