# Core overview

[mugsun-core](https://github.com/mugsun/mugsun-core) holds the shared libraries of the mugsun backend: one BOM, one utility package and four Spring Boot starters.

Once you add it, your endpoints get a unified response format, global exception handling and Sa-Token annotation-based authorization.

It is a library and cannot run on its own. The backend that runs is [mugsun-boot](/en/boot/).

## Install

The latest release is `0.3.0` on Spring Boot 4 and is published to Maven Central, so no local install is needed. You need JDK 21 and Maven 3.9+.

Import the BOM in your own project and declare the starters you need:

```xml
<dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>com.mugsun</groupId>
      <artifactId>mugsun-bom</artifactId>
      <version>0.3.0</version>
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

Projects still on Spring Boot 3 should use `0.2.0`. See [Stay on Spring Boot 3](/en/guide/upgrade/spring-boot-4#stay-on-3).

::: warning Do not use 0.1.0
`0.1.0` on Maven Central is the earliest release. Its API encryption is incompatible with later versions, and it was published under Apache-2.0.

For what changes when upgrading from `0.1.0`, see the [upgrade notes](/en/guide/upgrade/core-0-2-0).
:::

To use unreleased code from `main`, install `mugsun-core` into your local repository first and switch the version to the one in its root `pom.xml`:

```bash
git clone https://github.com/mugsun/mugsun-core.git && cd mugsun-core
mvn -B clean install -DskipTests
```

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

When the book is found, the response looks like this. `msg` is the library's built-in success message:

```json
{
  "code": 200,
  "success": true,
  "data": { "id": "277980892367867904", "title": "The Three-Body Problem" },
  "msg": "操作成功",
  "dataType": null
}
```

`id` is a string. A `Long` or `BigInteger` beyond ±2^53 is serialized as a string, so long primary keys keep their precision in the browser.

You do not handle the other cases yourself. The starter turns them into the same format:

| Case | HTTP status | `code` |
| --- | --- | --- |
| `ServiceException` is thrown | 200 | 400, or another `ResultCode` you pass in |
| Parameter validation fails | 400 | 400 |
| Not signed in | 401 | 401 |
| Missing permission or role, or `ForbiddenException` is thrown | 403 | 403 |
| URL not found | 404 | 404 |
| Wrong request method | 405 | 400 |
| Unique constraint conflict (needs `mugsun-starter-mybatis`) | 400 | 400 |
| Any other uncaught exception | 500 | 500 |

Uncaught exceptions are also passed to `ErrorLogListener`. Implement this interface and register it as a bean to write errors to your own log table.

## What modules it has

| Module | Contents |
| --- | --- |
| `mugsun-bom` | Pins the versions of this repository's artifacts and of third-party dependencies such as MyBatis-Flex, Sa-Token and JetCache |
| `mugsun-core-tool` | The unified response `R`, business exceptions and tree utilities. No Spring dependency |
| `mugsun-starter-web` | Global exception handling, annotation-based authorization and API encryption, plus big-integer serialization and Excel utilities |
| `mugsun-starter-mybatis` | MyBatis-Flex and the entity base class `BaseEntity`, plus unique constraint conflict handling |
| `mugsun-starter-lock` | [Distributed lock](#lock) via annotation or template; uses Redis when present and falls back to a local lock otherwise |
| `mugsun-starter-i18n` | [Internationalization](#i18n); translates response messages based on the request language without rewriting existing Chinese text |

Every bean a starter registers can be overridden. Declare a bean of the same type and the starter's bean no longer applies.

## Extend the entity base class

```java
@Table("book")
public class Book extends BaseEntity {
    private String title;
}
```

An entity that extends `BaseEntity` gets an auto-generated long primary key `id`. The base class also maintains the creation time, the update time and the logical delete flag.

Call `sanitizeForInsert()` before saving to clear any timestamps and delete flag that came in with the request body.

On a unique constraint conflict, the endpoint returns a fixed message that says the data already exists. The response contains no SQL, constraint name or field value.

::: details If you use a Dameng database
The Dameng error codes -6602, -6612 and -6625 are already included.

If your application puts its own `sql-error-codes.xml` in the classpath root, it hides the one from this module, and you need to copy the Dameng entries into yours.
:::

## Encrypt an endpoint's request and response

`@ApiDecrypt` on an endpoint decrypts the request body. `@ApiEncrypt` encrypts `data` in the response. The algorithm is SM4-GCM.

```java
@ApiDecrypt
@ApiEncrypt
@PostMapping("/login")
public R<LoginVO> login(@RequestBody LoginDTO dto) {
    return R.data(authService.login(dto));
}
```

The request body must be `{"encryptData": "<ciphertext>"}`. In the response, `data` is ciphertext and `dataType` is `ENCRYPT`.

::: warning Not a replacement for HTTPS
This is transport obfuscation only. The key is sent to the browser, so it is not secret from the client, and the ciphertext is not protected against replay.
:::

The application starts without a configured key and generates one on first start. With Docker or more than one instance you must configure the key yourself. See [Keys and encryption](/en/boot/crypto-keys#api-transport-key).

## Distributed lock {#lock}

With `mugsun-starter-lock`, only one instance performs a given operation at a time. No extra configuration is required.

```java
// Only one request pays the same order at once; others wait up to 3s before failing
@DistributedLock(key = "#orderId", waitTime = 3)
public void pay(Long orderId) {
    // ...
}

// Scheduled task: only one instance runs it while others skip this cycle
@Scheduled(cron = "0 0 3 * * *")
@DistributedLock(name = "job:log-clean", onFail = LockFailAction.SKIP)
public void clean() {
    // ...
}
```

When Redis is available, locks are stored in Redis; otherwise the starter falls back to a local lock with a startup warning.

::: warning Redis is required for multiple instances
Local locks only coordinate within a single instance. Add `spring-boot-starter-data-redis` when deploying multiple instances.

In production, set `mugsun.lock.type=redis` so startup fails instead of silently falling back to a local lock.
:::

The annotation works through Spring proxies, so self-invocation inside the same class does not acquire the lock. Inject `LockTemplate` for that case.

For lease time, renewal and all settings, see the repository [README](https://github.com/mugsun/mugsun-core/blob/main/README_EN.md).

## Internationalization {#i18n}

With `mugsun-starter-i18n`, response messages follow the `Accept-Language` request header with no extra configuration.

Existing Chinese messages in your code stay unchanged; add a translation file to support another language.

Create `src/main/resources/i18n/messages_en.properties` mapping the original Chinese message to its translation:

```properties
用户不存在=User not found
用户 {0} 不存在=User {0} does not exist
```

Keep writing code as before:

```java
// Fixed messages need no code change; English requests get "User not found"
throw new ServiceException("用户不存在");

// Messages with variables use I18n.get with {0}, {1} placeholders
throw new ServiceException(I18n.get("用户 {0} 不存在", username));
```

A few conventions:

- Requests without `Accept-Language`, or with unsupported languages, fall back to the default language (Simplified Chinese).
- Supported languages need no registration; adding a translation file enables that language.
- Missing translations never throw; the original text is returned as is.
- Only `msg` in the unified `R` response is translated; `data` is untouched.
- Built-in framework messages ship with English translations, such as success and permission errors.

Frontends should send `Accept-Language` on requests. The admin console already sends it and updates automatically when the UI language changes.

For validation annotations, database-backed messages and all settings, see the repository [README](https://github.com/mugsun/mugsun-core/blob/main/README_EN.md).

## Current limits

- It needs Spring Boot 4 and JDK 21. If your project is still on Spring Boot 3, see [Upgrading to Spring Boot 4](/en/guide/upgrade/spring-boot-4#stay-on-3).
- JSON still uses Jackson 2. See [Upgrading to Spring Boot 4](/en/guide/upgrade/spring-boot-4#jackson) for the reason and caveats.
- It supports Spring MVC only, not WebFlux.
- Distributed lock waiting retries on a schedule and does not guarantee strict FIFO order.
- Internationalization matches whole messages. Strings built with `+` will not match and should use `I18n.get`.

## Next steps

<div class="ms-cards">

- [Backend overview](/en/boot/) mugsun-boot is the main user of this library.
- [Architecture](/en/guide/architecture) How the repositories fit together.
- [Upgrade notes](/en/guide/upgrade/core-0-2-0) What to change when upgrading from `0.1.0`.
- [Keys and encryption](/en/boot/crypto-keys) How to set the API transport key and how the frontend gets it.

</div>
