# Core 概述

[mugsun-core](https://github.com/mugsun/mugsun-core) 是 mugsun 后端的公共库，由一个 BOM、一个工具包和四个 Spring Boot Starter 组成。

引入后，接口就有了统一的响应格式、全局异常处理和 Sa-Token 注解鉴权。

它是依赖库，不能单独运行。可以运行的后端是 [mugsun-boot](/boot/)。

## 安装

最新版本是 `0.3.0`（Spring Boot 4），已发到 Maven Central，无需本地安装。需 JDK 21 和 Maven 3.9+。

在自己的工程里导入 BOM，再声明要用的 Starter：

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

还在用 Spring Boot 3 的工程用 `0.2.0`，见[留在 Spring Boot 3](/guide/upgrade/spring-boot-4#stay-on-3)。

::: warning 不要再用 0.1.0
Maven Central 上的 `0.1.0` 是最早的版本。它的接口加密和后面的版本不兼容，发布时的许可是 Apache-2.0。

从 `0.1.0` 升上来要改什么，见[升级说明](/guide/upgrade/core-0-2-0)。
:::

要用主干上还没发布的代码，先把 mugsun-core 装到本地仓库，再把版本号换成它根 `pom.xml` 里的版本：

```bash
git clone https://github.com/mugsun/mugsun-core.git && cd mugsun-core
mvn -B clean install -DskipTests
```

## 写一个接口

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
            throw new ServiceException("图书不存在");
        }
        return R.data(book);
    }
}
```

查到数据时，响应是这样的：

```json
{
  "code": 200,
  "success": true,
  "data": { "id": "277980892367867904", "title": "三体" },
  "msg": "操作成功",
  "dataType": null
}
```

`id` 是字符串。超出 ±2^53 的 `Long` 和 `BigInteger` 会序列化成字符串，长整型主键到了浏览器里不会丢精度。

其他情况不用自己处理，Starter 会转成同一种格式：

| 情况 | HTTP 状态码 | `code` |
| --- | --- | --- |
| 抛出 `ServiceException` | 200 | 400，也可以传入别的 `ResultCode` |
| 参数校验失败 | 400 | 400 |
| 未登录 | 401 | 401 |
| 没有权限或角色，或抛出 `ForbiddenException` | 403 | 403 |
| 地址不存在 | 404 | 404 |
| 请求方法不对 | 405 | 400 |
| 唯一约束冲突（需要 `mugsun-starter-mybatis`） | 400 | 400 |
| 其他没有捕获的异常 | 500 | 500 |

没有捕获的异常还会交给 `ErrorLogListener`。实现这个接口并注册成 Bean，就能把错误写进自己的日志表。

## 有哪些模块

| 模块 | 内容 |
| --- | --- |
| `mugsun-bom` | 锁定本仓库构件和第三方依赖的版本，比如 MyBatis-Flex、Sa-Token 和 JetCache |
| `mugsun-core-tool` | 统一响应 `R`、业务异常和树形工具，不依赖 Spring |
| `mugsun-starter-web` | 全局异常处理、注解鉴权和接口加解密，另有大整数序列化和 Excel 工具 |
| `mugsun-starter-mybatis` | MyBatis-Flex 和实体基类 `BaseEntity`，以及唯一约束冲突的处理 |
| `mugsun-starter-lock` | [分布式锁](#lock)，有注解和模板两种用法。有 Redis 用 Redis，没有就退回单机锁 |
| `mugsun-starter-i18n` | [多语言](#i18n)。提示语跟着请求的语言走，代码里的中文提示不用改 |

Starter 注册的 Bean 都可以覆盖。自己声明一个同类型的 Bean，Starter 的那个就不再生效。

## 继承实体基类

```java
@Table("book")
public class Book extends BaseEntity {
    private String title;
}
```

继承 `BaseEntity` 后，实体就有了自动生成的长整型主键 `id`。创建时间、更新时间和逻辑删除标记也由它维护。

保存前调用 `sanitizeForInsert()`，可以清掉请求体里带进来的时间和删除标记。

遇到唯一约束冲突时，接口返回「数据已存在，请勿重复提交」。响应里不带 SQL、约束名和字段值。

::: details 使用达梦数据库时
达梦的错误码 -6602、-6612 和 -6625 已经包含在内。

应用自己在 classpath 根目录放了 `sql-error-codes.xml` 时，会遮住本模块的那份，需要把达梦的条目抄过去。
:::

## 加密接口的请求和响应

在接口上加 `@ApiDecrypt` 会解密请求体，加 `@ApiEncrypt` 会加密响应里的 `data`。算法是 SM4-GCM。

```java
@ApiDecrypt
@ApiEncrypt
@PostMapping("/login")
public R<LoginVO> login(@RequestBody LoginDTO dto) {
    return R.data(authService.login(dto));
}
```

请求体要写成 `{"encryptData": "<密文>"}`。响应里的 `data` 是密文，`dataType` 的值是 `ENCRYPT`。

::: warning 不能代替 HTTPS
这只是传输混淆。密钥要下发给浏览器，对客户端不保密，密文也不防重放。
:::

密钥不配也能启动，第一次启动时会自动生成一个。用 Docker 或多个实例部署时要自己配置，见[密钥与加密](/boot/crypto-keys#接口传输密钥)。

## 分布式锁 {#lock}

引入 `mugsun-starter-lock` 后，同一件事在多个实例里同一时刻只有一个在做。不用写配置。

```java
// 同一个订单同时只能有一个在支付。别的请求最多等 3 秒，等不到就返回「操作正在进行中，请稍后再试」
@DistributedLock(key = "#orderId", waitTime = 3)
public void pay(Long orderId) {
    // ...
}

