# Core 概述

[mugsun-core](https://github.com/mugsun/mugsun-core) 是发布在 Maven Central 的 Spring Boot 4 公共内核。

正式版 `2.0.0` 共 19 个模块（1 个 BOM、1 个工具包与 17 个 Starter），已发布 Maven Central。

不必在每个新工程反复复制统一响应、异常处理、长整型序列化、分布式锁、多语言与加解密样板代码。

引入 `mugsun-bom` 后按需挑 Starter，所有默认 Bean 都支持同名覆盖；完整可运行后端见 [mugsun-boot](/boot/)。

`mugsun-starter-web` **仅适用于 Spring MVC**。WebFlux 服务跳过它，按需选用 `trace` 和 `i18n`。

## 安装

`2.0.0` 已发布到 Maven Central，需 JDK 25 LTS、Spring Boot `4.1.4` 与 Jackson `3.1.9`。

先在 `dependencyManagement` 导入 `mugsun-bom`，再按需引入 Starter：

```xml
<dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>com.mugsun</groupId>
      <artifactId>mugsun-bom</artifactId>
      <version>2.0.0</version>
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

:::: details 本地修改源码联调
克隆仓库并安装到本地 Maven 仓库，再将工程里的版本号与根 `pom.xml` 对齐：

::: code-group

```bash [Gitee（国内推荐）]
git clone https://gitee.com/mugsun/mugsun-core.git && cd mugsun-core
mvn -B clean install -DskipTests
```

```bash [GitHub]
git clone https://github.com/mugsun/mugsun-core.git && cd mugsun-core
mvn -B clean install -DskipTests
```

:::
::::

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

查询成功时，接口返回统一结构 `R<T>`：

```json
{
  "code": 200,
  "success": true,
  "data": { "id": "277980892367867904", "title": "三体" },
  "msg": "操作成功",
  "dataType": null
}
```

超出 JavaScript 安全整数范围（`±(2^53 - 1)`）的 `Long` 与 `BigInteger` 会自动转为字符串，防止前端丢精度。

常见异常由全局处理器统一拦截，无需在控制器重复捕获：

| 情况 | HTTP 状态码 | `code` |
| --- | --- | --- |
| 抛出 `ServiceException` | 200 | 400（或自定义 `ResultCode`） |
| 参数校验失败 | 400 | 400 |
| 未登录 | 401 | 401 |
| 缺少权限或角色，或抛出 `ForbiddenException` | 403 | 403 |
| 地址不存在 | 404 | 404 |
| 请求方法不支持 | 405 | 400 |
| 数据库唯一约束冲突（需 `mugsun-starter-mybatis`） | 400 | 400 |
| 其他未捕获异常 | 500 | 500 |

未捕获异常还会回调 `ErrorLogListener`。注册一个自定义 Bean 实现该接口，即可把异常落库。

## 6 套 Starter 推荐组合

先导入 `mugsun-bom`，再给下表中的短名加上 `mugsun-starter-` 前缀。

| 场景 | 推荐组合 | 用途 |
| --- | --- | --- |
| Spring MVC 接口 | `web` + `doc` | 统一异常处理，生成 OpenAPI 文档 |
| 读写分离的增删改查 | `mybatis` + `datasource` | 复用实体基类，按读写路由 |
| 缓存定时任务结果 | `cache` + `lock` | 配合 Redis 缓存结果并跨节点互斥 |
| 多语言 MVC 应用 | `web` + `i18n` | 按请求语言翻译提示 |
| 服务间调用 | `http` + `trace` | 声明式客户端与链路追踪 |
| 异步写入 | `tx` + `mq` | 按需开启 Outbox 并配置消息投递 |

## 19 个模块总览

Maven Central `2.0.0` 含 1 BOM、1 工具包与 17 个 Starter，所有默认 Bean 均支持同名覆盖。

| 模块 | 作用 |
| --- | --- |
| `mugsun-bom` | 锁定全部模块及核心第三方依赖版本 |
| `mugsun-core-tool` | 统一响应 `R`、业务异常、树形工具与跨模块上下文 SPI，零 Spring 依赖 |
| `mugsun-starter-web` | 全局异常处理、Jackson 3 大整数安全序列化、`@MugsunView` 视图过滤、鉴权与 SM4-GCM 加解密 |
| `mugsun-starter-mybatis` | MyBatis-Flex 集成、`BaseEntity` 实体基类与多数据库唯一约束冲突处理 |
| `mugsun-starter-datasource` | 声明式 `@ReadOnly` 读写分离、`WriteStickyFilter` 主库粘滞与 `ReadReplicaHealthTracker` 探活降级 |
| `mugsun-starter-lock` | [分布式锁](#lock)，提供注解与 `LockTemplate`，无 Redis 时自动降级为单机锁 |
| `mugsun-starter-i18n` | [多语言](#i18n)，按 `Accept-Language` 自动翻译提示语，中文源码无需改动 |
| `mugsun-starter-cache` | JetCache Redis URI 自动合成、开发态无 Redis 降级与 `RedisScanSupport` |
| `mugsun-starter-excel` | FastExcel 导入导出，支持流式写出与 `ExcelRowHook` 行级扩展 |
| `mugsun-starter-doc` | SpringDoc OpenAPI 零样板配置，支持分组与生产默认关闭 |
| `mugsun-starter-observability` | Actuator 端点 fail-closed 门控与日志凭证出口脱敏 `LogSecretsMasking` |
| `mugsun-starter-trace` | W3C `traceparent` 与 `X-Trace-Id` 传播，覆盖 Servlet、WebFlux、`RestClient` 与 OTLP 桥接 |
| `mugsun-starter-http` | 基于 `HttpServiceProxyFactory` 的声明式 HTTP 客户端，内置重试与舱壁 |
| `mugsun-starter-mq` | 统一消息门面（默认关闭），支持本地分发、Redis Stream 消费组与集群广播 |
| `mugsun-starter-tx` | 分布式事务门面（默认关闭），支持本地事务桥接、Transactional Outbox（含 `relay-enabled`）与 Seata XID |
| `mugsun-starter-xss` | 基于原生 Jsoup 的表单与 JSON 入站 XSS 防护（默认关闭），支持 `@XssIgnore` |
| `mugsun-starter-holidays` | 中国法定节假日与调休工作日历，支持 YAML 与动态覆写 |
| `mugsun-starter-cloud` | Spring Cloud、Nacos、OpenFeign 与 Sentinel 适配模块 |
| `mugsun-starter-test` | PostgreSQL 16 与 Redis 7 Testcontainers 单例容器与集成测试基类 |

### BOM 托管的核心版本

`mugsun-bom` `2.0.0` 锁定 Spring Boot `4.1.4` 与 Jackson `3.1.9` 基线。

构建期由 Enforcer 拦截 Jackson 2 自动配置与旧版 `jdk15on`。

| 分类 | 组件与锁定版本（`2.0.0`） |
| --- | --- |
| 基础平台 | JDK `25`、Spring Boot `4.1.4`、Tomcat `11.0.30` |
| 序列化 | Jackson 3 `3.1.9`（主管道），Jackson 2 `2.21.9`（中间件） |
| 持久层与缓存 | MyBatis-Flex `1.11.8`、JetCache `2.7.9` |
| 认证与安全 | Sa-Token `1.46.0`、BouncyCastle `1.85.2`（`jdk18on`）、Jsoup `1.23.2` |
| 业务引擎 | Warm-Flow `1.8.9`、PowerJob `5.1.7`、LiteFlow `2.16.3`、FastExcel `1.3.0` |
| 治理与测试 | Spring Cloud `2025.1.5`、Nacos `3.2.4`、Resilience4j `2.4.0`、SpringDoc `3.1.1`、jqwik `1.9.3` |

## 实体基类与常用工具

```java
@Table("book")
public class Book extends BaseEntity {
    private String title;
}
```

继承 `BaseEntity` 后，实体自动拥有长整型主键 `id`、创建时间、更新时间和逻辑删除标记。

保存前调用 `sanitizeForInsert()`，修改前调用 `sanitizeForUpdate()`，可清除请求体传入的时间与删除标记。

数据库触发唯一约束冲突时，接口统一返回「数据已存在，请勿重复提交」，不暴露 SQL、约束名或字段值。

```java
// 树构建：节点类实现 INode<T>，第二个参数是根节点 parentId
List<Menu> tree = TreeUtil.build(menus, 0L);

// Excel 读写：列映射由 @ExcelProperty 声明（需 mugsun-starter-excel）
List<BookRow> rows = ExcelUtil.read(file, BookRow.class);
ExcelUtil.export(response, "图书", "Sheet1", rows, BookRow.class);
```

::: details 使用达梦数据库处理唯一约束冲突
模块已内置达梦错误码 `-6602`、`-6612` 与 `-6625`。

若应用在 classpath 根目录放置了自定义 `sql-error-codes.xml`，会覆盖内置文件，请同步补入上述达梦条目。
:::

## 加密接口的请求和响应

在控制器方法加 `@ApiDecrypt` 解密请求体，加 `@ApiEncrypt` 加密响应里的 `data`，统一使用 SM4-GCM 算法。

```java
@ApiDecrypt
@ApiEncrypt
@PostMapping("/login")
public R<LoginVO> login(@RequestBody LoginDTO dto) {
    return R.data(authService.login(dto));
}
```

加密请求体格式为 `{"encryptData": "<密文>"}`；加密响应的 `data` 为密文字符串，`dataType` 为 `ENCRYPT`。

密文编码格式为 `base64(12 字节 IV ‖ 密文 ‖ 16 字节认证标签)`，篡改密文会导致解密失败。

::: warning 不能代替 HTTPS
接口传输加密只做传输混淆。对称密钥需要下发到浏览器，对客户端不保密，密文也不防重放，生产必须走 HTTPS。
:::

密钥留空时，首次启动自动生成 16 字节随机密钥并持久化到 `~/.mugsun/api-transport.key`。

Docker 不挂卷或多实例部署必须手动配置 `mugsun.crypto.api-key`，详情见[接口传输密钥](/boot/crypto-keys#接口传输密钥)。

## 分布式锁 {#lock}

引入 `mugsun-starter-lock` 后无需额外配置：工程有 Redis 时用 Redis 锁，没有时自动降级为单机锁并打印提示。

```java
// 同一订单只允许并发执行一次支付，其余请求最多等 3 秒
@DistributedLock(key = "#orderId", waitTime = 3)
public void pay(Long orderId) {
    // ...
}

// 定时任务：多实例仅一台执行，其余实例跳过
@Scheduled(cron = "0 0 3 * * *")
@DistributedLock(name = "job:log-clean", onFail = LockFailAction.SKIP)
public void clean() {
    // ...
}
```

同类内部自调用不会触发 Spring 代理，此时注入 `LockTemplate` 显式调用：

```java
lockTemplate.run("order:pay:" + orderId, Duration.ofSeconds(3), () -> pay(orderId));
boolean ran = lockTemplate.tryRun("job:log-clean", this::clean);
```

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `mugsun.lock.type` | `auto` | `auto` 自动检测；`redis` 强制 Redis（缺失则拒绝启动）；`local` 仅单机 |
| `mugsun.lock.key-prefix` | `lock:` | Redis 锁键前缀（`mugsun-boot` 默认改为 `mugsun:`） |
| `mugsun.lock.lease-time` | `30s` | 未显式指定租期时的自动续期租期 |
| `mugsun.lock.retry-interval` | `100ms` | 等待锁时的轮询重试间隔 |

::: warning 多实例部署请锁定 Redis 模式
单机锁只在当前 JVM 内互斥。多实例生产环境建议配置 `mugsun.lock.type=redis`，防止漏配 Redis 时静默降级。
:::

## 多语言 {#i18n}

引入 `mugsun-starter-i18n` 后，响应提示语按请求头 `Accept-Language` 自动翻译，代码里已有中文提示无需重写。

在 `src/main/resources/i18n/messages_en.properties` 中写下中文原文与译文：

```properties
用户不存在=User not found
用户\ {0}\ 不存在=User {0} does not exist
```

控制器和校验注解照常写中文，带变量时用 `I18n.get`：

```java
throw new ServiceException("用户不存在");
throw new ServiceException(I18n.get("用户 {0} 不存在", username));
```

| 规则 | 说明 |
| --- | --- |
| 语言识别 | 默认简体中文，有对应翻译文件的语言自动生效，找不到译文时原样返回 |
| 翻译范围 | 只翻译 `R.msg`，不改写 `R.data`；框架内置提示语自带英文译文 |
| 数据库文案 | 注册 `MessageProvider` Bean 可从缓存或数据库读取文案，异常时回退到文件 |
| 后台线程与非 MVC | 定时任务与 WebFlux 场景显式调用 `I18n.negotiate` 与 `I18n.translate` |

前端请求需携带 `Accept-Language` 请求头，管理后台在切换界面语言时已自动透传。

## 目前的限制

- 要求 Spring Boot 4.1 与 JDK 25，业务 JSON 统一用 Jackson 3，见 [Spring Boot 4 与 Jackson 3](/guide/upgrade/spring-boot-4)。
- `mugsun-starter-web` 仅面向 Spring MVC，`trace` 与 `i18n` 另支持 WebFlux。
- 分布式锁等锁采用定时轮询重试，不保证严格先来先得，关键写操作须配合数据库唯一约束或乐观锁。
- 多语言按整句精确匹配，字符串拼接的动态文案须改为 `I18n.get` 占位符写法。

## 下一步

<div class="ms-cards">

- [后端概述](/boot/) 查看基于 `mugsun-core` 构建的完整后端 `mugsun-boot`。
- [架构](/guide/architecture) 了解各个仓库如何协同工作。
- [版本总览](/guide/upgrade/) 查看全套组件发布版本与升级路径。
- [密钥与加密](/boot/crypto-keys) 配置接口传输密钥并了解前端获取方式。

</div>
