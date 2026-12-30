# Core overview

[mugsun-core](https://github.com/mugsun/mugsun-core) is the shared Spring Boot 4 kernel published on Maven Central—18 modules in `1.0.0` (1 BOM, 1 Spring-free tool library, and 16 Starters), growing to 19 modules on `main` (`1.1.0`).

Instead of copy-pasting response wrappers, global error handlers, 64-bit safe JSON rules, distributed locks, i18n, and API crypto across projects, import `mugsun-bom` once and pick the starters you need.

Every auto-configured bean can be overridden with your own bean. For the complete runnable backend built on top of it, see [Backend overview](/en/boot/).

## Installation

The `1.0.0` GA release is published on Maven Central for Spring Boot 4.1 and Jackson 3, requiring JDK 21 and Maven 3.9+.

Import `mugsun-bom` in `dependencyManagement` and pick the starters you need:

```xml
<dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>com.mugsun</groupId>
      <artifactId>mugsun-bom</artifactId>
      <version>1.0.0</version>
      <type>pom</type>
      <scope>import</scope>
    </dependency>
  </dependencies>
</dependencyManagement>

<dependencies>
  <dependency>
    <groupId>com.mugsun</groupId>
    <artifactId>mugsun-starter-web</artifactId>
  </dependency>
  <dependency>
    <groupId>com.mugsun</groupId>
    <artifactId>mugsun-starter-mybatis</artifactId>
  </dependency>
</dependencies>
```

:::: details Testing unreleased main changes
Clone the repo, install it to your local Maven repository, and match the version in the root `pom.xml`:

::: code-group

```bash [GitHub]
git clone https://github.com/mugsun/mugsun-core.git && cd mugsun-core
mvn -B clean install -DskipTests
```

```bash [Gitee (CN mirror)]
git clone https://gitee.com/mugsun/mugsun-core.git && cd mugsun-core
mvn -B clean install -DskipTests
```

:::
::::

## Write an endpoint

```java
@RestController
@RequestMapping("/book")
public class BookController {

    private final BookService bookService;

    public BookController(BookService bookService) {
        this.bookService = bookService;
    }

    @SaCheckPermission("book:view")
    @GetMapping("/{id}")
    public R<BookVO> detail(@PathVariable Long id) {
        BookVO book = bookService.detail(id);
        if (book == null) {
            throw new ServiceException("Book not found");
        }
        return R.data(book);
    }
}
```

A successful response uses the unified `R<T>` envelope:

```json
{
  "code": 200,
  "success": true,
  "data": { "id": "277980892367867904", "title": "The Three-Body Problem" },
  "msg": "Operation succeeded",
  "dataType": null
}
```

`Long` and `BigInteger` values outside JavaScript's safe integer range (±2^53) serialize as strings so IDs never lose precision in the browser.

Common failures are handled globally without boilerplate in controllers:

| Case | HTTP status | `code` |
| --- | --- | --- |
| `ServiceException` thrown | 200 | 400 (or custom `ResultCode`) |
| Validation failure | 400 | 400 |
| Not signed in | 401 | 401 |
| Missing permission/role, or `ForbiddenException` | 403 | 403 |
| Path not found | 404 | 404 |
| Method not allowed | 405 | 400 |
| Unique constraint violation (requires `mugsun-starter-mybatis`) | 400 | 400 |
| Any other uncaught exception | 500 | 500 |

Uncaught exceptions also notify `ErrorLogListener`. Register a bean implementing this interface to persist error logs in your own store.

## All 18 / 19 modules

Maven Central `1.0.0` ships 1 BOM, 1 Spring-free tool library, and 16 Starters; `main` (`1.1.0`) adds `mugsun-starter-datasource`. Every default bean can be overridden by declaring a bean of the same type.

| Module | Role |
| --- | --- |
| `mugsun-bom` | Pins versions for all modules and core third-party dependencies |
| `mugsun-core-tool` | `R` response wrapper, business exceptions, tree helpers, and cross-module context SPI (zero Spring deps) |
| `mugsun-starter-web` | Global exception handler, Jackson 3 safe integer serialization, `@MugsunView`, auth annotations, and SM4-GCM API crypto |
| `mugsun-starter-mybatis` | MyBatis-Flex setup, `BaseEntity`, and cross-dialect unique-constraint handling |
| `mugsun-starter-datasource` | (New in `1.1.0`) Declarative `@ReadOnly` read/write split, `WriteStickyFilter`, and `ReadReplicaHealthTracker` failover |
| `mugsun-starter-lock` | [Distributed locks](#lock) via annotation or `LockTemplate`, falling back to local locks without Redis |
| `mugsun-starter-i18n` | [Internationalization](#i18n) translating response messages by `Accept-Language` without rewriting Chinese strings |
| `mugsun-starter-cache` | JetCache Redis URI assembly, dev fallback without Redis, and `RedisScanSupport` |
| `mugsun-starter-excel` | FastExcel import/export with streaming output and `ExcelRowHook` |
| `mugsun-starter-doc` | Zero-boilerplate SpringDoc OpenAPI grouping, disabled by default in production |
| `mugsun-starter-observability` | Fail-closed Actuator endpoint gating and `LogSecretsMasking` log redaction |
| `mugsun-starter-trace` | W3C `traceparent` and `X-Trace-Id` propagation across Servlet, WebFlux, `RestClient`, and OTLP bridging |
| `mugsun-starter-http` | Declarative HTTP client on `HttpServiceProxyFactory` with retries and bulkheads |
| `mugsun-starter-mq` | Unified messaging facade (off by default) for local dispatch, Redis Stream groups, and cluster broadcast |
| `mugsun-starter-tx` | Distributed transaction facade (off by default): local bridge, Transactional Outbox (`relay-enabled`), and Seata XID |
| `mugsun-starter-xss` | Jsoup-based form and JSON inbound XSS filter (off by default) with `@XssIgnore` |
| `mugsun-starter-holidays` | Statutory holiday and workday calendar with YAML defaults and dynamic overrides |
| `mugsun-starter-cloud` | Spring Cloud, Nacos, OpenFeign, and Sentinel integration module |
| `mugsun-starter-test` | Singleton PostgreSQL 16 and Redis 7 Testcontainers base classes for integration tests |

### Core versions managed by the BOM

`mugsun-bom` `1.0.0` is published on Maven Central; `main` (`1.1.0`) advances the baseline to Spring Boot `4.1.4`. Build-time Maven Enforcer rules block Jackson 2 auto-configuration and legacy BouncyCastle `jdk15on`.

| Category | Components and pinned versions (`1.0.0` / main `1.1.0`) |
| --- | --- |
| Platform | JDK `21`, Spring Boot `4.1.3` / `4.1.4`, Tomcat `11.0.29` / `11.0.30` |
| Serialization | Jackson 3 `3.1.8` / `3.1.9` (primary), Jackson 2 `2.21.8` / `2.21.9` (middleware only) |
| Data & cache | MyBatis-Flex `1.11.8`, JetCache `2.7.9` |
| Auth & security | Sa-Token `1.46.0`, BouncyCastle `1.85.2` (`jdk18on`), Jsoup `1.23.2` |
| Business engines | Warm-Flow `1.8.9`, PowerJob `5.1.7`, LiteFlow `2.16.3`, FastExcel `1.3.0` |
| Cloud & test | Spring Cloud `2025.1.5`, Nacos `3.2.4`, Resilience4j `2.4.0`, SpringDoc `3.1.1`, jqwik `1.9.3` |

## Base entity and common utilities

```java
@Table("book")
public class Book extends BaseEntity {
    private String title;
}
```

Extending `BaseEntity` adds an auto-generated `Long` primary key `id`, timestamps, and a logical-delete flag.

Call `sanitizeForInsert()` before inserts and `sanitizeForUpdate()` before updates so request bodies cannot spoof timestamps or delete flags.

Database unique-constraint conflicts return a clean duplicate-data message without exposing SQL, constraint names, or values.

```java
// Tree building: nodes implement INode<T>; second argument is root parentId
List<Menu> tree = TreeUtil.build(menus, 0L);

// Excel read/write: map columns with @ExcelProperty (requires mugsun-starter-excel)
List<BookRow> rows = ExcelUtil.read(file, BookRow.class);
ExcelUtil.export(response, "Books", "Sheet1", rows, BookRow.class);
```

::: details Handling unique-constraint errors on Dameng DM8
Dameng error codes `-6602`, `-6612`, and `-6625` are built into the starter.

If your app puts a custom `sql-error-codes.xml` at the classpath root, it shadows the starter copy—copy those Dameng codes into yours.
:::

## Encrypt an endpoint's request and response

Annotate an endpoint with `@ApiDecrypt` to decrypt request bodies and `@ApiEncrypt` to encrypt response `data` using SM4-GCM.

```java
@ApiDecrypt
@ApiEncrypt
@PostMapping("/login")
public R<LoginVO> login(@RequestBody LoginDTO dto) {
    return R.data(authService.login(dto));
}
```

Encrypted requests wrap the payload as `{"encryptData": "<ciphertext>"}`; encrypted responses put the ciphertext in `data` and set `dataType` to `ENCRYPT`.

The ciphertext format is `base64(12-byte IV || ciphertext || 16-byte auth tag)`, so tampered payloads fail decryption.

::: warning Does not replace HTTPS
This is transport obfuscation only. The symmetric key is delivered to browsers and does not prevent replay attacks—always run HTTPS in production.
:::

When left unconfigured, first startup generates a 16-byte key under `~/.mugsun/api-transport.key` and reuses it across restarts.

Containers without a mounted volume and multi-instance deployments must configure `mugsun.crypto.api-key`; see [API transport key](/en/boot/crypto-keys#api-transport-key).

## Distributed locks {#lock}

Add `mugsun-starter-lock` with zero extra config: it uses Redis when present and falls back to an in-process lock with a startup warning otherwise.

```java
// Only one concurrent payment per order; other callers wait up to 3 seconds
@DistributedLock(key = "#orderId", waitTime = 3)
public void pay(Long orderId) {
    // ...
}

// Scheduled job: only one instance runs, others skip cleanly
@Scheduled(cron = "0 0 3 * * *")
@DistributedLock(name = "job:log-clean", onFail = LockFailAction.SKIP)
public void clean() {
    // ...
}
```

Self-invocation inside the same class bypasses Spring proxies; inject `LockTemplate` for those paths:

```java
lockTemplate.run("order:pay:" + orderId, Duration.ofSeconds(3), () -> pay(orderId));
boolean ran = lockTemplate.tryRun("job:log-clean", this::clean);
```

| Property | Default | Description |
| --- | --- | --- |
| `mugsun.lock.type` | `auto` | `auto` detects Redis; `redis` fails startup if Redis is missing; `local` forces in-JVM locks |
| `mugsun.lock.key-prefix` | `lock:` | Redis key prefix (`mugsun-boot` overrides this to `mugsun:`) |
| `mugsun.lock.lease-time` | `30s` | Auto-renewed lease duration when `leaseTime` is omitted |
| `mugsun.lock.retry-interval` | `100ms` | Polling interval while waiting for a lock |

::: warning Lock to Redis mode in multi-instance production
In-process locks only protect a single JVM. Set `mugsun.lock.type=redis` in production so a missing Redis setup fails fast instead of falling back silently.
:::

## Internationalization {#i18n}

Add `mugsun-starter-i18n` to translate response messages according to `Accept-Language` without changing existing Chinese messages in code.

Create `src/main/resources/i18n/messages_en.properties` mapping source phrases to translations:

```properties
用户不存在=User not found
用户 {0} 不存在=User {0} does not exist
```

Controllers and validation annotations stay readable, and parameterized messages use `I18n.get`:

```java
throw new ServiceException("用户不存在");
throw new ServiceException(I18n.get("用户 {0} 不存在", username));
```

| Rule | Behavior |
| --- | --- |
| Locale matching | Defaults to `zh-CN`; any locale with a bundle file is active; missing keys fall back verbatim |
| Scope | Translates `R.msg` only and leaves `R.data` untouched; built-in framework messages include English |
| Database bundles | Register a `MessageProvider` bean to load copy from cache/DB with file fallback on errors |
| Background & WebFlux | Scheduled jobs and non-Servlet apps call `I18n.negotiate` and `I18n.translate` explicitly |

Clients send `Accept-Language`; the admin console updates this header automatically when switching languages.

## Current limitations

- Requires Spring Boot 4.1 and JDK 21 with Jackson 3 (`tools.jackson`) as the business JSON pipeline; see [Spring Boot 4 & Jackson 3](/en/guide/upgrade/spring-boot-4).
- `mugsun-starter-web` targets Spring MVC, whereas `mugsun-starter-trace` and `mugsun-starter-i18n` also support WebFlux.
- Distributed locks poll on a retry interval rather than strict FIFO; back critical writes with unique constraints or optimistic locking.
- Translation matches complete phrases; concatenated strings must be converted to `I18n.get` placeholders.

## Next steps

<div class="ms-cards">

- [Backend overview](/en/boot/) See `mugsun-boot`, the primary consumer of `mugsun-core`.
- [Architecture](/en/guide/architecture) How the repositories fit together.
- [Versions](/en/guide/upgrade/) Full `1.0.0` release matrix and upgrade notes.
- [Keys and encryption](/en/boot/crypto-keys) Configure API transport keys and client bootstrap.

</div>
