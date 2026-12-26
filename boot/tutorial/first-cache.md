# 第一个缓存

给笔记详情加上 JetCache 方法缓存，通过日志亲眼验证缓存命中、修改自动失效与租户键自动隔离。

启动类已开启 `@EnableMethodCache`，在 Service 方法加上注解即可运行，无需手写 Redis 样板代码。

<div class="ms-steps">

### 给 Service 加上缓存注解

修改[上一节](./first-crud)的 `NoteService`，加入日志与三个注解：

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

`@Cached` 按 SpEL 键缓存结果，`@CacheInvalidate` 在修改或删除后立即清除旧键，避免脏读。

### 重启并写入一条测试记录

重新构建启动后端后新建一条笔记，记录返回的 `ID`：

```bash
ID=$(curl -s -X POST http://localhost:8080/demo/note \
  -H "Authorization: $TOKEN" -H 'Content-Type: application/json' \
  -d '{"title":"缓存测试","content":"hello"}' | jq -r .data)
```

### 连续查三次，确认命中缓存

```bash
for i in 1 2 3; do
  curl -s http://localhost:8080/demo/note/$ID -H "Authorization: $TOKEN" > /dev/null
done
```

预期后端日志只打印一次 `查询数据库 note id=...`，第 2、3 次请求直接从缓存返回。

### 修改后重查，确认自动失效

```bash
curl -s -X PUT http://localhost:8080/demo/note -H "Authorization: $TOKEN" \
  -H 'Content-Type: application/json' -d "{\"id\":\"$ID\",\"title\":\"再改一次\"}"
curl -s http://localhost:8080/demo/note/$ID -H "Authorization: $TOKEN"
```

更新触发 `@CacheInvalidate`，再次查询时日志重新出现一次 `查询数据库`，且响应返回新标题。

</div>

## 租户自动隔离与缓存类型选型

全局 `tenantKeyConvertor` 自动把当前租户编号拼进缓存键，业务注解无需手写租户前缀，不同租户天然隔离。

| 缓存类型 | 存储位置 | 适用场景 |
| --- | --- | --- |
| `CacheType.LOCAL` | 当前实例 JVM 内存 | 低频变更元数据、单机快速验证 |
| `CacheType.REMOTE` | 共享 Redis 集群 | 多实例强一致业务数据 |
| `CacheType.BOTH` | 本地内存 + Redis 二级缓存 | 系统参数与字典（配合 `syncLocal = true` 跨实例广播失效） |

::: warning 多实例生产环境慎用纯 LOCAL
`CacheType.LOCAL` 只存在本机内存，节点 A 的 `@CacheInvalidate` 不会清除节点 B。

多实例部署请改用 `CacheType.REMOTE` 或 `CacheType.BOTH` 加 `syncLocal = true`。
:::

::: details 新手常见踩坑排查
| 现象 | 原因与解决办法 |
| --- | --- |
| 同类内部调用不走缓存 | `@Cached` 靠 Spring AOP 代理生效，`this.get(...)` 绕过了代理，须经注入 Bean 调用 |
| 本地没起 Redis 也能跑 | `dev` 缺 Redis 时 `RedisDevFallbackEnvironmentPostProcessor` 自动降级内存并告警；生产强制 Redis |
| 覆盖 `jetcache.remote.default` 启动失败 | 覆盖该配置块时须同级保留 `type: redis.lettuce` 与 `broadcastChannel: mugsun` |
| 需要查看或手工清 Redis 键 | 打开管理后台「缓存监控」查看白名单键组，或排查 `mugsun.redis.mode` |
:::

## 下一步

<div class="ms-cards">

- [第一个定时任务](./first-job) 编写后台定时任务，配齐多实例分布式锁与虚拟线程租户传播。
- [服务监控与缓存管理](/boot/features/monitor) 在管理后台查看和清理允许的缓存键组。
- [常见问题](/guide/faq) 排查缓存覆盖与 Redis 启动报错。

</div>
