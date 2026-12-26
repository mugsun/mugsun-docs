# Your first cache

This tutorial adds method caching and write-through invalidation to note lookups, then verifies cache hits from application logs.

`mugsun-boot` integrates JetCache with `@EnableMethodCache` already enabled on the launcher, so annotations on service methods work immediately.

<div class="ms-steps">

### Annotate the Service

Update `NoteService` from [Your first CRUD](./first-crud) with a logger and three cache annotations:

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

`@Cached` stores return values under a SpEL key, while `@CacheInvalidate` evicts that entry after updates or deletes.

### Rebuild and create a note

Restart the backend, insert a new note, and capture its `ID`:

```bash
ID=$(curl -s -X POST http://localhost:8080/demo/note \
  -H "Authorization: $TOKEN" -H 'Content-Type: application/json' \
  -d '{"title":"Cache test","content":"hello"}' | jq -r .data)
```

### Query three times to verify cache hits

```bash
for i in 1 2 3; do
  curl -s http://localhost:8080/demo/note/$ID -H "Authorization: $TOKEN" > /dev/null
done
```

Expected outcome: `Querying database note id=...` appears only once in the logs; the second and third calls hit the cache.

### Update to verify invalidation

```bash
curl -s -X PUT http://localhost:8080/demo/note -H "Authorization: $TOKEN" \
  -H 'Content-Type: application/json' -d "{\"id\":\"$ID\",\"title\":\"Updated again\"}"
curl -s http://localhost:8080/demo/note/$ID -H "Authorization: $TOKEN"
```

The update triggers `@CacheInvalidate`, so the next read logs a fresh database query and returns the new title.

</div>

## Tenant isolation and cache types

The global `tenantKeyConvertor` prefixes every cache key with the active tenant ID automatically, preventing cross-tenant cache leaks without changing your `key` expression.

| Cache type | Storage | Typical use |
| --- | --- | --- |
| `CacheType.LOCAL` | Current JVM heap | Dictionaries, rarely changing lookups, single-node demos |
| `CacheType.REMOTE` | Shared Redis | Multi-instance business data requiring consistency |
| `CacheType.BOTH` | Local + Redis two-level | System parameters (pair with `syncLocal = true` for broadcast eviction) |

::: warning Avoid LOCAL-only caches across multiple instances
`CacheType.LOCAL` lives inside one JVM, so `@CacheInvalidate` on node A does not evict node B.

Use `CacheType.REMOTE` or `CacheType.BOTH` with `syncLocal = true` for multi-instance deployments.
:::

::: details Troubleshooting
| Symptom | Cause and fix |
| --- | --- |
| Self-calls bypass cache | `@Cached` relies on Spring AOP proxies; `this.get(...)` inside the same class skips the proxy |
| Startup fails after overriding `jetcache.remote.default` | Keep `type: redis.lettuce` and `broadcastChannel: mugsun` at the same YAML level |
| Running locally without Redis | In `dev` profile, Redis auto-degrades to in-memory mock cache with a warning; production requires Redis |
:::

## Next steps

<div class="ms-cards">

- [Your first scheduled job](./first-job) Add a periodic job with distributed locking and tenant context.
- [Server monitor and cache](/en/boot/features/monitor) Inspect and clear Redis keys in the admin console.
- [FAQ](/en/guide/faq) Troubleshoot common cache and Redis configuration errors.

</div>
