# Your first cache

Add JetCache method caching to note lookups, then watch application logs confirm cache hits, automatic invalidation on updates, and tenant key isolation.

`@EnableMethodCache` is already enabled on the launcher—annotate your service methods without writing Redis boilerplate.

<div class="ms-steps">

### Annotate the Service

Update `NoteService` from [Your first CRUD](./first-crud) with a logger and three annotations:

```java
private static final Logger log = LoggerFactory.getLogger(NoteService.class);

@Cached(name = "demo:note:", key = "#id", cacheType = CacheType.LOCAL,
        expire = 10, timeUnit = TimeUnit.MINUTES)
public Note get(Long id) {
    log.info("Querying database note id={}", id);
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

`@Cached` stores return values under a SpEL key, while `@CacheInvalidate` evicts stale entries immediately on update or delete.

### Rebuild and seed a note

Restart the backend, create one note, and store its `ID`:

```bash
ID=$(curl -s -X POST http://localhost:8080/demo/note \
  -H "Authorization: $TOKEN" -H 'Content-Type: application/json' \
  -d '{"title":"Cache test","content":"hello"}' | jq -r .data)
```

### Query three times and watch the logs

```bash
for i in 1 2 3; do
  curl -s http://localhost:8080/demo/note/$ID -H "Authorization: $TOKEN" > /dev/null
done
```

Expected log output: `Querying database note id=...` appears only once; calls 2 and 3 are served straight from cache.

### Update and verify invalidation

```bash
curl -s -X PUT http://localhost:8080/demo/note -H "Authorization: $TOKEN" \
  -H 'Content-Type: application/json' -d "{\"id\":\"$ID\",\"title\":\"Updated again\"}"
curl -s http://localhost:8080/demo/note/$ID -H "Authorization: $TOKEN"
```

The update fires `@CacheInvalidate`, so the next read logs a fresh database hit and returns the updated title.

</div>

## Tenant isolation and cache modes

The global `tenantKeyConvertor` prefixes every key with the active tenant ID automatically, preventing cross-tenant reads without touching your `key` expression.

| Cache type | Storage | When to choose it |
| --- | --- | --- |
| `CacheType.LOCAL` | Current JVM heap | Low-churn lookups and single-node prototypes |
| `CacheType.REMOTE` | Shared Redis | Multi-instance business data requiring strict consistency |
| `CacheType.BOTH` | Local heap + Redis | System params & dicts (pair with `syncLocal = true` for cluster eviction) |

::: warning Avoid LOCAL-only caches in multi-instance production
`CacheType.LOCAL` lives inside one JVM, so `@CacheInvalidate` on node A never evicts node B.

Use `CacheType.REMOTE` or `CacheType.BOTH` with `syncLocal = true` across multiple instances.
:::

::: details Common beginner pitfalls
| Symptom | Cause and fix |
| --- | --- |
| Self-calls ignore `@Cached` | Spring AOP proxies intercept external bean calls only; `this.get(...)` bypasses caching |
| Running locally without Redis | Under `dev`, `RedisDevFallbackEnvironmentPostProcessor` degrades to memory with a WARN; production requires Redis |
| Startup fails after editing `jetcache.remote.default` | Keep `type: redis.lettuce` and `broadcastChannel: mugsun` at the same YAML level |
| Inspecting or clearing live keys | Use **Cache Monitor** in the admin console for allowlisted key groups, or check `mugsun.redis.mode` |
:::

## Next steps

<div class="ms-cards">

- [Your first scheduled job](./first-job) Write a periodic job with distributed locks and virtual-thread tenant context.
- [Server monitor and cache](/en/boot/features/monitor) Inspect and flush allowlisted Redis key groups from the console.
- [FAQ](/en/guide/faq) Troubleshoot JetCache overrides and Redis startup errors.

</div>
