---
title: Introduction
description: Learn what mugsun 1.0.0 includes, its verified engineering strengths, boundaries, and entry paths.
---

# Introduction

mugsun 1.0.0 is an MIT-licensed open-source enterprise admin platform where the backend and admin console ship together.

Permissions, multi-tenancy, workflows, and code generation work out of the box, while product analytics, GIS, and AI are optional modules.

![Workbench shown after signing in](/screenshots/pc-workbench.png)

## Why mugsun 1.0.0

| Area | Verified evidence | Guide |
| --- | --- | --- |
| 10M-row performance | PG 16 P50 `19.99 ms` across 103 routes at 10.07M rows, up to `14.52x` query speedup | [Benchmarks](/en/guide/benchmark) |
| GM/T security | SM2 transport, SM4-GCM field encryption, Argon2id, hash-chain audit, 100% mutation gate | [Security & quality](/en/guide/security) |
| Xinchuang & multi-DB | 5 databases verified at 10M rows with 0% error, plus Oracle and SQL Server single-baseline DDL | [Xinchuang & multi-DB](/en/guide/xinchuang) |
| Full-stack synergy | Backend drives dynamic menus, routes, and permissions; mobile ships with a live H5 demo | [Live demo](/en/demo) |
| Engineering rigor | 103/103 zero-bypass real-UI Playwright E2E, Trivy 0 Critical CVEs, Sigstore OIDC signing | [Security & quality](/en/guide/security) |

## What is included

| Repository | Role | Version | Core stack |
| --- | --- | --- | --- |
| [mugsun-boot](/en/boot/) | Modular backend (single JAR) | `1.0.0` | JDK 21, Spring Boot 4, MyBatis-Flex |
| [mugsun-pc](/en/pc/) | Admin console (103 verified pages) | `1.0.0` | Vue 3, Vite 7, Element Plus |
| [@mugsun/track-web](/en/track/) | Browser analytics SDK (npm) | `1.0.0` | TypeScript, IndexedDB, rrweb |
| [ms-ui](/en/uniappx/) | uni-app x UI library (151 components) | `v1.0.1` | uni-app x Vapor mode, uvue, TypeScript |
| [mugsun-core](/en/core/) | Shared BOM and 16 Starters | `1.0.0` | Maven Central (`com.mugsun`) |
| [mugsun-start](/en/start/) | Project generator | In dev | Spring Initializr |

All repositories are released under MIT. You can adopt the full stack or use `mugsun-core`, `@mugsun/track-web`, or `ms-ui` standalone.

`ms-ui` is open-sourced at [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui); this docs site provides 120 interactive component pages and 8 scene guides.

The reference mobile app skeleton `mugsun-app` is currently in development; see the [ms-ui overview](/en/uniappx/).

## How it runs

<ArchDiagram />

- The backend builds into a single executable JAR backed by PostgreSQL and Redis, with optional MySQL and domestic DB profiles.
- The admin console sends API traffic to `/api`; menus, routes, and button permissions come from `/auth/info`.
- Analytics, GIS, and AI can be omitted at Maven build time or toggled off via environment variables at startup.
- Product analytics events are stored in a dedicated `mugsun_track` database isolated from business tables.

See [Architecture](/en/guide/architecture) for repository boundaries and module switch rules.

## Choose your path

| Goal | Recommended start | Est. time |
| --- | --- | --- |
| Try the full console with zero local build tools | [Getting started (Docker)](/en/guide/getting-started) | 5 min |
| Develop backend APIs and console pages from source | [Getting started (from source)](/en/guide/getting-started#local-development) | 10 min |
| Review 10M-row multi-DB performance numbers | [Performance benchmarks](/en/guide/benchmark) | 3 min |
| Deploy on domestic databases, ARM64, or GM/T crypto | [Xinchuang & multi-DB](/en/guide/xinchuang) | 5 min |
| Interact with the mobile component library right now | [Live demo](/en/demo#ms-ui) | 1 min |

## Good fit vs. not a fit

| Good fit | Not a fit |
| --- | --- |
| Enterprise admin and SaaS systems where data stays private | Pure no-code drag-and-drop website builders |
| Teams wanting an admin console plus self-hosted analytics | Frontend-only template projects without a backend |
| Projects requiring domestic databases, GM/T crypto, or MLPS compliance | Teams looking for a hosted cloud analytics service |

## Next steps

<div class="ms-cards">

- [Getting started](/en/guide/getting-started) Launch the full stack locally with three Docker commands.
- [Performance benchmarks](/en/guide/benchmark) Explore 10M-row benchmarks across five databases.
- [Security & quality](/en/guide/security) Inspect GM/T encryption, MLPS checks, and quality gates.
- [Xinchuang & multi-DB](/en/guide/xinchuang) Review the 7-database matrix and switching guide.

</div>
