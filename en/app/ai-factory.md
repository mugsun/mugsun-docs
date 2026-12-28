# AI factory & CLI scaffolds

`mugsun-app` ships a zero-dependency local MCP server, AI rules and skills, 3 code generators and static quality gates.

## Local MCP introspection server

Run `npm run mcp` (`node tools/mcp-server.mjs`). It currently registers **10** tools:

| Tool name | Purpose |
| --- | --- |
| `get_routes` | Returns `config/routes.ts` and `pages.json` routes, `RouteParamMap`, auth flags and TabBar |
| `get_components` | Scans `app-*`, `uni_modules/ms-ui` and `uni_modules/ms-kits` available components |
| `get_apis` | Scans `api/` modules and reports exported functions and supported adapters |
| `get_tokens` | Reads flat `ms-ui` CSS variables (`--ms-*`) and SCSS tokens (`$ms-*`) |
| `verify_vapor` | Runs Vapor Mode static redlines and `web-types.json` checks on one file or the whole repo |
| `check_page_contract` | Verifies dual route registration, `usePageLifecycle`, `inheritAttrs:false`, Vapor rules and i18n |
| `inspect_component` | Queries `ms-ui 2.1.0` `llms-index.json` and `web-types.json` for exact props, events and slots |
| `verify_component_usage` | Validates `<ms-*>` prop names, enum values and `#slot` usage in `.uvue` files |
| `scaffold_module` | Generates a CRUD slice (API + list/detail/form pages + routes and i18n), `dryRun=true` by default |
| `search_uniappx_docs` | Searches the official DCloud uni-app x docs index with local cache and offline fallback |

`search_uniappx_docs` indexes `https://doc.dcloud.net.cn/uni-app-x/llms.txt` (654 official docs).

## Built-in AI rules and skills

| Path | Purpose |
| --- | --- |
| `AGENTS.md` (`CLAUDE.md` symlink) | Repository rules, Vapor redlines and security boundaries |
| `llms.txt` | Concise project structure and entry-point index for AI tools |
| `.cursor/rules/mugsun-app-vapor.mdc` | Cursor Vapor Mode coding rules |
| `.hbuilderx/uni-agent/skills/` | 4 DCloud `uni-agent` skills |
| `uni_modules/ms-ui/{web-types.json,LLM.md,SKILL.md,llms.txt}` | `ms-ui 2.1.0` component metadata and doc indexes |

`.hbuilderx/uni-agent/skills/` contains `app-architecture`, `backend-adapter`, `ms-ui-guide` and `vapor-redlines`.

## 3 zero-dependency code generators

Do not hand-edit `pages.json` or `config/routes.ts`. Generate pages with the CLI so routes and bilingual keys stay aligned.

```bash
# 1. Add a compliant subpackage page (updates routes.ts, pages.json and i18n/index.ts)
npm run gen:page -- --subpkg demo --name report --title "Report" --auth --dry-run

# 2. Generate a full CRUD slice (api + list/detail/form pages + routes and i18n)
npm run gen:module -- --subpkg order --entity order --title "订单" --title-en "Order" --auth --dry-run

# 3. Generate pure-TS APIs from OpenAPI 3.0 (emits export type only, zero interface)
npm run gen:api -- --input scripts/fixtures/sample-openapi.json --out api/generated.ts
```

`gen:page` supports `--subpkg`, `--name`, `--title`, `--title-en`, `--auth` and `--dry-run`.

`gen:module` supports `--subpkg`, `--entity`, `--title`, `--title-en`, `--auth` and `--dry-run`.

`gen:api` supports `--input` (local JSON or URL) and `--out` (prints to stdout when omitted).

## Static gates and environment doctor

Run the doctor and full check suite before committing:

```bash
npm run doctor
npm run check:all
```

`npm run check:all` runs 7 static gates followed by `node --test tests/*.test.mjs` (8 test files):

| Command | What it checks |
| --- | --- |
| `npm run check:vapor` | Vapor TS rules, five-platform CSS guards and `web-types.json` prop validation |
| `npm run check:i18n` | Bilingual key alignment and zero hardcoded Chinese in templates |
| `npm run check:routes` | Consistency across `config/routes.ts` and `pages.json` |
| `npm run check:secrets` | Scans for leaked keys, certificates and sensitive config files |
| `npm run check:ui` | Offline SHA-256 verification of `uni_modules/.ms-ui-sync.json` |
| `npm run check:boot` | Compares adapter paths against local `mugsun-boot` controller source |
| `npm run check:release:template` | Structural release checks with `[TEMPLATE-TODO]` notices for placeholders |
| `npm test` | Runs Node native unit tests in `tests/*.test.mjs` |

Run `npm run check:release` and `npm run check:mp-budget` separately before store submission.

## Next steps

<div class="ms-cards">

- [Getting started & initialization](/en/app/getting-started) Clone the starter and run `doctor` and `check:all`.
- [Core & backend integration](/en/app/core-and-backend) Inspect the core hooks used by generated pages.
- [Production & store compliance](/en/app/production-compliance) Complete compliance and package-budget checks before release.

</div>
