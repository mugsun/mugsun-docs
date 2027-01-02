---
title: Introduction
description: What mugsun 2.0.0 is, how it differs from typical admin starters, what repositories it ships, and how to pick your starting path in 30 seconds.
---

# Introduction

## Pick your path in 30 seconds

- **Try it now.** Open the [live demo](/en/demo) or [run locally](/en/guide/getting-started) with Git + Docker Compose.
- **Create a project.** Use the [project generator](/en/start/) or [run from source](/en/guide/getting-started#local-development).
- **Develop with AI.** Install [Mugsun Skills](/en/guide/ai-workflow) and approve a plan before any code changes.

## What Mugsun provides

Most enterprise admin projects lose weeks stitching together RBAC, multi-tenancy, workflows, analytics, and compliant encryption before writing any domain code.

mugsun 2.0.0 delivers the backend and admin console together under one 100% MIT-licensed stack, with product analytics, GIS, and AI built as optional modules you can omit or toggle off.

![Workbench shown after signing in](/screenshots/pc-workbench.png)

## How mugsun 2.0.0 compares to typical admin starters

When evaluating a production foundation, five source-verified differences stand out:

| Dimension | Typical open-source admin starter | mugsun 2.0.0 |
| --- | --- | --- |
| License & completeness | Core free, advanced features closed or paywalled | 100% MIT across every public repo, zero paywalls |
| Built-in domain modules | Basic CRUD menus; analytics, GIS, AI bought separately | Analytics, GIS, AI, workflows, and MCP in-repo and trimmable |
| Large-table performance | No public 10M-row proof; deep pages and exports OOM | 5 DBs verified at 10M rows (103 routes), up to `14.52x` speedup, 0 MB export delta |
| Security & quality gates | Plaintext/BCrypt defaults and manual QA | SM2/SM3/SM4-GCM, Argon2id, MLPS checks, 100% PITest, 103/103 real-UI E2E |
| Xinchuang & multi-DB | MySQL-only or hand-patched SQL forks | Six-dialect `V1__baseline.sql`, 5 DBs live-verified + Oracle & SQL Server |

Explore the full evidence in [Performance benchmarks](/en/guide/benchmark), [Security & quality](/en/guide/security), and [Xinchuang & multi-DB](/en/guide/xinchuang).

## What is included

| Repository | Role | Version | Core stack |
| --- | --- | --- | --- |
| [mugsun-boot](/en/boot/) | Modular backend (single JAR, AppCDS, tenant audit) | `2.0.0` | JDK 25, Spring Boot 4, MyBatis-Flex |
| [mugsun-cloud](/en/cloud/) | Autonomous microservices (6 core + 4 optional, 8 DBs) | `main` | Spring Cloud, Nacos 3, Outbox, K8s |
| [mugsun-pc](/en/pc/) | Admin console (103 verified pages + cloud dashboard) | `2.0.0` | Vue 3, Vite 7, Element Plus |
| [@mugsun/track-web](/en/track/) | Browser analytics SDK (npm) | `1.0.0` | TypeScript, IndexedDB, rrweb |
| [ms-ui](/en/uniappx/) | 151 public components (140 main, 8 companion subcomponents, 3 compatibility components) | `v1.1.6` | uni-app x Vapor mode, uvue, TypeScript |
| [mugsun-app](/en/app/) | Cross-platform mobile starter (12 app pages including 2 tabs) | `2.0.0` | uni-app x Vapor mode, `ms-ui`, TypeScript |
| [mugsun-core](/en/core/) | Shared BOM and 17 Starters (incl. read/write split) | `2.0.0` | Maven Central (`com.mugsun`, JDK 25) |
| [mugsun-start](/en/start/) | Project generator (Spec Sheet & CLI) | `2.0.0` | JDK 25, Spring Boot 4, Vue 3 |
| [mugsun-skills](https://github.com/mugsun/mugsun-skills) | 20 Agent Skills | `v2.0.0` | [Autonomous delivery](/en/guide/ai-workflow#autopilot) with `mugsun-autopilot` and 10 MCP tools |

Every repository is MIT-licensed. Adopt the complete platform, or import `mugsun-core`, `@mugsun/track-web`, or `ms-ui` independently.

`ms-ui` lives at [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui); this docs site provides 151 interactive component pages and 9 scene guides.

## How it runs

<ArchDiagram />

- The backend builds into one executable JAR backed by PostgreSQL and Redis, or switches to MySQL and domestic databases via Maven profiles.
- The admin console sends API calls to `/api`; menus, dynamic routes, and button permissions come directly from `/auth/info`.
- Analytics, GIS, and AI can be omitted at build time or switched off at startup via environment variables.
- Analytics ingestion writes to a separate `mugsun_track` database so event spikes never compete with core transactional tables.

See [Architecture](/en/guide/architecture) for repository boundaries and two-layer module switches.

## More evaluation and development paths

| Your goal right now | Start here | Est. time |
| --- | --- | --- |
| Review 10M-row multi-DB proof for architecture sign-off | [Performance benchmarks](/en/guide/benchmark) | 3 min |
| Verify domestic DBs, ARM64, and GM/T compliance | [Xinchuang & multi-DB](/en/guide/xinchuang) · [Security & quality](/en/guide/security) | 5 min |
| Try the mobile UI library right in your browser | [Live demo](/en/demo#ms-ui) | 1 min |
| Build a 5-platform mobile app (iOS/Android/HarmonyOS/Mini Program/H5) | [mugsun-app quickstart](/en/app/getting-started) | 5 min |
| Evaluate 8-DB microservices, Outbox, and minimal K8s deploy | [mugsun-cloud overview](/en/cloud/) | 5 min |

## Good fit vs. not a fit

| Good fit | Not a fit |
| --- | --- |
| Enterprise admin and SaaS systems where data stays private | Pure no-code drag-and-drop website builders |
| Teams consolidating admin console and self-hosted analytics | Frontend-only template projects without a backend |
| Projects requiring domestic databases, GM/T crypto, or MLPS compliance | Teams looking for a hosted cloud analytics service |

## Next steps

<div class="ms-cards">

- [Getting started](/en/guide/getting-started) Launch the full stack locally with three Docker commands.
- [Performance benchmarks](/en/guide/benchmark) Explore 10M-row benchmarks across five databases.
- [Security & quality](/en/guide/security) Inspect GM/T encryption, MLPS checks, and quality gates.
- [Xinchuang & multi-DB](/en/guide/xinchuang) Review the 7-database matrix and switching guide.

</div>
