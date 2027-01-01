---
pageClass: ms-first-col-nowrap
title: Spring Boot 4 & Jackson 3
description: Renamed starters, moved packages, Jackson 3 rules, and test dependency updates for mugsun 1.0.0.
---

# Spring Boot 4 & Jackson 3

`mugsun-core 1.0.0` and `mugsun-boot 1.0.0` run on JDK 21, Spring Boot 4.1, and Jackson 3 (`tools.jackson.*`).

Public HTTP paths, unified response envelopes, and core configuration keys stay compatible. Review the changes below when extending `mugsun-boot` or importing `mugsun-bom`.

## Summary of changes

| Change | Affected scope | Action |
| --- | --- | --- |
| [Align mugsun-bom to 1.0.0](#core-version) | Projects importing `mugsun-bom` | Set BOM to `1.0.0` and move to Spring Boot 4.1 |
| [Renamed artifacts](#artifacts) | Direct legacy POM references | Switch to Spring Boot 4 coordinates |
| [Relocated packages](#packages) | Direct auto-config imports | Update Java imports |
| [Jackson 3 business JSON](#jackson) | Custom serializers and tests | Standardize on `tools.jackson.*` |
| [Test dependencies](#tests) | Integration test suites | Update REST test client and Testcontainers coordinates |

## Align mugsun-bom to 1.0.0 {#core-version}

`mugsun-core 1.0.0` is published on Maven Central. Import `mugsun-bom 1.0.0` directly:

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

Replace any direct POM references on the left with the Spring Boot 4 coordinates on the right:

| Before | 1.0.0 Coordinate |
| --- | --- |
| `spring-boot-starter-aop` | `spring-boot-starter-aspectj` |
| `flyway-core` | `spring-boot-starter-flyway` |
| `spring-boot-starter-webflux` (WebClient only) | `spring-boot-starter-webclient` |
| `sa-token-spring-boot3-starter` | `sa-token-spring-boot4-starter` |
| `mybatis-flex-spring-boot-starter` | `mybatis-flex-spring-boot4-starter` |
| `warm-flow-mybatis-sb3-starter` | `warm-flow-mybatis-sb4-starter` |
| `liteflow-spring-boot-starter` | `liteflow-spring-boot4-starter` |

With only `flyway-core`, migrations no longer auto-run at startup; switch to `spring-boot-starter-flyway` first.

Transitive dependencies via `mugsun-starter-web` and `mugsun-starter-mybatis` are already updated in `1.0.0`.

## Relocated packages {#packages}

Update imports if your code references any of these relocated Spring Boot 4 classes:

| Class | New package |
| --- | --- |
| `EnvironmentPostProcessor` | `org.springframework.boot` |
| `ServerProperties` | `org.springframework.boot.web.server.autoconfigure` |
| `MultipartProperties` | `org.springframework.boot.servlet.autoconfigure` |
| `WebMvcAutoConfiguration` | `org.springframework.boot.webmvc.autoconfigure` |
| `FlywayConfigurationCustomizer` | `org.springframework.boot.flyway.autoconfigure` |
| `HttpMessageConvertersAutoConfiguration` | `org.springframework.boot.http.converter.autoconfigure` |

Update any `EnvironmentPostProcessor` key inside `META-INF/spring.factories` as well.

`HttpHeaders` in Spring Framework 7 no longer implements `Map`; use `containsHeader` instead.

## Jackson 3 business JSON {#jackson}

Both `mugsun-core 1.0.0` and `mugsun-boot 1.0.0` run their business JSON pipeline on Jackson 3 (`tools.jackson.databind.json.JsonMapper`).

- Big-integer string serialization (`Long` / `BigInteger`), date formats, and view filters are registered on Jackson 3.
- Maven Enforcer bans direct or transitive `spring-boot-jackson2` dependencies at build time.
- Application code and tests should use `tools.jackson.databind.*` exclusively for business endpoints.

::: warning Do not reintroduce spring-boot-jackson2
Mixing Jackson 2 auto-configuration creates conflicting mappers and silently disables big-integer string serialization and view filters.
:::

## Test dependencies {#tests}

Update `TestRestTemplate` and Testcontainers coordinates in integration tests:

| Before | 1.0.0 Update |
| --- | --- |
| `spring-boot-starter-test` bundled `TestRestTemplate` | Add `spring-boot-resttestclient` and `spring-boot-starter-restclient` |
| Direct injection of `TestRestTemplate` | Add `@AutoConfigureTestRestTemplate` on the test class |
| `org.springframework.boot.test.web.client.TestRestTemplate` | `org.springframework.boot.resttestclient.TestRestTemplate` |
| `org.testcontainers:postgresql` | `org.testcontainers:testcontainers-postgresql` |
| `org.testcontainers:junit-jupiter` | `org.testcontainers:testcontainers-junit-jupiter` |
| `org.testcontainers.containers.PostgreSQLContainer` | `org.testcontainers.postgresql.PostgreSQLContainer` |

## Component baseline

| Scope | Baseline versions (`1.0.0` / main) |
| --- | --- |
| Core framework | Spring Boot `4.1.3` / `4.1.4`, Spring Framework 7, Spring Security 7 |
| Runtime & data | JDK 25 (JDK 21 in `1.0.0`), Tomcat `11.0.29` / `11.0.30`, Flyway 12, Lettuce 7 |
| Ecosystem | MyBatis-Flex `1.11.8`, Sa-Token `1.46.0`, SpringDoc `3.1.1`, Jackson `3.1.8` / `3.1.9` |

## Next steps

<div class="ms-cards">

- [Versions](/en/guide/upgrade/) Official `1.0.0` repository versions and SQL baselines.
- [Production & go-live](/en/guide/production) Production env vars, health probes, Nginx rules, and launch checklist.
- [Backend upgrade guide](/en/boot/upgrade) Single-baseline migration and security defaults.
- [Changelog](/en/guide/changelog) Highlights of the `1.0.0` GA release.

</div>
