---
pageClass: ms-first-col-nowrap
title: Spring Boot 4 与 Jackson 3
description: 二开工程对接 mugsun 1.0.0 时的 Spring Boot 4.1 构件改名、包路径与 Jackson 3 约定。
---

# Spring Boot 4 与 Jackson 3

`mugsun-core` 与 `mugsun-boot` `1.0.0` 均基于 JDK 21、Spring Boot 4.1 与 Jackson 3。

对外 HTTP 路径、统一响应体与主要配置项名称保持兼容，二开工程可按本页逐项核对依赖变更。

## 核心变更一览

| 变更 | 影响范围 | 处理方式 |
| --- | --- | --- |
| [mugsun-bom 对齐 1.0.0](#core-version) | 引入 `mugsun-bom` 的工程 | 将 BOM 升至 `1.0.0` 并切到 Spring Boot 4.1 |
| [构件改名](#artifacts) | POM 直接声明旧坐标的工程 | 替换为右侧 Spring Boot 4 坐标 |
| [类换了包](#packages) | 直接导入自动配置类的代码 | 更新 `import` 路径 |
| [业务 JSON 走 Jackson 3](#jackson) | 自定义序列化器与测试代码 | 统一使用 `tools.jackson.*` |
| [测试依赖](#tests) | 含集成测试的工程 | 替换 REST 测试客户端与 Testcontainers 坐标 |

## mugsun-bom 对齐 1.0.0 {#core-version}

`mugsun-core 1.0.0` 已发布至 Maven Central，在 POM 中直接导入 BOM 即可：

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

POM 中直接声明左侧旧坐标的工程请切换为右侧 Spring Boot 4 坐标：

| 原坐标 | 1.0.0 新坐标 |
| --- | --- |
| `spring-boot-starter-aop` | `spring-boot-starter-aspectj` |
| `flyway-core` | `spring-boot-starter-flyway` |
| `spring-boot-starter-webflux`（仅用 WebClient） | `spring-boot-starter-webclient` |
| `sa-token-spring-boot3-starter` | `sa-token-spring-boot4-starter` |
| `mybatis-flex-spring-boot-starter` | `mybatis-flex-spring-boot4-starter` |
| `warm-flow-mybatis-sb3-starter` | `warm-flow-mybatis-sb4-starter` |
| `liteflow-spring-boot-starter` | `liteflow-spring-boot4-starter` |

仅引入 `flyway-core` 时启动不会自动执行迁移，请务必替换为 `spring-boot-starter-flyway`。

经 `mugsun-starter-web` 与 `mugsun-starter-mybatis` 传递引入的依赖已在 `1.0.0` 中自动切换。

## 类换了包 {#packages}

Spring Boot 4 按模块拆分了自动配置类，代码引用到以下类时需更新 `import`：

| 类名 | 新包路径 |
| --- | --- |
| `EnvironmentPostProcessor` | `org.springframework.boot` |
| `ServerProperties` | `org.springframework.boot.web.server.autoconfigure` |
| `MultipartProperties` | `org.springframework.boot.servlet.autoconfigure` |
| `WebMvcAutoConfiguration` | `org.springframework.boot.webmvc.autoconfigure` |
| `FlywayConfigurationCustomizer` | `org.springframework.boot.flyway.autoconfigure` |
| `HttpMessageConvertersAutoConfiguration` | `org.springframework.boot.http.converter.autoconfigure` |

登记在 `META-INF/spring.factories` 中的 `EnvironmentPostProcessor` 键名须同步更新。

Spring Framework 7 的 `HttpHeaders` 不再实现 `Map`，检查请求头存在请改用 `containsHeader`。

## 业务 JSON 走 Jackson 3 {#jackson}

`mugsun-core` 与 `mugsun-boot` `1.0.0` 的业务序列化统一采用 Jackson 3（`tools.jackson.*`）。

- 大整数（`Long` / `BigInteger`）防精度丢失字符串序列化、日期格式与视图过滤均注册在 Jackson 3。
- 构建期 Enforcer 禁止直接或传递引入 `spring-boot-jackson2` 及同名 starter。
- 业务代码与单测统一使用 `tools.jackson.databind.*`，不混入 Jackson 2 业务映射器。

::: warning 禁止重新引入 spring-boot-jackson2
同时混入 Jackson 2 自动配置会造成双映射器冲突，导致大整数转字符串与视图过滤静默失效。
:::

## 测试依赖 {#tests}

集成测试使用 `TestRestTemplate` 或 Testcontainers 时，按下表更新坐标与导入：

| 原写法 | 1.0.0 新写法 |
| --- | --- |
| `spring-boot-starter-test` 自带 `TestRestTemplate` | 追加 `spring-boot-resttestclient` 与 `spring-boot-starter-restclient` |
| 测试类直接注入 `TestRestTemplate` | 在测试类添加 `@AutoConfigureTestRestTemplate` |
| `org.springframework.boot.test.web.client.TestRestTemplate` | `org.springframework.boot.resttestclient.TestRestTemplate` |
| `org.testcontainers:postgresql` | `org.testcontainers:testcontainers-postgresql` |
| `org.testcontainers:junit-jupiter` | `org.testcontainers:testcontainers-junit-jupiter` |
| `org.testcontainers.containers.PostgreSQLContainer` | `org.testcontainers.postgresql.PostgreSQLContainer` |

## 核心组件基线

| 范围 | 组件与版本基线（`1.0.0` / 主干） |
| --- | --- |
| 核心框架 | Spring Boot `4.1.3` / `4.1.4`、Spring Framework 7、Spring Security 7 |
| 运行与数据 | JDK 25（`1.0.0` 首发为 JDK 21）、Tomcat `11.0.29` / `11.0.30`、Flyway 12、Lettuce 7 |
| 生态组件 | MyBatis-Flex `1.11.8`、Sa-Token `1.46.0`、SpringDoc `3.1.1`、Jackson `3.1.8` / `3.1.9` |

## 下一步

<div class="ms-cards">

- [版本总览](/guide/upgrade/) 查看 `1.0.0` 各仓发布版本与单基线路径。
- [生产部署与上线](/guide/production) 获取生产环境变量、探针、反代模板与上线前检查清单。
- [后端升级指南](/boot/upgrade) 查看单基线建库、multipart 白名单与安全开关。
- [更新日志](/guide/changelog) 查看 `1.0.0` 全栈正式版发布摘要。

</div>
