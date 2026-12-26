---
pageClass: ms-first-col-nowrap
---

# Spring Boot 4 & Jackson 3

`mugsun-core` `1.0.0` and `mugsun-boot` `1.0.0` run on JDK 21, Spring Boot 4.1 and Jackson 3 (`tools.jackson.*`).

HTTP paths, unified JSON response envelopes and core setting names remain stable. Projects extending `mugsun-boot` or importing `mugsun-bom` can review the changes below.

## Summary of changes

| Change | Who is affected | What to do |
| --- | --- | --- |
| [Align mugsun-bom to 1.0.0](#core-version) | Projects importing `mugsun-bom` | Set the BOM version to `1.0.0` and move to Spring Boot 4.1 |
| [Renamed artifacts](#artifacts) | Projects naming these dependencies in a POM | Switch to the Spring Boot 4 artifacts |
| [Relocated packages](#packages) | Projects importing auto-configuration classes | Update Java imports |
| [Jackson 3 business JSON pipeline](#jackson) | Custom serializers and test suites | Standardize on `tools.jackson.*` |
| [Test dependencies](#tests) | Projects with integration tests | Update REST test client and Testcontainers coordinates |

## Align mugsun-bom to 1.0.0 {#core-version}

`mugsun-core` `1.0.0` is published on Maven Central. Import `mugsun-bom` `1.0.0` directly with no local install step:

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

Docker deployments only need to rebuild images from `1.0.0`.

## Renamed artifacts {#artifacts}

Spring Boot 4 split several starters, and ecosystem libraries published Spring Boot 4 artifacts. Replace any direct POM references on the left with the coordinates on the right:

| Before | Now |
| --- | --- |
| `spring-boot-starter-aop` | `spring-boot-starter-aspectj` |
| `flyway-core` | `spring-boot-starter-flyway` |
| `spring-boot-starter-webflux` (WebClient only) | `spring-boot-starter-webclient` |
| `sa-token-spring-boot3-starter` | `sa-token-spring-boot4-starter` |
| `mybatis-flex-spring-boot-starter` | `mybatis-flex-spring-boot4-starter` |
| `warm-flow-mybatis-sb3-starter` | `warm-flow-mybatis-sb4-starter` |
| `liteflow-spring-boot-starter` | `liteflow-spring-boot4-starter` |

With only `flyway-core`, Flyway migrations no longer execute automatically at startup, so switch to `spring-boot-starter-flyway` first.

Dependencies pulled transitively through `mugsun-starter-web` and `mugsun-starter-mybatis` are already updated in `1.0.0`.

## Relocated packages {#packages}

Spring Boot 4 reorganized auto-configuration classes by module. Update imports if your code references any of the following:

| Class | New package |
| --- | --- |
| `EnvironmentPostProcessor` | `org.springframework.boot` |
| `ServerProperties` | `org.springframework.boot.web.server.autoconfigure` |
| `MultipartProperties` | `org.springframework.boot.servlet.autoconfigure` |
| `WebMvcAutoConfiguration` | `org.springframework.boot.webmvc.autoconfigure` |
| `FlywayConfigurationCustomizer` | `org.springframework.boot.flyway.autoconfigure` |
| `HttpMessageConvertersAutoConfiguration` | `org.springframework.boot.http.converter.autoconfigure` |

If an `EnvironmentPostProcessor` is listed in `META-INF/spring.factories`, update its key name as well.

`HttpHeaders` in Spring Framework 7 no longer implements `Map`; use `containsHeader` to test header presence.

## Jackson 3 business JSON pipeline {#jackson}

Both `mugsun-core` `1.0.0` and `mugsun-boot` `1.0.0` run their business JSON pipeline on Jackson 3 (`tools.jackson.databind.json.JsonMapper`).

- Big-integer string serialization (`Long` / `BigInteger`), date formatting and view filtering are registered on the Jackson 3 pipeline.
- Maven Enforcer bans direct or transitive `spring-boot-jackson2` and `spring-boot-starter-jackson2` dependencies at build time.
- Application code and tests should use `tools.jackson.databind.*` rather than registering a Jackson 2 mapper bean for business endpoints.

::: warning Do not reintroduce spring-boot-jackson2
Mixing Jackson 2 auto-configuration creates conflicting mapper beans and silently disables big-integer string serialization and view filtering.
:::

## Test dependencies {#tests}

If your integration tests use `TestRestTemplate` or Testcontainers, update them as shown below:

| Before | Now |
| --- | --- |
| `spring-boot-starter-test` bundled `TestRestTemplate` | Add `spring-boot-resttestclient` and `spring-boot-starter-restclient` |
| Direct injection of `TestRestTemplate` | Add `@AutoConfigureTestRestTemplate` to the test class |
| `org.springframework.boot.test.web.client.TestRestTemplate` | `org.springframework.boot.resttestclient.TestRestTemplate` |
| `org.testcontainers:postgresql` | `org.testcontainers:testcontainers-postgresql` |
| `org.testcontainers:junit-jupiter` | `org.testcontainers:testcontainers-junit-jupiter` |
| `org.testcontainers.containers.PostgreSQLContainer` | `org.testcontainers.postgresql.PostgreSQLContainer` |

## Component baseline

| Scope | Components |
| --- | --- |
| Core framework | Spring Boot 4.1, Spring Framework 7, Spring Security 7.1 |
| Runtime & data | JDK 21, Tomcat 11, Flyway 12, Lettuce 7 |
| Ecosystem | MyBatis-Flex 1.11, Sa-Token 1.46, springdoc 3.1, Jackson 3.1 |

## Next steps

<div class="ms-cards">

- [Versions](/en/guide/upgrade/) Official `1.0.0` versions and single-baseline paths.
- [Backend upgrade guide](/en/boot/upgrade) Database migration notes and security defaults.
- [Changelog](/en/guide/changelog) Summary of the `1.0.0` GA release.

</div>
