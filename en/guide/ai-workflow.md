---
title: AI-First Full-Stack Development Guide
description: Install skills, scaffold a purchase order in Boot and the admin console with MCP, and verify it in the H5 app.
---

# AI-First Full-Stack Development Guide

Build a purchase order with an AI assistant that previews the files before generating the API and pages.

## Install skills in one minute {#install}

Install Node.js 22.15+ and choose one option in an empty workspace. Use the second for tools and post-edit checks.

::: code-group

```bash [Skills only]
npx skills add mugsun/mugsun-skills
```

```bash [Skills + MCP + Hooks]
git clone https://github.com/mugsun/mugsun-skills.git
./mugsun-skills/scripts/install.sh --project "$PWD" --with-mcp --with-hooks --dry-run
./mugsun-skills/scripts/install.sh --project "$PWD" --with-mcp --with-hooks
```

:::

The [skills repository](https://github.com/mugsun/mugsun-skills) offers 19 skills. The second option previews changes, then merges the project's `.mcp.json` and `.claude/hooks.json`.

Keep the checkout and reload your client. If tools are missing, register this [stdio server](https://github.com/mugsun/mugsun-skills/blob/main/mcp/mugsun-mcp-server.mjs) with the workspace as its working directory.

```bash
node mugsun-skills/mcp/mugsun-mcp-server.mjs
```

Paste this into your assistant. With skills alone, use the PC preview command below.

```text
Read mugsun-skills/AGENTS.md and mugsun-skills/llms.txt if present for local rules and tools.
Call MCP tools/list. Replace W with the same absolute workspace path in both calls.
mugsun_inspect_workspace {"workspaceRoot":"W"}
mugsun_boot_playbook {"workspaceRoot":"W"}
The ninth tool only produces a plan. List blockers if ready is false, or use the manual steps below if it is absent.
Call mugsun_list_recipes with {} and confirm it returns crud-standard.
I need a purchase order list with code search and editable titles. Preview only and write no files.
List missing tools or repositories. Never print credentials.
```

## Start the local stack {#boot}

Install JDK 25 LTS, Docker Compose v2, Node.js 22.15+ and pnpm 11. Start each terminal in the same workspace.

<div class="ms-steps">

### Start the database and Boot

Clone the sources in terminal A. Skip any checkout you already have.

```bash
git clone https://github.com/mugsun/mugsun-boot.git
git clone https://github.com/mugsun/mugsun-pc.git
cd mugsun-boot
```

Before the first run, enter separate passwords in local Bash and keep them for reuse. Existing volumes need the original values, and agents can reuse a shell with these variables already set.

```bash
set +x
for key in MUGSUN_POSTGRES_SUPER_PASSWORD MUGSUN_DB_PASSWORD \
           MUGSUN_REDIS_PASSWORD MUGSUN_INIT_PASSWORD; do
  if [ -z "${!key:-}" ]; then
    read -rsp "$key: " "$key" </dev/tty
    printf '\n'
  fi
  export "$key"
done
```

Start PostgreSQL and Redis in that shell, then package and launch Boot. Keep it running and resolve any failure before moving on.

```bash
docker compose up -d --wait postgres redis &&
./mvnw -pl mugsun-boot-server -am package -DskipTests &&
java -jar mugsun-boot-server/target/mugsun-boot.jar --spring.profiles.active=dev
```

### Check the API and start the admin console

Run the readiness probe in terminal B. Check `listening` for PostgreSQL and Redis, then confirm `services.boot.healthy` is true.

```bash
cd mugsun-boot
if [ -f scripts/ai-stack-status.sh ]; then
  bash scripts/ai-stack-status.sh --json
else
  curl -fsS http://localhost:8080/ping
fi
```

The probe checks `/actuator/health` for Boot and only the ports for other services. On older checkouts, an application code of 200 from `/ping` confirms only that the endpoint is responding.

Exit code 0 means the report was generated. Until PC starts, `ready` stays `false`, so review `requiredEnv` and `nextCommands` for missing steps.

Continue in terminal B. The dev server proxies `/api` to local port 8080.

```bash
cd ../mugsun-pc
pnpm install --frozen-lockfile && pnpm dev
```

Once PC is running, repeat the probe from the Boot checkout and confirm `ready` is `true`. Verify H5 separately.

Open <http://localhost:3006> and sign in with your local admin account. Change the initial password if prompted.

![The admin console workbench after sign-in](/screenshots/pc-workbench.png)

### Run the H5 app

In terminal C, place your existing `mugsun-app` project alongside the other checkouts. Import it into HBuilderX 5.38+ and add the [HBuilderX CLI](https://hx.dcloud.net.cn/cli/launch-web) to PATH.

```bash
cd mugsun-app
npm run doctor && cli launch web --project "$PWD" --browser Chrome
```

Open the URL printed in terminal C. The default `mock` verifies the UI only, so switch to `mugsun-boot` using the [adapter guide](/en/app/getting-started) for integration.

Point `bootBaseUrl` to `http://localhost:8080`, restart H5 and inspect the network requests. If the app is unavailable, skip mobile steps and verify PC separately.

</div>

## Ask the assistant to preview purchase orders {#scaffold}

Give your assistant the following steps. Use absolute paths for tool arguments and look for the `mugsun_` prefix on all nine shared tools, including the boot playbook.

```text
Resolve W to the absolute workspace path and B, P, A to the Boot, PC and App checkout paths.
1. mugsun_inspect_workspace {"workspaceRoot":"W"}
2. mugsun_inspect_boot_contracts {"bootDir":"B"}
3. mugsun_inspect_pc_catalog {"pcDir":"P"}
4. If App is present, call mugsun_inspect_ui_component {"uiDir":"A","query":"ms-page"}
5. mugsun_list_recipes {} → mugsun_get_recipe {"id":"crud-standard"}
6. Call mugsun_scaffold_feature with these arguments.
{
  "name":"purchase-order","title":"采购单","enTitle":"Purchase orders",
  "recipe":"crud-standard","domain":"biz","targets":["boot","pc"],
  "bootDir":"B","pcDir":"P","dryRun":true
}
Check migration numbers, permission prefixes, path conflicts and translations. Report the diff and stop.
```

After reviewing the preview, rerun the generator with `dryRun` set to `false` and add `"apply":true`.

Call `mugsun_check_file` for each changed file, passing its path in `filePath`.

For a PC-only task, use this command in the PC checkout and remove `--dry-run` after review. Generate each page only once.

```bash
pnpm run gen:module -- --name purchase-order --domain biz \
  --title 采购单 --en "Purchase orders" --layout crud --dry-run
```

## Run Harness v3.0 checks {#checks}

A regex can find text but struggles to distinguish commented SQL from a real table definition. These checks inspect compiled code or abstract syntax trees (ASTs).

| Check | What it catches |
| --- | --- |
| ArchUnit | Finds controllers depending directly on mappers in Java bytecode |
| JSqlParser | Examines column widths, nullability and unique indexes in the SQL AST |
| ESLint | Checks dialog dismissal and action permissions in Vue templates and scripts |
| Stylelint | Flags literal hex colors and unscoped `:deep()` selectors in style rules |

Clients supporting Hooks check the edited file and warn by default. Run the strict check to get a failing exit code.

```bash
view=src/views/biz/purchase-order
node mugsun-skills/scripts/post-edit-guard.mjs --strict --file "mugsun-pc/$view/index.vue"
(cd mugsun-boot && ./mvnw -pl mugsun-boot-core -am test \
  -Dtest=ArchUnitArchitectureGuardTest,SqlAstMigrationGuardTest \
  -Dsurefire.failIfNoSpecifiedTests=false)
(cd mugsun-pc && pnpm run prepare:dts &&
  pnpm exec eslint --fix "$view" src/api/purchase-order.ts &&
  pnpm exec stylelint --fix "$view/**/*.vue" &&
  pnpm run typecheck)
```

Resolve remaining errors and confirm both test classes ran. Check the parent menu and IDs in the generated menu draft.

Wire up the menu and permissions using the [page guide](/en/pc/development), then rebuild and restart Boot. Test with an account allowed to list and save orders.

## Generate the mobile pages {#app}

Register the [separate 21-tool server](/en/app/ai-factory) with `node tools/mcp-server.mjs` in the App root. Send this prompt to your assistant.

```text
Use the App server and follow these steps.
plan_feature {"description":"List, view and edit purchase orders","type":"module","name":"purchase-order"}
get_recipe {"id":"crud"}
get_ui_craft_spec {}
get_tokens {}
inspect_component {"name":"ms-page"}
scaffold_module {"subpkg":"orders","entity":"purchase-order","title":"采购单",
  "titleEn":"Purchase orders","auth":true,"dryRun":true}
Review routes and translations. After approval, rerun with dryRun=false.
Match pagination and fields to GET /biz/purchase-order/page and POST /biz/purchase-order/submit.
Check mobile session access. If the app needs separate endpoints, implement and test server-side authorization first.
Use mugsun-app-ui-craft and the polish_ui_ux prompt, passing the generated list path as target.
Check touch targets, large text and dark contrast against Apple HIG. Use only theme variables from get_tokens.
Call check_page_contract for each page, setting path to its relative filename. Finish with npm run check:all.
```

`get_tokens` follows imports recursively. The unfiltered App result currently reports 469 SCSS tokens in `scssTokenTotal`.

You can also preview the same Apple HIG pages with `gen:module` in the App root. Choose either this CLI or `scaffold_module`.

```bash
npm run gen:module -- --subpkg orders --entity purchase-order \
  --title 采购单 --title-en "Purchase orders" --auth --dry-run
```

Remove `--dry-run` after review. With the `mock` adapter, the list, detail and form pages share in-memory data for offline filtering and save checks.

Run `npm run check:vapor` to validate `<ms-*>` tags. Check spelling for unknown components and use `list_addons` to identify missing extensions.

## Verify the UI and data {#verify}

Keep the PC dev server running and open another terminal in the PC checkout. Substitute the actual menu route without a hash or query.

```bash
pnpm exec playwright install chromium
pnpm run verify:visual --route /biz/purchase-order --dry-run
pnpm run verify:visual --route /biz/purchase-order --login
```

`scripts/ai-visual-verify.mjs` first previews eight cases. Sign in manually with a test account when the second verification command opens a browser.

Each language (`zh`, `en`) and theme (`light`, `dark`) combination runs at both 1440×900 and 390×844.

Review the PNGs and `report.json` under `test-results/visual/` for route changes, blank pages and horizontal overflow. Fix failures and rerun.

On older checkouts without this script, run the [UI self-check](/en/pc/ui-check) with `pnpm test:ui-check` and check the new route and 390px viewport manually.

1. Create `PO-01` in the admin console, search by code and confirm one row remains after a refresh.
2. Edit and save the title in H5, then refresh the admin console and confirm the updated title.
3. Switch languages and themes on a 390-pixel H5 viewport and a desktop, checking empty lists, failures and retries.
4. Ask the assistant for redacted screenshots, test results and a list of skipped steps.

## Next steps

<div class="ms-cards">

- [Your first CRUD](/en/boot/tutorial/first-crud) Review backend endpoints and permission codes.
- [App tool catalog](/en/app/ai-factory) Explore page generators and validation tools.

</div>
