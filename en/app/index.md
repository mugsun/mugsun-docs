# mugsun-app (Cross-Platform Mobile Starter)

mugsun-app is a cross-platform mobile application starter built on uni-app x Vapor Mode and `ms-ui`. One standard TypeScript codebase targets five platforms.

It ships with a clean 12-page, 2-tab shell. Authentication, compliance flows, an offline queue and Pro DevTools are built in, while business pages are generated on demand.

## Where to start

<div class="ms-cards">

- [Getting started & branding](/en/app/getting-started) Run mock mode in minutes, apply branding, generate icons and manage addons.
- [Core & backend integration](/en/app/core-and-backend) Explore 20 hooks, reusable `app-*` blocks and the live `mugsun-boot` API contract.
- [Production & store compliance](/en/app/production-compliance) Five-platform updates, payment guardrails, push, biometrics, UGC safety and store checklists.
- [AI factory & CLI scaffolds](/en/app/ai-factory) Use 7 executable skills, the local MCP server and zero-dependency code generators.

</div>

## Stack and target platforms

| Item | Details |
| --- | --- |
| Engine & language | uni-app x Vapor Mode (Bytecode), standard TypeScript |
| Component library | Official `ms-ui` (`1.0.4`) + `ms-kits`, plus 8 on-demand addon packages |
| Target platforms | iOS, Android, HarmonyOS NEXT, WeChat Mini Program, Web (H5) |
| Backend adapters | Built-in `mock`, `rest` and `mugsun-boot` adapters; works without a backend |
| Tooling runtime | Node.js 22+ for all CLI scaffolds, gates and the MCP server, zero npm dependencies |
| License | MIT, source at [mugsun/mugsun-app](https://github.com/mugsun/mugsun-app) |

## Layered directory layout and 12-page shell

Framework internals and business code live in separate directories so base upgrades stay low-risk.

| Path | Responsibility | Notes |
| --- | --- | --- |
| `core/` | HTTP, router, stores, storage, payment, security, platform bridges and 20 hooks | Upgrade-safe core; import hooks by deep path |
| `config/` | `env.ts`, `tabs.ts`, `routes.ts`, `compliance.ts` | Single source of truth for project config |
| `api/` | Business API modules calling `getHttpClient()` or generated clients | Business workspace |
| `components/app-*` | `app-page` plus 4 shared hero, metric, filter and section blocks | Business components use the `app-` prefix |
| `pages/` | Main package holds only `home` and `mine` tabs to keep bundle size small | Add tabs with `npm run gen:tab` |
| `subpackages/` | 10 core/compliance/dev pages: login, settings, privacy, account delete, password, legal, webview, 404, inspector | Add pages with `gen:page` or `gen:module` |
| `uni_modules/ms-*` | `ms-ui`, `ms-kits` and installed addons locked by SHA-256 checksums | Managed via `sync:ui` and `addon` |
| `scripts/` & `tools/` | 8 static gates, generators, branding/icon CLIs and the local MCP server | Zero third-party dependencies |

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

- [Getting started & branding](/en/app/getting-started) Clone the starter and customize branding and icons with one command.
- [ms-ui component docs](/en/uniappx/) Browse all 151 components with props, events and live H5 demos.
- [Architecture](/en/guide/architecture) See how `mugsun-app` connects to the backend, admin console and analytics.

</div>