// 定时任务：多个实例里只让一个执行，别的实例这一次直接跳过
@Scheduled(cron = "0 0 3 * * *")
@DistributedLock(name = "job:log-clean", onFail = LockFailAction.SKIP)
public void clean() {
    // ...
}
```

工程里有 Redis 就把锁放在 Redis 里，没有就退回单机锁，启动时提醒一句。

::: warning 部署多个实例要有 Redis
单机锁只在一个实例内互斥。部署多个实例时要引入 `spring-boot-starter-data-redis`。

生产环境建议配 `mugsun.lock.type=redis`。这样没配 Redis 时会启动失败，不会悄悄退回单机锁。
:::

注解靠 Spring 代理生效，同一个类里自己调自己不会加锁。这种场合注入 `LockTemplate` 自己调。

租期、续期和全部配置项见仓库的 [README](https://github.com/mugsun/mugsun-core#分布式锁)。

## 多语言 {#i18n}

引入 `mugsun-starter-i18n` 后，接口返回的提示语跟着请求头 `Accept-Language` 走。不用写配置。

代码里已经写好的中文提示不用改，放一份翻译文件就行。

新建 `src/main/resources/i18n/messages_en.properties`。等号左边写代码里的中文原文，右边写译文：

```properties
用户不存在=User not found
用户 {0} 不存在=User {0} does not exist
```

代码照常写：

```java
// 整句固定的提示语不用改。英文请求返回 User not found，中文请求返回原文
throw new ServiceException("用户不存在");

// 带变量的句子用 I18n.get，变量的位置写 {0}、{1}
throw new ServiceException(I18n.get("用户 {0} 不存在", username));
```

几条约定：

- 请求没带 `Accept-Language`，或者带的语言都不支持，用默认语言。默认语言是简体中文。
- 支持哪些语言不用登记，有翻译文件的语言就支持。
- 找不到翻译不报错，原样返回。
- 只翻译统一响应 `R` 里的 `msg`，不动 `data`。
- 框架自己的提示语自带英文翻译，比如「操作成功」和「没有访问权限」。

前端要在请求头里带 `Accept-Language`。管理后台已经带了，切换界面语言后会跟着变。

校验注解、文案放数据库和全部配置项见仓库的 [README](https://github.com/mugsun/mugsun-core#多语言)。

## 目前的限制

- 需要 Spring Boot 4 和 JDK 21。还在用 Spring Boot 3 的工程见[升级到 Spring Boot 4](/guide/upgrade/spring-boot-4#stay-on-3)。
- JSON 仍用 Jackson 2，原因和注意事项见[升级到 Spring Boot 4](/guide/upgrade/spring-boot-4#jackson)。
- 只支持 Spring MVC，不支持 WebFlux。
- 分布式锁等锁时靠定时重试，不保证先来先得。
- 多语言按整句对翻译。用加号拼出来的句子对不上，要改成 `I18n.get` 的写法才会翻译。

## 下一步

<div class="ms-cards">

- [后端概述](/boot/) mugsun-boot 是这个库最主要的使用者。
- [架构](/guide/architecture) 各个仓库怎样组合在一起。
- [升级说明](/guide/upgrade/core-0-2-0) 从 `0.1.0` 升级时要改什么。
- [密钥与加密](/boot/crypto-keys) 接口传输密钥怎么配，前端怎么拿到。

</div>
