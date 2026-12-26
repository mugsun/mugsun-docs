---
pageClass: ms-first-col-nowrap
---

# Spring Boot 4 与 Jackson 3

`mugsun-core` 与 `mugsun-boot` `1.0.0` 基于 JDK 21、Spring Boot 4.1 与 Jackson 3。

对外 HTTP 路径、统一响应格式与主要配置项名称保持兼容。二次开发或直接引入 `mugsun-bom` 的工程可按本页核对变更。

## 核心变更一览

| 变更 | 谁受影响 | 要做什么 |
| --- | --- | --- |
| [mugsun-bom 对齐 1.0.0](#core-version) | 引入 `mugsun-bom` 的工程 | 将 BOM 版本升至 `1.0.0` 并切到 Spring Boot 4.1 |
| [构件改名](#artifacts) | pom 里直接声明这些依赖的工程 | 换成 Spring Boot 4 构件 |
| [类换了包](#packages) | 代码里引用自动装配类的工程 | 更新 import 路径 |
| [业务 JSON 全面采用 Jackson 3](#jackson) | 自定义序列化器或测试代码的工程 | 统一使用 `tools.jackson.*` |
| [测试依赖](#tests) | 写了集成测试的工程 | 更换测试客户端与 Testcontainers 坐标 |

## mugsun-bom 对齐 1.0.0 {#core-version}

`mugsun-core` `1.0.0` 已发布至 Maven Central，直接导入 `mugsun-bom` `1.0.0` 即可：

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
```

使用 Docker 部署的项目直接基于 `1.0.0` 重新构建镜像即可。

## 构件改名 {#artifacts}

Spring Boot 4 拆分了部分启动包，多个第三方库同步发布了 Spring Boot 4 构件。pom 中直接声明左侧构件的工程应切换为右侧坐标：

| 原来 | 现在 |
| --- | --- |
| `spring-boot-starter-aop` | `spring-boot-starter-aspectj` |
| `flyway-core` | `spring-boot-starter-flyway` |
| `spring-boot-starter-webflux`（仅用 WebClient） | `spring-boot-starter-webclient` |
| `sa-token-spring-boot3-starter` | `sa-token-spring-boot4-starter` |
| `mybatis-flex-spring-boot-starter` | `mybatis-flex-spring-boot4-starter` |
| `warm-flow-mybatis-sb3-starter` | `warm-flow-mybatis-sb4-starter` |
| `liteflow-spring-boot-starter` | `liteflow-spring-boot4-starter` |

仅引入 `flyway-core` 时启动不会自动执行迁移，请优先替换为 `spring-boot-starter-flyway`。

经 `mugsun-starter-web` 与 `mugsun-starter-mybatis` 传递引入的依赖已在 `1.0.0` 中完成切换。

## 类换了包 {#packages}

Spring Boot 4 按模块重新划分了包路径。业务代码引用到下表类时，请同步更新 import：

| 类 | 现在的包 |
| --- | --- |
| `EnvironmentPostProcessor` | `org.springframework.boot` |
| `ServerProperties` | `org.springframework.boot.web.server.autoconfigure` |
| `MultipartProperties` | `org.springframework.boot.servlet.autoconfigure` |
| `WebMvcAutoConfiguration` | `org.springframework.boot.webmvc.autoconfigure` |
| `FlywayConfigurationCustomizer` | `org.springframework.boot.flyway.autoconfigure` |
| `HttpMessageConvertersAutoConfiguration` | `org.springframework.boot.http.converter.autoconfigure` |

登记在 `META-INF/spring.factories` 中的 `EnvironmentPostProcessor` 键名需同步更新。

Spring Framework 7 的 `HttpHeaders` 不再实现 `Map`，判断请求头是否存在请改用 `containsHeader`。

## 业务 JSON 全面采用 Jackson 3 {#jackson}

`mugsun-core` 与 `mugsun-boot` `1.0.0` 的业务序列化全面采用 Jackson 3（`tools.jackson.*`）。

- 大整数（`Long` / `BigInteger`）防精度丢失字符串序列化、日期格式与视图过滤均统一注册在 Jackson 3 管线上。
- 构建期 Enforcer 禁止直接或传递引入 `spring-boot-jackson2` 及同名 starter。
- 业务代码与单测统一用 `tools.jackson.databind.*`，不混入 Jackson 2 业务映射器。

::: warning 不要重新引入 spring-boot-jackson2
同时引入 Jackson 2 自动装配会产生双映射器冲突，导致大整数转字符串与视图过滤规则静默失效。
:::

## 测试依赖 {#tests}

集成测试用到 `TestRestTemplate` 或 Testcontainers 时，按下表更新坐标与导入：

| 原来 | 现在 |
| --- | --- |
| `spring-boot-starter-test` 自带 `TestRestTemplate` | 另引 `spring-boot-resttestclient` 和 `spring-boot-starter-restclient` |
| 测试类直接注入 `TestRestTemplate` | 测试类上加 `@AutoConfigureTestRestTemplate` |
| `org.springframework.boot.test.web.client.TestRestTemplate` | `org.springframework.boot.resttestclient.TestRestTemplate` |
| `org.testcontainers:postgresql` | `org.testcontainers:testcontainers-postgresql` |
| `org.testcontainers:junit-jupiter` | `org.testcontainers:testcontainers-junit-jupiter` |
| `org.testcontainers.containers.PostgreSQLContainer` | `org.testcontainers.postgresql.PostgreSQLContainer` |

## 关键组件基线

| 范围 | 组件 |
| --- | --- |
| 核心框架 | Spring Boot 4.1、Spring Framework 7、Spring Security 7.1 |
| 运行与数据 | JDK 21、Tomcat 11、Flyway 12、Lettuce 7 |
| 生态组件 | MyBatis-Flex 1.11、Sa-Token 1.46、springdoc 3.1、Jackson 3.1 |

## 下一步

<div class="ms-cards">

- [版本总览](/guide/upgrade/) 查看 `1.0.0` 各仓发布版本与单基线路径。
- [后端升级指南](/boot/upgrade) 查看后端数据库迁移与安全开关说明。
- [更新日志](/guide/changelog) 查看 `1.0.0` 正式版发布摘要。

</div>
