<div align="center">
  <a href="https://mugsun.com/en/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://mugsun.com/logo-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="https://mugsun.com/logo.svg" />
      <img src="https://mugsun.com/logo.svg" alt="Mugsun" width="220" />
    </picture>
  </a>

  <h1>mugsun-docs</h1>

  <p><strong>Official bilingual VitePress 2 documentation portal for the Mugsun open-source platform — <a href="https://mugsun.com/en/">mugsun.com</a>.</strong></p>

  <p>
    <a href="https://github.com/mugsun/mugsun-docs/releases/latest"><img src="https://img.shields.io/github/v/release/mugsun/mugsun-docs?style=flat-square&color=1d84ff" alt="Release" /></a>
    <a href="https://github.com/mugsun/mugsun-docs/actions/workflows/docs-ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/mugsun/mugsun-docs/docs-ci.yml?branch=main&style=flat-square&label=Docs%20CI" alt="Docs CI" /></a>
    <a href="https://github.com/mugsun/mugsun-docs/actions/workflows/security.yml"><img src="https://img.shields.io/github/actions/workflow/status/mugsun/mugsun-docs/security.yml?branch=main&style=flat-square&label=Security" alt="Security" /></a>
    <img src="https://img.shields.io/badge/VitePress-2-646CFF?style=flat-square&logo=vitepress&logoColor=white" alt="VitePress 2" />
    <a href="./LICENSE"><img src="https://img.shields.io/github/license/mugsun/mugsun-docs?style=flat-square&color=2ea44f" alt="License: MIT" /></a>
  </p>

  <p><a href="./README.md">简体中文</a> · <strong>English</strong> &nbsp;|&nbsp; <a href="https://mugsun.com/en/">Live Docs</a> · <a href="https://mugsun.com/">中文文档</a> · <a href="https://demo.mugsun.com">Admin Demo</a> · <a href="https://mugsun.com/demo/">ms-ui Demo</a> · <a href="https://gitee.com/mugsun/mugsun-docs">Gitee Mirror</a> · <a href="./CHANGELOG.md">Changelog</a></p>
</div>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://mugsun.com/screenshots/pc/system-menu-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="https://mugsun.com/readme/system-menu.png" />
    <img src="https://mugsun.com/readme/system-menu.png" alt="Mugsun admin console menu management preview hosted on mugsun.com (light/dark themes)" width="100%" />
  </picture>
</p>

<details>
<summary>More docs visual assets: embedded ms-ui H5 component demo (mugsun.com/demo/)</summary>

<p align="center">
  <a href="https://mugsun.com/demo/">
    <img src="https://mugsun.com/readme/uniappx-demo.png" alt="ms-ui cross-platform H5 live demo" width="100%" />
  </a>
</p>

</details>

Source repository for the bilingual Mugsun documentation portal (258 Chinese pages at root and 258 mirrored English pages under `en/`), shipping with auto-generated `llms.txt`, benchmark charts, and an embedded H5 component playground.

## Request a feature in one sentence

