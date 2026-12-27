# AI factory & CLI scaffolds

`mugsun-app` pairs a requirement planner, a local MCP server, 7 executable skills and zero-dependency scaffolds for developers and AI coding assistants.

## Plan a feature in one sentence

Run `npm run plan` before writing code to generate the matching recipe, directory layout, required addons, OS permissions and a 12-dimension checklist.

```bash
npm run plan -- "Build an equipment inspection module with photo upload, offline submit, QR scan and charts"
```

For brand-new app launches, the planner places `npm run brand` first and selects the exact hooks matching the prompt intent.

## Local architect MCP server

The repository root includes `.mcp.json` so MCP-compatible editors and agents can launch `npm run mcp` out of the box.

| Tool group | Representative tools | Purpose |
| --- | --- | --- |
| Architecture & planning | `plan_feature`, `get_recipe`, `recommend_addons`, `get_architecture` | Plan subpackages, recipes, 20 hooks, `app-*` blocks and on-demand addons |
| Component inspection | `get_components`, `inspect_component`, `list_addons`, `get_tokens` | Look up exact props, events and slots from `web-types.json` instead of guessing |
| Live code verification | `check_code_snippet`, `verify_vapor`, `verify_component_usage`, `check_page_contract` | Validate Vapor TS rules, CSS guards and page contracts before saving |
| Scaffolds & release | `scaffold_module`, `scaffold_tab`, `scaffold_page`, `apply_brand`, `plan_cleanup`, `check_release` | Preview and generate modules, tabs, pages, branding and release checks |

## Seven executable skills

The single source of truth lives in `mugsun-app/.agents/skills/`, covering architecture, recipes, components, visual craft, Vapor guards, backend wiring and shipping.

| Skill directory | Focus area |
| --- | --- |
| `mugsun-app-build` | End-to-end planning, branding, layout decisions and delivery loop |
| `mugsun-app-recipes` | Eight production recipes: ecommerce, dashboard, inspection, community, approval, messaging, AI chat, forms |
| `mugsun-app-ms-ui` | Exact usage of `ms-ui`, `ms-kits` and the 4 `app-*` blocks |
| `mugsun-app-ui-craft` | Typography, spacing, wide-screen layouts, dark mode and cross-platform polish |
| `mugsun-app-vapor-redlines` | Standard TS rules and five-platform Vapor CSS redlines |
| `mugsun-app-backend` | REST / `mugsun-boot` integration, OpenAPI generation, offline queue and realtime |
| `mugsun-app-ship` | Branding, icon generation, compliance checks and five-platform submission |

After editing skills, run sync and anti-hallucination verification to mirror `.hbuilderx/uni-agent/skills/` and confirm every referenced path exists:

```bash
npm run sync:skills
npm run check:skills
```

## Four CLI code generators

Never hand-edit routes in `pages.json` and `config/routes.ts`. Generate pages through the CLI so routes and bilingual i18n keys stay synchronized.

```bash
# 1. Add a main-package tab page (supports --position before-mine)
npm run gen:tab -- --name orders --title "订单" --title-en "Orders" --icon receipt

# 2. Add a compliant subpackage page
npm run gen:page -- --subpkg demo --name report --title "Report" --auth

# 3. Generate a full CRUD vertical slice (API + list + detail + form)
npm run gen:module -- --subpkg order --entity order --title "订单" --title-en "Order" --auth

# 4. Generate typed APIs and companion mocks from OpenAPI 3.0 or Swagger 2.0
npm run gen:api -- --input openapi.json --out api/order.ts --with-mock
```

Every generator supports `--dry-run`. Generated pages compose `app-hero-card`, `app-metric-strip`, `app-filter-bar`, `app-section-card`, `useDict` and `validator` automatically.

## Eight static gates and doctor

Run the full verification suite before committing to execute all 8 static gates and every native unit test:

```bash
npm run check:all
npm run doctor
```

| Gate command | What it checks |
| --- | --- |
| `check:vapor` | Vapor TS rules, 7 five-platform CSS guards and `web-types.json` prop validation |
| `check:i18n` | 100% ZH/EN key alignment and zero raw Chinese text in templates |
| `check:routes` | Consistency across `config/tabs.ts`, `config/routes.ts` and `pages.json` |
| `check:secrets` | Secret, certificate and sensitive config leak detection |
| `check:ui` | SHA-256 integrity verification of `uni_modules/ms-*` sync lock |
| `check:boot` | Contract drift check against `mugsun-boot` controllers |
| `check:skills` | 100% skill mirror sync and zero hallucinated repo paths |
| `check:release` | Icon specs, placeholder checks, compliance routes and release blockers |

## Next steps

<div class="ms-cards">

- [Getting started & branding](/en/app/getting-started) Clone the starter and scaffold your first module.
- [Core & backend integration](/en/app/core-and-backend) Inspect the core hooks used by generated pages.
- [Production & store compliance](/en/app/production-compliance) Complete five-platform review checks before shipping.

</div>
