# 第一个 CRUD

从 Flyway 建表到五个带权限码的接口，一次跑通 MyBatis-Flex、Jackson 3 长整型防丢精度与租户列规范。

示例延续[上一节](./first-api)的 `com.mugsun.boot.note` 包，实体继承 `BaseEntity`。

## 编写代码

<div class="ms-steps">

### 添加 Flyway 迁移脚本

迁移脚本放在 `mugsun-boot-core/src/main/resources/db/migration/`。

已发布的 `V1__baseline.sql` 不可修改。

先检查目标数据库的迁移目录和 Java 迁移，按最大版本号顺延。若最高为 `V21`，可用 `V22__demo_note.sql`。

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

`id` 与后三列对应 `BaseEntity` 字段；若要多数据库部署，在对应方言目录补齐同号脚本。

需租户隔离的业务表追加 `tenant_id VARCHAR(12) NOT NULL DEFAULT '000000'`。

实体类同步声明 `tenantId` 字段即可生效。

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

启动类已扫描 `com.mugsun.boot.**.mapper`，定义接口即可注入，无需额外注解。

### 编写 Service

`mugsun-boot` 直接编写具体 Service 类，不写无意义的 `Service` / `ServiceImpl` 样板对：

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

写操作前调用 `sanitizeForInsert()` / `sanitizeForUpdate()` 清掉前端伪造的系统字段：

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

</div>

## 权限与全链路验证

内置 `admin` 角色默认持有全部权限码；其他角色须在「角色管理」授予 `demo:note:*`，规则见[权限与附件](/boot/permissions)。

重新构建并启动后端，沿用上一节的 `$TOKEN` 写入第一条笔记：

```bash
curl -s -X POST http://localhost:8080/demo/note \
  -H "Authorization: $TOKEN" -H 'Content-Type: application/json' \
  -d '{"title":"第一条笔记","content":"hello"}'
```

预期返回 64 位长整型主键（由 Jackson 3 自动序列化为字符串，避免浏览器丢精度）：

```json
{"code":200,"success":true,"data":"112171937707000102","msg":"操作成功","dataType":null}
```

继续验证详情、修改、分页与逻辑删除：

```bash
ID=112171937707000102
curl -s http://localhost:8080/demo/note/$ID -H "Authorization: $TOKEN"
curl -s -X PUT http://localhost:8080/demo/note -H "Authorization: $TOKEN" \
  -H 'Content-Type: application/json' -d "{\"id\":\"$ID\",\"title\":\"改过的标题\"}"
curl -s "http://localhost:8080/demo/note/page?pageNum=1&pageSize=10" -H "Authorization: $TOKEN"
curl -s -X DELETE http://localhost:8080/demo/note/$ID -H "Authorization: $TOKEN"
```

分页含 `records`、`pageNumber`、`pageSize`、`totalPage` 与 `totalRow`；删后再查返回「笔记不存在」。

::: details 新手常见踩坑排查
| 现象 | 原因与解决办法 |
| --- | --- |
| 漏加 `tenant_id` 导致数据跨租户可见 | 租户隔离只对含 `tenant_id VARCHAR(12)` 且实体声明 `tenantId` 的表生效 |
| 漏写 `@SaCheckPermission` | `/system/**` 下的写接口会被自动派生权限拦截；业务接口建议始终显式标注 |
| 修改旧迁移后启动报 Flyway 冲突 | 根目录先执行 `./mvnw clean` 清除 `target/` 残留，切勿改已发布 `V1__baseline.sql` |
| 非管理员调用返回 `403` | 在管理后台「菜单管理」补按钮权限码，并在「角色管理」勾选授权 |
:::

## 下一步

<div class="ms-cards">

- [第一个缓存](./first-cache) 给笔记详情加上 JetCache 缓存与修改自动失效。
- [代码生成](/boot/codegen/) 从建表语句一键产出完整后端代码、Vue 3 页面与菜单 SQL。
- [数据权限](/boot/datascope/) 给列表查询接入 `@DataScope` 行级过滤。

</div>
