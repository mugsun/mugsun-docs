# Admin console overview

[mugsun-pc](https://github.com/mugsun/mugsun-pc) is the `1.0.0` admin console for mugsun, built with Vue 3, Vite 7 and Element Plus. Every API it calls is served by [mugsun-boot](/en/boot/).

System administration, multi-tenancy, workflows and low-code pages ship built in. Product analytics, GIS and the AI center are three optional modules that can be trimmed at build time.

![The Overview page under Tracking](/readme/track-overview-en.png)

## Where to start

<div class="ms-cards">

- [Local development](/en/pc/development) Start commands, test suites, API type generation and adding a page.
- [Workbench](/en/pc/workbench) Stat cards, changelog, shortcuts and the AI assistant drawer.
- [GIS and maps](/en/pc/gis) 2D OpenLayers, 3D Cesium, layers and spatial analysis.
- [Docker deployment](/en/pc/deploy-docker) Non-root Nginx image, `/api` proxying and front gateway setup.

</div>

## Verified engineering baseline

The figures below come from the `mugsun-pc 1.0.0` source tree and headless Chrome runs; see [Benchmarks](/en/guide/benchmark) for full methodology.

| Dimension | Verified baseline | Notes |
| --- | --- | --- |
| Route coverage | 103 routed pages | Zero-bypass real-UI Playwright E2E passes across all pages |
| Warm navigation | 17–46 ms | Measured across high-volume tables at 10M rows with 0 console errors |
| Unit & mutation | 871 unit tests / 90% mutation gate | Vitest plus StrykerJS guarding HTTP error handling and i18n |
| Transport & build | SM2 / SM4-GCM / zero `eval` | Production bundle ships no `.map` or `eval`; non-root Nginx plus strict CSP |
| Themes & locales | Light & dark / ZH & EN | WCAG 2.1 AA contrast, custom SVG empty states and offline icons |

## Start it

You need Node.js 22.13+ and pnpm 11.11+. Start the backend on port `8080` first using [Getting started](/en/guide/getting-started).

```bash
git clone https://github.com/mugsun/mugsun-pc.git && cd mugsun-pc
pnpm install
pnpm dev
```

Your browser opens <http://localhost:3006>. Sign in as `admin` with the initial password configured on the backend to reach the workbench.

The dev server forwards `/api` to `http://localhost:8080` by default. To point elsewhere, change `VITE_API_PROXY_URL` in `.env.development`.

::: details Common startup blockers
- **Sign-in fails or blank screen**: run `curl http://localhost:8080/ping` to confirm the backend is reachable.
- **Port 3006 already in use**: update `VITE_PORT` in `.env` and update `MUGSUN_FRONT_URL` on the backend to match.
- **Just trying the platform**: skip Node.js and start the full stack with Docker Compose in [Getting started](/en/guide/getting-started).
:::

## What pages it has

| Menu | Pages |
| --- | --- |
| System settings | Users, roles, menus, departments and positions; dictionaries, parameters, regions, holidays and serial numbers; logs and monitoring |
| [Workflow](/en/boot/features/workflow) | [Flow designer](/en/pc/designer), graphical flow designer, approval center and todo workbench |
| [Low-code](/en/boot/codegen/) | Code generator, AI-assisted modeling, dynamic tables and form designer |
| [Tenant operations](/en/boot/tenant/) | Tenants, tenant packages and dedicated datasources |
| [Open platform](/en/boot/open-api) | API keys, OAuth2 clients, MCP access and call logs |
| [Tracking](/en/track/) (optional) | Overview, events, funnels and retention; paths, performance, error issues and session replay |
| [GIS](/en/pc/gis) (optional) | Map workspace, layers, spatial analysis, examples lab and basemap setup |
| [AI center](/en/pc/ai-center) (optional) | Models, knowledge bases, app orchestration, MCP toolbox, Data Q&A, quotas and billing |

The UI supports Chinese and English as well as light and dark themes. Permissions are delivered by the backend `/auth/info` endpoint. Below is the GIS map workspace.

![The map page under GIS](/readme/gis-map.png)

## Turn off optional modules {#turn-off-optional-modules}

The three build switches live in `.env` and default to `true`:

```ini
VITE_ENABLE_GIS = true
VITE_ENABLE_TRACK = true
VITE_ENABLE_AI = true
```

Set a flag to `false` and rebuild. Routes and plugins for that module are no longer registered, and you may remove its folder under `modules/`.

For the matching two-layer backend switches, see [Architecture: optional modules](/en/guide/architecture#two-layers-of-module-switches).

## Stack and code layout

The stack combines Vue 3, Vite 7, TypeScript, Element Plus, Tailwind CSS 4, Pinia, ECharts, OpenLayers, Cesium, Vue Flow, FormCreate, `sm-crypto` and DOMPurify.

| Directory | Contents |
| --- | --- |
| `src/` | Auth, SM2/SM4-GCM HTTP client, dynamic routing and system pages |
| `modules/gis/` | Optional: 2D/3D maps, layers and spatial analysis |
| `modules/track/` | Optional: tracking setup, funnels, retention, errors and replay |
| `modules/ai/` | Optional: models, knowledge bases, app orchestration, MCP and assistant |
| `e2e/` `e2e-ui/` `e2e-smoke/` | Playwright end-to-end suites, mocked UI checks and live smoke tests |
| `docker/` | Non-root Nginx templates, CSP startup validator and Compose files |

Generate API TypeScript definitions directly from a running backend's OpenAPI spec with `pnpm gen:api`, writing `src/types/api/openapi.d.ts`.

## Current limits

- Requires `mugsun-boot`; there is no standalone mock backend.
- No public demo host yet; spin up a local Docker instance via [Live demo](/en/demo).

## License

MIT licensed. Derived from [art-design-pro](https://github.com/Daymychen/art-design-pro) (MIT); keep the root `NOTICE` file when redistributing.

## Next steps

<div class="ms-cards">

- [Local development](/en/pc/development) Common scripts, quality gates, session storage and adding pages.
- [Designers](/en/pc/designer) How to use the flow designers and AI app orchestration canvas.
- [UI self-check](/en/pc/ui-check) Run local layout checks and live-backend smoke tests before commits.
- [Content Security Policy (CSP)](/en/pc/csp) Enable strict blocking mode and run the CSP E2E suite.

</div>
