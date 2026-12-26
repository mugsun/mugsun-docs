---
pageClass: ms-first-col-nowrap
---

# Changelog

This page summarizes official release highlights across the mugsun repositories. Detailed per-repo entries live in each repository's root `CHANGELOG.md`; see [Full records by repository](#repos).

## 1.0.0 (2026-12-26)

First unified `1.0.0` GA release across all public mugsun repositories under the MIT License.

| Area | Change |
| --- | --- |
| mugsun-core | Published `1.0.0` to Maven Central on JDK 21, Spring Boot 4.1 and Jackson 3, shipping the BOM, core utilities and Spring Boot starters. See [Core overview](/en/core/) |
| mugsun-boot | Released `1.0.0` with RBAC, multi-tenancy, workflows, code generation, open API, dynamic rate limiting, holiday calendar, behavioral captcha and optional GIS, analytics and AI modules. See [Backend overview](/en/boot/) |
| mugsun-boot | Ships single-baseline migrations `V1__baseline.sql` across six dialects and `T1__baseline.sql` for analytics, covering PostgreSQL, MySQL, openGauss, Dameng DM8 and KingbaseES |
| mugsun-pc | Released `1.0.0` on Vue 3, Vite 7 and Element Plus covering the workbench, system administration, visual designers, GIS maps, AI center and analytics dashboards. See [Admin console](/en/pc/) |
| Analytics SDK | Published `@mugsun/track-web@1.0.0` to npm with event capture, API monitoring, Web Vitals, error tracking, session replay, visual tagging and location plugins. See [Analytics overview](/en/track/) |
| ms-ui | Open-sourced [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui) `v1.0.0` with 111 core components, 8 optional plugins and 8 scene templates. See [ms-ui](/en/uniappx/) |
| Docs | Published 10M-row five-database [Benchmarks](/en/guide/benchmark), interactive H5 demos and `llms.txt` build outputs |

## Key conventions and migration notes {#breaking}

Review these points when deploying `1.0.0` or migrating from an earlier development build:

| Topic | Summary | Reference |
| --- | --- | --- |
| Single SQL baseline | Main database uses `V1__baseline.sql` and analytics uses `T1__baseline.sql`; rebuild early development databases before migrating | [Backend upgrade guide](/en/boot/upgrade#baseline) |
| Spring Boot 4 & Jackson 3 | Business JSON serialization runs on Jackson 3 (`tools.jackson.*`); Jackson 2 auto-configuration is banned | [Spring Boot 4 & Jackson 3](/en/guide/upgrade/spring-boot-4) |
| Behavioral captcha | Login, registration and verification codes require a behavioral `captchaToken` | [Behavioral captcha](/en/boot/captcha) |
| Session & key hardening | Admin tokens live in `sessionStorage`; production requires explicit initial passwords and encryption keys | [Security checklist](/en/boot/security-checklist) |
| Analytics privacy defaults | Replay shows original text and response bodies are unmasked by default; enable masking explicitly for pages with personal data | [Privacy](/en/track/privacy#turning-on-masking-and-filtering) |

## Full records by repository {#repos}

| Repository | Links |
| --- | --- |
| mugsun-boot | [Releases](https://github.com/mugsun/mugsun-boot/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-boot/blob/main/CHANGELOG.md) |
| mugsun-core | [Releases](https://github.com/mugsun/mugsun-core/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-core/blob/main/CHANGELOG.md) |
| mugsun-pc | [Releases](https://github.com/mugsun/mugsun-pc/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-pc/blob/main/CHANGELOG.md) |
| mugsun-track | [Releases](https://github.com/mugsun/mugsun-track/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-track/blob/main/CHANGELOG.md) |
| mugsun-uniappx-ui | [Releases](https://github.com/mugsun/mugsun-uniappx-ui/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-uniappx-ui/blob/main/CHANGELOG.md) |
| mugsun-docs | [CHANGELOG](https://github.com/mugsun/mugsun-docs/blob/main/CHANGELOG.md) |