[Try the zero-jargon prompt](https://mugsun.com/en/guide/ai-workflow#prompt) to add purchase order approvals. `mugsun-autopilot` starts the stack, builds the feature and walks through it as both requester and approver.

Follow `mugsun_ux_audit_playbook` and run [`pnpm run verify:visual --interactive`](https://mugsun.com/en/pc/development#visual) in the PC checkout.

Run [`npm run verify:native`](https://mugsun.com/en/app/ai-factory#native) in App, review every screenshot and test on a device. Rebuild and retest after fixes, then report results and any outstanding checks.

## 60-Second Local Preview & Writing

Prerequisites: Node.js 22 and pnpm 11.

```bash
git clone https://github.com/mugsun/mugsun-docs.git && cd mugsun-docs
pnpm install --frozen-lockfile
pnpm run docs:dev
```

Open <http://localhost:5173> in your browser; saved edits reload automatically. Never pass `--host` when running the dev server locally.

Before committing, run the production build, Chinese paragraph width check, and workflow validation:

```bash
pnpm run docs:build
python3 scripts/check-doc-width.py --all
python3 scripts/check-workflows.py
python3 scripts/test-upstream-sync.py
python3 scripts/check-upstream-sync.py --strict
```

### Writing Rules

1. Read [docs/STYLE.md](./docs/STYLE.md) before editing or adding documentation pages.
2. Update both the Chinese page and its `en/` counterpart in the same commit with matching structure.
3. Register new pages in both `.vitepress/config/zh.ts` and `.vitepress/config/en.ts`.
4. Verify all commands, ports, versions, and config keys directly against each repository's `main` branch.
5. Keep every Chinese paragraph and list item on a single line within 80 visible characters (no hard-wrapping).

<details>
<summary>Production build, sub-path deployment, and live site settings</summary>

On pushes to `main`, Docs CI checks workflows, paragraph width, the changelog and upstream sync, then verifies the build and offline links.

Once all checks pass, `deploy-docs.yml` deploys the same build artifact atomically to Alibaba Cloud (`mugsun.com`).

To publish manually, select `main` in the Docs CI workflow and enable `deploy`. Manual runs only check the site by default.

The site base path is controlled by `DOCS_BASE` (defaults to `/` for custom domains). To build for a sub-path or preview the production output locally:

```bash
DOCS_BASE=/mugsun-docs/ pnpm run docs:build
pnpm run docs:preview
```

| Setting | Value |
| --- | --- |
| Canonical domain | `mugsun.com` (Alibaba Cloud ICP ECS via atomic `scripts/deploy-aliyun.sh`) |
| Build runtime | Node.js 22 + pnpm 11 |
| `DOCS_BASE` | `/` |
| Output directory | `.vitepress/dist` (also works directly on Cloudflare Pages) |

</details>

## Site Architecture & Build Pipeline

```mermaid
flowchart LR
  SRC["ZH/EN Markdown & Assets (516 pages)"] --> BUILD["VitePress 2 Build & llms.txt"]
  BUILD --> CI["Docs CI Workflows, Width, Changelog, Sync & Links"]
  CI --> DEPLOY["Aliyun Atomic Deploy (mugsun.com)"]
```

## Site Map & Documentation Sections

| Path / Entry | Live Route | Contents |
| --- | --- | --- |
| `guide/` | [Quick Start](https://mugsun.com/en/guide/getting-started) · [AI-first workflow](https://mugsun.com/en/guide/ai-workflow) · [Architecture](https://mugsun.com/en/guide/architecture) | Introduction, quickstart, architecture, production go-live, benchmarks, security, Xinchuang, errors, FAQ, and upgrades (15 pages × 2) |
| `guide/benchmark.md` | [Benchmarks](https://mugsun.com/en/guide/benchmark) | 5-database, 3-scale benchmark suite, interactive SVG charts + 103-route data explorer |
| `core/` | [Core Docs](https://mugsun.com/en/core/) | `mugsun-core` (`v2.0.0`) Maven Central BOM, zero-Spring core tool, and 17 starters |
| `boot/` | [Backend Docs](https://mugsun.com/en/boot/) | `mugsun-boot` (`v2.0.0`) RBAC, multi-tenancy, workflow, GIS, AI, tenant audit chains & 6 dialects (40 pages × 2) |
| `cloud/` | [Microservices Docs](https://mugsun.com/en/cloud/) | `mugsun-cloud` 6 core + 4 optional services, 8 DBs, Outbox, Cell routing & minimal K8s (2 pages × 2) |
| `pc/` | [Admin Console Docs](https://mugsun.com/en/pc/) | `mugsun-pc` (`v2.0.0`) Vue 3 development, dynamic permissions, UI checks, and Docker deploy (14 pages × 2) |
| `track/` | [Analytics SDK Docs](https://mugsun.com/en/track/) | `mugsun-track` (`v1.0.0`) setup, 10 plugins, Web Vitals, privacy, and session replay (15 pages × 2) |
| `uniappx/` | [UI Library Docs](https://mugsun.com/en/uniappx/) | `mugsun-uniappx-ui` (`v1.1.6`) `ms-ui` Vapor components and scene templates (163 pages × 2) |
| `app/` | [Mobile App Docs](https://mugsun.com/en/app/) | `mugsun-app` (`v2.0.0`) five-platform Vapor starter, compliance, and AI factory scaffolds (5 pages × 2) |
| `start/` | [Project Generator](https://mugsun.com/en/start/) | `mugsun-start` (`2.0.0`) Swiss spec sheet [start.mugsun.com](https://start.mugsun.com), local containers, and CLI guide |
| `demo.md` & `public/` | [Live Demo Guide](https://mugsun.com/en/demo) · [H5 Playground](https://mugsun.com/demo/) | Demo guide, embedded H5 component playground, benchmark charts, brand SVGs, and repo screenshots |
| `.vitepress/config/` | [llms.txt](https://mugsun.com/llms.txt) · [en/llms.txt](https://mugsun.com/en/llms.txt) | Bilingual `zh.ts`/`en.ts` navigation and build-time `llms.txt` generation |
| `en/` | [English Portal](https://mugsun.com/en/) | 1:1 English mirror of every documentation section (258 pages) |
| `docs/STYLE.md` | Repo internal | Hard length budgets, terminology standards, screenshot specs, and pre-PR checklist |

## Automated Docs Quality Gates

| Gate | Workflow / Script | What It Enforces |
| --- | --- | --- |
| Chinese Width Gate | `docs-ci.yml` · `scripts/check-doc-width.py` | Every added/modified Chinese paragraph or list item stays `<= 80` visible chars on one line |
| Upstream sync | `docs-ci.yml` · `scripts/check-upstream-sync.py --strict` | Check both languages against the starter and App snapshots, including counts, tools and skills. With sibling repos present, failures reading Git history or the Start catalog block deployment |
| Dead-Link Blocking | `docs-ci.yml` · `docs:build` + `lychee` | VitePress fails on internal dead links + offline `lychee` scans `.vitepress/dist/**/*.html` |
| Repo Hygiene & Changelog | `docs-ci.yml` · `repo-checks.yml` | `check-changelog.py`, full-file `CHANGELOG.md <= 80` chars, `CLAUDE.md -> AGENTS.md` symlink, and Gitleaks |
| Secret & Dependency Security | `security.yml` · `scripts/check-vulns.py` | Full-history `gitleaks`, `osv-scanner`, and `pnpm audit` high-severity gates (plus daily cron) |
| Workflow checks and deployment | `docs-ci.yml` · `deploy-docs.yml` | `check-workflows.py` verifies permissions and pinned Action SHAs. Deployment on `main` uses only the checked artifact from the same run |

## Mugsun Ecosystem

| Repository | Version | Role |
| --- | --- | --- |
| [mugsun-boot](https://github.com/mugsun/mugsun-boot) | `v2.0.0` | Modular Spring Boot 4 backend (RBAC, tenancy, read/write split, tenant audit chains, AppCDS, 6 dialects) |
| [mugsun-cloud](https://github.com/mugsun/mugsun-cloud) | `main` | Autonomous microservices (6 core + 4 optional, 8 DBs, Outbox, Cell gateway, AppCDS, minimal K8s) |
| [mugsun-pc](https://github.com/mugsun/mugsun-pc) | `v2.0.0` | Vue 3.5 + Vite 7 + Element Plus admin console with dynamic permissions, cloud dashboard, and light/dark themes |
| [mugsun-core](https://github.com/mugsun/mugsun-core) | `v2.0.0` | Maven Central foundation (BOM + zero-Spring core tool + 17 starters incl. read/write split) |
| [mugsun-track](https://github.com/mugsun/mugsun-track) | `v1.0.0` | Self-hosted browser analytics SDK (`@mugsun/track-web`: events, Web Vitals, errors & replay) |
| [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui) | `v1.1.6` | Native uni-app x Vapor UI library for 5 platforms with 151 public components (140 main components + 8 companion subcomponents + 3 compatibility components) across 10 packages, plus 9 scene templates |
| `mugsun-app` (private) | `v2.0.0` | Five-platform Vapor mobile app starter (12 app pages including 2 tabs, offline queue and 21 MCP tools, [docs](https://mugsun.com/en/app/)) |
| [mugsun-start](https://github.com/mugsun/mugsun-start) | `2.0.0` | Official project generator [start.mugsun.com](https://start.mugsun.com) (spec sheet, inspector, local containers & CLI) |
| **[mugsun-docs](https://github.com/mugsun/mugsun-docs)** | **`v2.0.0`** | **Bilingual documentation site [mugsun.com](https://mugsun.com/en/) & `llms.txt` source** |
| [mugsun-skills](https://github.com/mugsun/mugsun-skills) | `v2.0.0` | 20 Agent Skills and 10 MCP tools for full-stack development. Install with `npx skills` or through the [plugin marketplace](https://github.com/mugsun/mugsun-skills/blob/main/README_EN.md#2-claude-code) |

> ⭐ **100% MIT open source — no paywalls, no encrypted bundles.** If Mugsun saves your team engineering time, give the repository a **Star** or open an [Issue](https://github.com/mugsun/mugsun-docs/issues) with feedback and feature requests.

## Contributing & License

- Please read the [Contributing Guide](./CONTRIBUTING.md) ([English](https://github.com/mugsun/.github/blob/main/CONTRIBUTING_EN.md)) and [Style Guide](./docs/STYLE.md) before opening a PR.
- Report security vulnerabilities privately via [SECURITY.md](https://github.com/mugsun/.github/blob/main/SECURITY.md); never open a public issue.
- Released under the [MIT License](./LICENSE). The brand font license is at [LICENSE-Saira-OFL.txt](./public/brand/LICENSE-Saira-OFL.txt).
