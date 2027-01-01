# AI factory & CLI scaffolds

`mugsun-app` includes 7 skills, 4 code generators and static checks that work with the local MCP server.

## Local MCP server

Run `npm run mcp` to start `tools/mcp-server.mjs`. It registers 21 tools and 4 prompts.

The [full-stack MCP server](/en/guide/ai-workflow#autopilot) uses the `mugsun_` prefix, while the App tools below use their own names. Use the `polish_ui_ux` prompt for an Apple HIG review.

| Tool name | Purpose |
| --- | --- |
| `get_routes` | List routes, parameters, permissions and the tabs defined in `config/tabs.ts` |
| `get_components` | Scan `app-*` components and installed `ms-*` packages |
| `get_apis` | Scan `api/` modules and report exported functions and supported adapters |
| `get_tokens` | Read CSS variables and follow SCSS imports recursively (469 tokens without a filter) |
| `get_ui_craft_spec` | Review Apple HIG layouts, interaction states, dark mode and H5 checks |
| `verify_vapor` | Check one file or the whole repository against Vapor Mode rules and `web-types.json` |
| `check_page_contract` | Verify dual route registration, `usePageLifecycle`, `inheritAttrs:false`, Vapor rules and i18n |
| `inspect_component` | Look up component props, events and slots |
| `verify_component_usage` | Validate `<ms-*>` prop names, enum values and `#slot` usage in `.uvue` files |
| `scaffold_module` | Generate a CRUD module (API, list, detail and form pages, routes and translations) with `dryRun=true` by default |
| `plan_cleanup` | Preview cleanup changes and protected files |
| `list_addons` | List available add-ons and their installation status |
| `get_architecture` | Review the page structure, hooks and scaffolding conventions |
| `plan_feature` | Plan pages, add-ons and implementation steps for a feature |
| `get_recipe` | Look up implementation recipes for common use cases |
| `recommend_addons` | Recommend add-ons based on requirements and installed packages |
| `check_code_snippet` | Check a `.uvue` or `.ts` snippet in memory |
| `scaffold_tab` | Generate a tab page and update tabs, routes and translations |
| `scaffold_page` | Generate a subpackage page with routes and translations |
| `apply_brand` | Preview or apply changes to the app name, theme and icons |
| `check_release` | Check release settings, native manifests and platform icons |

## Built-in AI rules and skills

| Path | Purpose |
| --- | --- |
| `AGENTS.md` (`CLAUDE.md` symlink) | Repository rules, Vapor redlines and security boundaries |
| `llms.txt` | Concise project structure and entry-point index for AI tools |
| `.cursor/rules/mugsun-app-vapor.mdc` | Cursor Vapor Mode coding rules |
| `.agents/skills/` | Source directory for the 7 skills |
| `.hbuilderx/uni-agent/skills/` | Skill mirror for HBuilderX |
| `uni_modules/ms-ui/{web-types.json,LLM.md,SKILL.md,llms.txt}` | Component metadata and documentation indexes |

Run `npm run sync:skills` to update the mirror, then `npm run check:skills` to verify it.

Both commands manage only `mugsun-app-*` and preserve external skills. Resolve name collisions or symlinks in managed paths before syncing.

| Skill | Purpose |
| --- | --- |
| `mugsun-app-build` | Plan features and coordinate implementation |
| `mugsun-app-backend` | Integrate backend adapters and APIs |
| `mugsun-app-ms-ui` | Select components and add-ons |
| `mugsun-app-recipes` | Find recipes for common app features |
| `mugsun-app-ui-craft` | Review layout and interaction details |
| `mugsun-app-vapor-redlines` | Check Vapor Mode coding rules |
| `mugsun-app-ship` | Initialize the app and prepare for release |

## 4 zero-dependency code generators

Do not hand-edit `pages.json` or `config/routes.ts`. Generate pages with the CLI so routes and bilingual keys stay aligned.

```bash
# 1. Add a compliant subpackage page (updates routes.ts, pages.json and i18n/index.ts)
npm run gen:page -- --subpkg demo --name report --title "Report" --auth --dry-run

# 2. Generate a full CRUD slice (api + list/detail/form pages + routes and i18n)
npm run gen:module -- --subpkg order --entity order --title "订单" --title-en "Order" --auth --dry-run

# 3. Generate TypeScript APIs from OpenAPI 3.0 or Swagger 2.0 using export type
npm run gen:api -- --input scripts/fixtures/sample-openapi.json --out api/generated.ts

# 4. Preview a new tab page and its tab bar, route and translation changes
npm run gen:tab -- --name workspace --title "工作台" --title-en "Workspace" --icon apps --dry-run
```

Use `npm run gen:icons` separately to generate app icons.

`gen:page` supports `--subpkg`, `--name`, `--title`, `--title-en`, `--auth` and `--dry-run`.

`gen:module` supports `--subpkg`, `--entity`, `--title`, `--title-en`, `--auth` and `--dry-run`.

With the `mock` adapter, the generated list, detail and form share in-memory data. Test pagination, filtering, saving and cancellation locally.

`gen:api` supports `--input` (local JSON or URL) and `--out` (prints to stdout when omitted).

## Static gates and environment doctor

Run the doctor and full check suite before committing:

```bash
npm run doctor
npm run check:all
```

`npm run check:all` runs 9 static checks followed by `node --test tests/*.test.mjs` (30 test files).

| Command | What it checks |
| --- | --- |
| `npm run check:vapor` | Check TS, CSS, props, slots and `<ms-*>` tags, distinguishing unknown components from missing add-ons |
| `npm run check:i18n` | Bilingual key alignment and zero hardcoded Chinese in templates |
| `npm run check:routes` | Consistency across `config/routes.ts` and `pages.json` |
| `npm run check:secrets` | Scans for leaked keys, certificates and sensitive config files |
| `npm run check:ui` | Offline SHA-256 verification of `uni_modules/.ms-ui-sync.json` |
| `npm run check:doctor` | Runs `ms-ui-doctor` and blocks on critical health checks |
| `npm run check:boot` | Compares adapter paths against local `mugsun-boot` controller source |
| `npm run check:release:template` | Structural release checks with `[TEMPLATE-TODO]` notices for placeholders |
| `npm run check:skills` | Verify the skill mirror and references |
| `npm test` | Runs Node native unit tests in `tests/*.test.mjs` |

Run `npm run check:release` and `npm run check:mp-budget` separately before store submission.

## Audit mobile pixels and native behavior {#native}

After the static checks, start [App H5](/en/guide/ai-workflow#boot) and open the changed page with a test account. Keep H5 running.

In the [autonomous loop](/en/guide/ai-workflow#autopilot), `mugsun-autopilot` requests a plan from `mugsun_ux_audit_playbook` with `target: "app"` and the actual page paths in `routes`.

Run the pixel auditor in the `mugsun-app` root.

```bash
npm run verify:native
```

1. Check 390×844 and 354×760 in Chinese and English, switching between light and dark themes. Inspect each screenshot for clipped titles, uneven spacing and buttons obscured by the bottom bar.
2. Submit an order, open its details and try the empty, error and retry states. On a physical device, check touch targets, safe areas, scrolling, keyboard avoidance and the back gesture.
3. Record the route and viewport for each issue, fix it, rebuild and replay the same steps. If you only tested H5, report native device checks as outstanding.

## Next steps

<div class="ms-cards">

- [Getting started & initialization](/en/app/getting-started) Clone the starter and run `doctor` and `check:all`.
- [Core & backend integration](/en/app/core-and-backend) Inspect the core hooks used by generated pages.
- [Production & store compliance](/en/app/production-compliance) Complete compliance and package-budget checks before release.

</div>
