# 第一个缓存

这一节给笔记详情接口加上方法缓存，并在修改或删除后自动失效，再通过日志确认命中效果。

`mugsun-boot` 基于 JetCache 实现方法缓存，启动类已开启 `@EnableMethodCache`。

直接在 Service 方法上添加缓存注解即可生效。

<div class="ms-steps">

### 给 Service 添加注解

修改[上一节](./first-crud)的 `NoteService`，补充日志输出与三个缓存注解：

```java
private static final Logger log = LoggerFactory.getLogger(NoteService.class);

@Cached(name = "demo:note:", key = "#id", cacheType = CacheType.LOCAL,
        expire = 10, timeUnit = TimeUnit.MINUTES)
public Note get(Long id) {
    log.info("查询数据库 note id={}", id);
    return noteMapper.selectOneById(id);
}

@CacheInvalidate(name = "demo:note:", key = "#note.id")
public void edit(Note note) {
    noteMapper.update(note);
}

@CacheInvalidate(name = "demo:note:", key = "#id")
public void remove(Long id) {
    noteMapper.deleteById(id);
}
```

`@Cached` 按 SpEL 键缓存返回值，`@CacheInvalidate` 在更新或删除成功后自动清除对应缓存键。

### 重新构建并新建记录

重启后端后新建一条笔记，保存返回的 `ID`：

```bash
ID=$(curl -s -X POST http://localhost:8080/demo/note \
  -H "Authorization: $TOKEN" -H 'Content-Type: application/json' \
  -d '{"title":"缓存测试","content":"hello"}' | jq -r .data)
```

### 连续查询验证命中

```bash
for i in 1 2 3; do
  curl -s http://localhost:8080/demo/note/$ID -H "Authorization: $TOKEN" > /dev/null
done
```

预期后端日志只打印一次 `查询数据库 note id=...`，后两次请求直接命中内存缓存。

### 修改后验证失效

```bash
curl -s -X PUT http://localhost:8080/demo/note -H "Authorization: $TOKEN" \
  -H 'Content-Type: application/json' -d "{\"id\":\"$ID\",\"title\":\"再改一次\"}"
curl -s http://localhost:8080/demo/note/$ID -H "Authorization: $TOKEN"
```

更新触发 `@CacheInvalidate`，再次查询时会重新打印一次 `查询数据库`，返回修改后的标题。

</div>

## 租户隔离与缓存类型选型

全局 `tenantKeyConvertor` 会自动把当前租户编号拼进缓存键，无需手写进 `key`，不同租户之间不会串读数据。

| 缓存类型 | 存储位置 | 典型用途 |
| --- | --- | --- |
| `CacheType.LOCAL` | 当前实例 JVM 内存 | 字典、低频变更元数据与单机快速验证 |
| `CacheType.REMOTE` | 共享 Redis 集群 | 多实例一致性要求高的业务数据 |
| `CacheType.BOTH` | 本地内存 + Redis 二级缓存 | 系统参数（配合 `syncLocal = true` 跨节点失效广播） |

::: warning 多实例部署慎用纯本地缓存
`CacheType.LOCAL` 只作用于当前节点，单个节点的 `@CacheInvalidate` 无法清除其他节点缓存。

多实例场景请改用 `CacheType.REMOTE` 或 `CacheType.BOTH` + `syncLocal = true`。
:::

::: details 常见配置与排查
| 现象 | 原因与处理 |
| --- | --- |
| 同类内部调用未命中缓存 | `@Cached` 依赖 Spring AOP 代理，同类内部 `this.get(...)` 会绕过缓存 |
| 覆盖 `jetcache.remote.default` 启动报错 | 覆盖该节点时须同级保留 `type: redis.lettuce` 与 `broadcastChannel: mugsun` |
| 本地未起 Redis 能否运行 | `dev` 下自动降级为内存模拟缓存并告警，生产必须提供 Redis |
:::

## 下一步

<div class="ms-cards">

- [第一个定时任务](./first-job) 编写定时统计任务并了解多实例锁与租户上下文。
- [服务监控与缓存管理](/boot/features/monitor) 在管理后台查看和清理 Redis 缓存键。
- [常见问题](/guide/faq) 排查缓存与 Redis 配置异常。

</div>
