# mugsun-app (Cross-Platform Mobile Starter)

mugsun-app is a cross-platform mobile application starter built on uni-app x Vapor Mode and `ms-ui`. One standard TypeScript codebase targets five platforms.

It ships with 4 tab pages and 13 subpackage pages covering auth, AI chat, store compliance, an appearance studio, an offline optimistic queue, and Pro DevTools.

## Where to start

<div class="ms-cards">

- [Getting started & initialization](/en/app/getting-started) Run mock mode in minutes, initialize a project, switch adapters and verify UI locks.
- [Core & backend integration](/en/app/core-and-backend) Explore the 11 core hooks, offline queue and the live `mugsun-boot` API contract.
- [Production & store compliance](/en/app/production-compliance) Bilingual offline compliance, URL allowlist, redaction and four-store release gates.
- [AI factory & CLI scaffolds](/en/app/ai-factory) Use 4 built-in skills, the 10-tool local MCP server and 3 zero-dependency code generators.

</div>

## Stack and target platforms

| Item | Details |
| --- | --- |
| Engine & language | uni-app x Vapor Mode (Bytecode), standard TypeScript |
| Component library | Vendored `ms-ui` (`1.1.1`) + `ms-kits` + `ms-markdown`; public repo docs at `mugsun-uniappx-ui` (`v1.1.1`) |
| Target platforms | iOS, Android, HarmonyOS NEXT (pending device QA), WeChat Mini Program, Web (H5) |
| Backend adapters | Built-in `mock`, `rest` and `mugsun-boot` adapters; works without a backend |
| Tooling runtime | Node.js 22.15+ for all CLI scaffolds, gates and the MCP server, zero npm dependencies |
| License | MIT; `mugsun-app` repository is currently private (use open-source [ms-ui](https://github.com/mugsun/mugsun-uniappx-ui) and [start.mugsun.com](https://start.mugsun.com)) |

## Layered directory layout and 17-page shell

Framework internals and business code live in separate directories so base upgrades stay low-risk.

| Path | Responsibility | Notes |
| --- | --- | --- |
| `core/` | HTTP, SSE, `offline/queue.ts`, router, stores, storage, security and 11 hooks | Upgrade-safe core; import hooks by deep path |
| `config/` | `env.ts`, `routes.ts`, `compliance.ts` | Single source of truth for project config |
| `api/` | Business API modules calling `getHttpClient()` or generated clients | Business workspace |
| `components/app-page` | Shared page shell integrating `ms-page` v2, feedback host and dev trigger | Main-package wrapper component |
| `pages/` | 4 tab pages (`home`, `discover`, `inbox`, `mine`) plus `ms-feedback-dialog` | 5 main-package entries in `pages.json` |
| `subpackages/` | `auth`, `ai`, `dev`, `settings` (5 pages) and `common` (5 pages), 13 total | Includes appearance studio, compliance and Pro DevTools |
| `uni_modules/ms-*` | `ms-ui`, `ms-kits` and `ms-markdown` locked by SHA-256 checksums | Managed via `npm run sync:ui` |
| `scripts/` & `tools/` | Static gates, generators, `check-i18n` and 10-tool local MCP server | Zero third-party dependencies |

## Vapor Mode coding rules

Every `.uvue` and `.ts` file is checked by `npm run check:vapor` to prevent cross-platform build and runtime pitfalls.

- Use `<script setup lang="ts">` and pure `.ts` only; never use `lang="uts"`, `interface`, or `UTSJSONObject`.
- Use flat BEM class selectors; avoid `scoped`, `:deep()`, `grid`, `gap`, and `position: sticky`.
- Follow the five-platform Vapor CSS guards: use `px` for `letter-spacing` and direction keywords instead of `deg` in gradients.
- On Android Vapor, never combine `background-color` with a translucent `linear-gradient` on the same element; split the gradient into a `__sheen` child layer.
- Never call `await uni.request(...)`; issue all requests through `core/http` (`AbortablePromise<T>`).
- Keep `core/hooks/` barrel-free (no `core/hooks/index.ts`) and import `core/hooks/useXxx` by deep path to protect mini-program main package size.

## Next steps

<div class="ms-cards">

- [Getting started & initialization](/en/app/getting-started) Clone the starter and run `doctor` and `check:all` to get started.
- [ms-ui component docs](/en/uniappx/) Browse 137 core components (151 docs pages incl. kits and templates) and live H5 demos.
- [Architecture](/en/guide/architecture) See how `mugsun-app` connects to the backend, admin console and analytics.

</div>
