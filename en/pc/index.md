# Admin console overview

[mugsun-pc](https://github.com/mugsun/mugsun-pc) is the companion `1.1.0` admin console for mugsun, built with Vue 3, Vite 7, and Element Plus.

Instead of hardcoded demo routes or mock data, every sidebar menu, button permission, and API call is driven live by [mugsun-boot](/en/boot/).

System administration, multi-tenancy, workflows, and low-code pages ship built in, while Tracking, GIS, and AI Center can be trimmed at build time.

![The Overview page under Tracking](/readme/track-overview-en.png)

## Where to start

<div class="ms-cards">

- [Local development](/en/pc/development) Get HMR running in three minutes, run quality gates, and add new pages.
- [Workbench](/en/pc/workbench) First screen after login: stat cards, release notes, shortcuts, and the AI drawer.
- [GIS and maps](/en/pc/gis) 2D OpenLayers, 3D Cesium, layer imports, and spatial analysis.
- [Docker deployment](/en/pc/deploy-docker) Hardened non-root Nginx image, `/api` proxy, and front gateway rules.

</div>

## Verified engineering baseline

All metrics below come from `mugsun-pc 1.1.0` source tests and headless Chrome runs; see [Benchmarks](/en/guide/benchmark) for full methodology.

| Dimension | Verified baseline | Details |
| --- | --- | --- |
| Full route coverage | 103 routed pages | Zero-bypass real-UI Playwright E2E passes across all routes |
| Warm navigation at 10M rows | 17–46 ms | Measured on high-volume tables across L1–L3 with 0 console or page errors |
| Unit & mutation gates | 3083 unit tests in the last reported run, 218 test files now / 90% mutation gate | Vitest plus StrykerJS protecting HTTP errors, i18n, and cloud API (`94.64%` measured) |
| Transport & build hardening | SM2 / SM4-GCM / zero `eval` | Zero `.map` or `eval` in production `dist/`, non-root Nginx, and strict CSP |
| Themes & locales | Light & dark / ZH & EN | Zero-image frosted-glass + inline SVG stages (login/exceptions/lock/settings) and single-file white-label config |

## Start it

Install Node.js 22.13+ and pnpm 11.11+, and make sure the backend is running on port `8080` via [Getting started](/en/guide/getting-started).

::: code-group

```bash [GitHub]
git clone https://github.com/mugsun/mugsun-pc.git && cd mugsun-pc
pnpm install
pnpm dev
```

```bash [Gitee (CN mirror)]
git clone https://gitee.com/mugsun/mugsun-pc.git && cd mugsun-pc
pnpm config set registry https://registry.npmmirror.com
pnpm install
pnpm dev
```

:::

Vite opens <http://localhost:3006> automatically on the login screen.

Sign in as `admin` with the backend initial password; seeing the sidebar populated from `/auth/info` confirms full-stack connectivity.

During development, `/api` requests proxy to `http://localhost:8080` by default. Point elsewhere by editing `VITE_API_PROXY_URL` in `.env.development`.

::: details Common startup blockers
- **Blank screen or login request fails**: run `curl http://localhost:8080/ping` first to verify the backend is listening.
- **Port 3006 already in use**: update `VITE_PORT` in `.env` and keep `MUGSUN_FRONT_URL` on the backend in sync.
- **Just evaluating the UI**: skip Node.js and spin up the full stack with Docker Compose in [Getting started](/en/guide/getting-started).
:::

## What pages it has

| Menu | Pages |
| --- | --- |
| System settings | Users, roles, and menus; departments, positions, and regions; dictionaries, parameters, holidays, serial numbers, and monitoring |
| [Workflow](/en/boot/features/workflow) | [Flow designer](/en/pc/designer), graphical flow designer, approval center, and todo workbench |
| [Low-code](/en/boot/codegen/) | Code generator, AI-assisted modeling, dynamic tables, and form designer |
| [Tenant operations](/en/boot/tenant/) | Tenants, tenant packages, and dedicated datasources |
| [Open platform](/en/boot/open-api) | API keys, OAuth2 clients, MCP access, and call logs |
| [Tracking](/en/track/) (optional) | Overview, events, funnels, and retention; paths, performance, error issues, and session replay |
| [GIS](/en/pc/gis) (optional) | Map workspace, layers, spatial analysis, examples lab, and basemap setup |
| [AI center](/en/pc/ai-center) (optional) | Models, knowledge bases, app orchestration, MCP toolbox, Data Q&A, quotas, and billing |
| [Cloud governance](/en/cloud/) (with `mugsun-cloud`) | 6 core + 4 optional health probes, paginated runtime log levels, Outbox stats, and DLQ replay |

Both light/dark themes and Chinese/English locales switch live. Below is the GIS map workspace.

![The map page under GIS](/readme/gis-map.png)

## Turn off optional modules {#turn-off-optional-modules}

The three build flags live in `.env` and default to `true`:

```ini
VITE_ENABLE_GIS = true
VITE_ENABLE_TRACK = true
VITE_ENABLE_AI = true
```

Set a flag to `false` and rebuild to omit its routes and plugins from the bundle; you may also delete its directory under `modules/`.

For the matching two-layer backend switches, see [Architecture: optional modules](/en/guide/architecture#two-layers-of-module-switches).

## Tech stack and code layout

| Layer | Libraries |
| --- | --- |
| Core & UI | Vue 3, Vite 7, TypeScript, Element Plus, Tailwind CSS 4, Pinia |
| Charts & GIS | ECharts 6, OpenLayers, Cesium |
| Workflows & low-code | Vue Flow, FormCreate |
| Security & transport | `sm-crypto` (SM2/SM4-GCM), DOMPurify, `@mugsun/track-web` |

| Directory | Responsibility |
| --- | --- |
| `src/` | Auth, SM2/SM4-GCM HTTP client, dynamic routing, and system pages |
| `modules/gis/` | Optional: 2D/3D maps, layers, and spatial analysis |
| `modules/track/` | Optional: tracking setup, funnels, retention, errors, and replay |
| `modules/ai/` | Optional: models, knowledge bases, app orchestration, MCP, and assistant |
| `e2e/` `e2e-ui/` `e2e-smoke/` | Playwright end-to-end suites, mocked UI checks, and live smoke tests |
| `docker/` | Non-root Nginx templates, CSP startup validator, and Compose files |

Run `pnpm gen:api` against a running backend to regenerate strong OpenAPI TypeScript types in `src/types/api/openapi.d.ts`.

## Current limits

- Requires a live `mugsun-boot` backend; no standalone mock backend is bundled.
- A public read-only demo is live at <https://demo.mugsun.com> (visitor `demo` / `MugsunDemo2026!`; write, upload, and AI routes are blocked). Launch locally with Docker via [Live demo](/en/demo#local) for full read/write access.

## License

MIT licensed. Derived from [art-design-pro](https://github.com/Daymychen/art-design-pro) (MIT); keep the root `NOTICE` file when redistributing.

## Next steps

<div class="ms-cards">

- [Local development](/en/pc/development) Scripts, quality gates, session storage, and adding pages.
- [Designers](/en/pc/designer) Approval flow designers and the AI app orchestration canvas.
- [UI self-check](/en/pc/ui-check) Catch layout bugs locally and run live-backend smoke tests.
- [Content Security Policy (CSP)](/en/pc/csp) Enable strict blocking mode and run the CSP E2E suite.

</div>
