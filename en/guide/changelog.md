---
pageClass: ms-first-col-nowrap
title: Changelog
description: One-sentence feature requests, autonomous delivery, PC and App pixel audits, and release notes for each Mugsun repository.
---

# Changelog

This page covers the latest documentation and release highlights. See [full records by repository](#repos) for each changelog.

## Autonomous delivery in one sentence

- [Start with a plain-language request](/en/guide/ai-workflow#prompt). `mugsun-autopilot` handles the six stages from intent to retesting, with 20 skills and 10 MCP tools.
- `mugsun_ux_audit_playbook` plans the walkthrough and pixel audit. The assistant runs the checks, reviews screenshots and retests fixes.
- [PC](/en/pc/development#visual) uses `pnpm run verify:visual --interactive` to inspect interactive states.
- [App](/en/app/ai-factory#native) uses `npm run verify:native` for the pixel audit, followed by device checks for touch, keyboard and back gestures.

## ms-ui 1.1.5 and AI-first development (2027-01-01)

- [ms-ui](/en/uniappx/) handles null input across five platforms and adds optional runtime diagnostics with a debug panel.
- The [AI-first guide](/en/guide/ai-workflow) explains the startup playbook and post-edit checks.
- Boot checks code and migrations with ArchUnit and JSqlParser, and PC adds a page generator and style checks.
- App still bundles `ms-ui 1.1.4` and limits skill synchronization to `mugsun-app-*`.

## 2.0.0 (2027-01-01)

Unified `2.0.0` full-stack release standardizing all Java repositories on JDK 25 LTS with AI-native scaffolding and AST quality gates:

| Repository | Key Changes |
| --- | --- |
| mugsun-core | Published `2.0.0` to Maven Central built on JDK 25 LTS (classfile 69) across all 19 modules. See [Core overview](/en/core/) |
| mugsun-boot | Released `2.0.0` and multi-arch GHCR images on JDK 25 + `mugsun-core 2.0.0`, adding ArchUnit/JSqlParser AST guards and V20/V21 + T6/T7 migrations. See [Backend overview](/en/boot/) |
| mugsun-pc | Released `2.0.0` and multi-arch GHCR images with ESLint/Stylelint AST plugins, `gen:module` scaffolding, and [single-route visual inspection](/en/pc/development#visual). See [Admin console](/en/pc/) |
| mugsun-app | Released `2.0.0` pinned to `ms-ui 1.1.4` (385 files) with Android 16 Vapor gates and MCP `get_ui_craft_spec`. See [mugsun-app](/en/app/) |
| mugsun-start | Released `2.0.0` on JDK 25 with `catalog.json` v2.0.0 aligned to `core`/`boot`/`pc`/`app` 2.0.0 and Boot 2.0 SQL AST guard pruning. See [Project generator](/en/start/) |
| mugsun-skills | Released `2.0.0` with two skill plugins, unified full-stack MCP, PostToolUse hooks, and local playbook tools |
| mugsun-docs | Released `2.0.0` syncing bilingual guides, architecture diagrams, AI-native workflow docs, and 9-repo upstream baselines |

## mugsun-skills 2.0.0 (2027-01-01)

The skills are split between two Claude Code plugins that you can install independently.

- `mugsun-stack` covers the Mugsun stack.
- `mugsun-engineering` covers engineering workflows.

Run `npx skills add mugsun/mugsun-skills` to install the skills, or use `scripts/install.sh` or the plugin marketplace.

Skill files moved to `skills/<name>/SKILL.md`, and the monolithic backend skill `mugsun-design` was renamed to `mugsun-boot`.

## 1.1.0 (2026-12-30)

Unified `1.1.0` release across the stack (`ms-ui` at `v1.1.3`), with [demo.mugsun.com](https://demo.mugsun.com) and [start.mugsun.com](https://start.mugsun.com) upgraded in lockstep:

| Repository | Key Changes |
| --- | --- |
| mugsun-core | Published `1.1.0` to Maven Central (Spring Boot `4.1.4` / Jackson `3.1.9`), adding the 17th starter `mugsun-starter-datasource` plus Outbox and OTLP fixes. See [Core overview](/en/core/) |
| mugsun-boot | Released `1.1.0` and GHCR images with six-dialect `V18`/`V19` and tracking `T5`, per-tenant audit chains, PG 5-table monthly partitions, layered AppCDS, hardened `@ReadOnly` split, and AST domain boundary guard. See [Backend overview](/en/boot/) |
| mugsun-cloud | Removes `src/boot/` mirrors and normalizes all 25 modules to `com.mugsun.cloud.*`; 6 core + 4 optional services, 8 isolated DBs, Outbox, Redis Pub/Sub sync, Cell gateway, `MUGSUN_SYSTEM_ROLE`, AppCDS, and minimal K8s profile. See [Microservices](/en/cloud/) |
| mugsun-pc | Released `1.1.0` and GHCR images with Outbox stats, one-click DLQ replay, `76×` faster paginated log drawer, feedback table layout fix, and 1080 unit tests. See [Admin console](/en/pc/) |
| ms-ui | Released [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui) `v1.1.3` across all 10 `uni_modules/ms-*` packs, fixing 4 Android 16 Vapor P0 crashes and adding `revokeMsConsent()` plus gesture, dark-mode, and narrow-screen polish. See [ms-ui](/en/uniappx/) |
| mugsun-app | Released `1.1.0` synced to `ms-ui 1.1.3` with all static gates, unit tests, and backend contract checks passing. See [mugsun-app](/en/app/) |
| mugsun-start | Live [start.mugsun.com](https://start.mugsun.com) upgraded to `1.1.0` upstream archives and `mugsun-bom:1.1.0`. See [Project generator](/en/start/) |
| mugsun-skills / Docs | Released `v1.1.0` with 13 zero-drift Agent Skills and updated bilingual docs plus H5 playground |

## 1.0.0 (2026-12-26)

First unified `1.0.0` GA release across all public mugsun repositories under the MIT License.

| Repository | Key Changes |
| --- | --- |
| mugsun-core | Published `1.0.0` to Maven Central on JDK 21, Spring Boot 4.1, and Jackson 3 with the BOM, utilities, and 16 Starters. See [Core overview](/en/core/) |
| mugsun-boot | Released `1.0.0` with RBAC, 3-mode multi-tenancy, workflows, codegen, 8 OSS providers, Spring AI, live MCP Server, SM4-GCM field encryption, Argon2id, TOTP MFA, and audit hash chains. See [Backend overview](/en/boot/) |
| mugsun-boot | Ships six-dialect single-baseline `V1__baseline.sql` and analytics `T1__baseline.sql`, verified at 10M rows on 5 DBs plus Oracle and SQL Server dialects. See [Xinchuang & multi-DB](/en/guide/xinchuang) |
| mugsun-pc | Released `1.0.0` on Vue 3, Vite 7, and Element Plus with 103/103 real-UI Playwright E2E passing, non-root Nginx, and CSP hardening. See [Admin console](/en/pc/) |
| `@mugsun/track-web` | Published `1.0.0` to npm with 4 entry points (core `<= 8 KB`), session replay defaulting to `maskAllInputs: true`, and Web Vitals. See [Analytics overview](/en/track/) |
| ms-ui | Open-sourced [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui) (`v1.1.0`) with 137 core + 6 compliance + 8 addons (151 total) and 9 scene templates. See [ms-ui](/en/uniappx/) |
| mugsun-app | Published the cross-platform mobile starter (17 app pages, 4 tabs, 11 hooks, offline queue, appearance studio, and 10-tool MCP server). See [mugsun-app](/en/app/) |
| Docs | Launched rewritten `1.0.0` docs with [Production & go-live](/en/guide/production), interactive [Benchmarks](/en/guide/benchmark), [Security & quality](/en/guide/security), [Xinchuang & multi-DB](/en/guide/xinchuang), instant [Error reference](/en/guide/errors), and domain-grouped `llms.txt` |

## Key conventions and migration notes {#breaking}

Review these points when deploying `1.0.0` or moving from an earlier development build:

| Topic | Summary | Reference |
| --- | --- | --- |
| Single SQL baseline | Main DB uses `V1__baseline.sql` and analytics uses `T1__baseline.sql`; recreate early dev databases before migrating | [Backend upgrade guide](/en/boot/upgrade#baseline) |
| Spring Boot 4 & Jackson 3 | Business JSON runs on Jackson 3 (`tools.jackson.*`); Jackson 2 auto-configuration is banned at build time | [Spring Boot 4 & Jackson 3](/en/guide/upgrade/spring-boot-4) |
| SM4-GCM & Argon2id | All encrypted columns write SM4-GCM with HMAC-SM3 blind indexes; password hashing defaults to bounded Argon2id with automatic BCrypt upgrade | [Keys and encryption](/en/boot/crypto-keys) |
| Captcha & startup guards | Login, registration, and SMS require behavioral `captchaToken`; `prod` fails closed when secrets or passwords are missing | [Security checklist](/en/boot/security-checklist) |
| Analytics privacy defaults | `1.0.0` replay enables `maskAllInputs: true` by default; configure page text and response body masking explicitly as needed | [Privacy](/en/track/privacy#turning-on-masking-and-filtering) |

## Full records by repository {#repos}

| Repository | Links |
| --- | --- |
| mugsun-boot | [Releases](https://github.com/mugsun/mugsun-boot/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-boot/blob/main/CHANGELOG.md) |
| mugsun-cloud | [CHANGELOG](https://github.com/mugsun/mugsun-cloud/blob/main/CHANGELOG.md) |
| mugsun-core | [Releases](https://github.com/mugsun/mugsun-core/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-core/blob/main/CHANGELOG.md) |
| mugsun-pc | [Releases](https://github.com/mugsun/mugsun-pc/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-pc/blob/main/CHANGELOG.md) |
| mugsun-track | [Releases](https://github.com/mugsun/mugsun-track/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-track/blob/main/CHANGELOG.md) |
| mugsun-uniappx-ui | [Releases](https://github.com/mugsun/mugsun-uniappx-ui/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-uniappx-ui/blob/main/CHANGELOG.md) |
| mugsun-skills | [Releases](https://github.com/mugsun/mugsun-skills/releases) · [CHANGELOG](https://github.com/mugsun/mugsun-skills/blob/main/CHANGELOG.md) |
| mugsun-docs | [CHANGELOG](https://github.com/mugsun/mugsun-docs/blob/main/CHANGELOG.md) |
