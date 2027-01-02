# mugsun-app (Cross-Platform Mobile Starter)

mugsun-app is a cross-platform mobile application starter built on uni-app x Vapor Mode and `ms-ui`. One standard TypeScript codebase targets five platforms.

Open [Mugsun Start](https://start.mugsun.com), choose a full-stack or backend project and select **Include mobile app**. Download and unzip the project, then open `mobile/`. For a standalone app, choose `mobile-app`.

The app has 12 pages, including 2 main-package tabs and 10 subpackage pages. The main package also registers one feedback dialog, `ms-feedback-dialog`, which is counted separately.

## Where to start

<div class="ms-cards">

- [Getting started & initialization](/en/app/getting-started) Run mock mode in minutes, initialize a project, switch adapters and verify UI locks.
- [Core & backend integration](/en/app/core-and-backend) Explore common hooks, the offline queue and the `mugsun-boot` API contract.
- [Production & store compliance](/en/app/production-compliance) Bilingual offline compliance, URL allowlist, redaction and four-store release gates.
- [AI factory & CLI scaffolds](/en/app/ai-factory) Use 7 skills, 21 MCP tools and the code generators.

</div>

## Stack and target platforms

| Item | Details |
| --- | --- |
| Engine & language | uni-app x Vapor Mode (Bytecode), standard TypeScript |
| Component library | Template pin `1.1.4`. Recommended target `ms-ui` `1.1.6`. Check the [bundled version and sync steps](/en/app/getting-started) before upgrading. See the [component docs](/en/uniappx/). |
| Target platforms | iOS, Android, HarmonyOS NEXT (pending device QA), WeChat Mini Program, Web (H5) |
| Backend adapters | Built-in `mock`, `rest` and `mugsun-boot` adapters; works without a backend |
| Tooling runtime | Node.js 22.15+ for all CLI scaffolds, gates and the MCP server, zero npm dependencies |
| License | MIT; `mugsun-app` repository is currently private (use open-source [ms-ui](https://github.com/mugsun/mugsun-uniappx-ui) and [start.mugsun.com](https://start.mugsun.com)) |

## Directory layout for the 12 app pages

Framework internals and business code live in separate directories so base upgrades stay low-risk.

| Path | Responsibility | Notes |
| --- | --- | --- |
| `core/` | HTTP, SSE, `offline/queue.ts`, routing, storage, security and 20 hooks | Import hooks by deep path |
| `config/` | `tabs.ts` defines the bottom tabs and `routes.ts` defines app routes | Keep both in sync with `pages.json` |
| `api/` | Business API modules calling `getHttpClient()` or generated clients | Business workspace |
| `components/app-page` | Shared page shell integrating `ms-page` v2, feedback host and dev trigger | Main-package wrapper component |
| `pages/` | Home (`pages/home/index`) and Mine (`pages/mine/index`) | These 2 pages form the bottom tab bar |
| `subpackages/` | `auth/login`, `settings` (5 pages), `common` (3 pages) and `dev/inspector` | 10 pages total |
| `uni_modules/ms-*` | UI library and add-ons with a SHA-256 sync lock | Managed via `npm run sync:ui` |
| `scripts/` & `tools/` | Static checks, code generators and local MCP server | Zero third-party dependencies |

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
