---
title: AI-First Full-Stack Development Guide
description: Describe purchase order approval in one sentence and let AI start the local stack, build the feature, walk through approval and fix visual issues on desktop and mobile.
---

# AI-First Full-Stack Development Guide

## New here? Describe what you want to build {#prompt}

> Plan purchase order approvals so employees can submit orders, managers can approve or return them, and both can track progress on mobile and desktop. Only propose a plan. Do not edit files or run commands.

### Get started in three steps

1. **Install the skills.** With Node.js 22.15+ in your project, run `npx skills add mugsun/mugsun-skills` and reload your assistant.
2. **Review the plan.** Send the example above and check the roles, screens, permissions and acceptance steps.
3. **Approve implementation.** Once the scope is clear, reply “Implement the agreed plan. List the changes, actual test results and anything left unverified.”

## Delivery and manual reference

::: details AI Autonomous 6-Stage Loop

After approving the plan, you can request the full workflow.

> Start my local system and add purchase order approvals that look good and feel easy to use in the phone app and desktop admin console, then try the whole process as a real user, check both interfaces pixel by pixel and fix any issues before handing it over.

## AI Autonomous 6-Stage Loop {#autopilot}

Once you [install the skills and tools](#install), send the sentence above to your assistant. `mugsun-autopilot` chooses the tools, scripts and options.

1. **Intent**. Identify who submits and approves orders, where each person starts and what they can do with pending, approved and returned orders.
2. **Silent boot**. Inspect the workspace, follow the [startup plan](#boot) to start missing services and verify sign-in and navigation.
3. **Full-stack build**. Check contracts and permissions, [preview changes](#scaffold), implement approvals across the backend, admin console and app, then run [local checks](#checks).
4. **Real-user walkthrough**. [Walk through approval](#walkthrough) as the requester and approver, then refresh both clients to compare status and history.
5. **Pixel-level visual audit and native feel**. Follow `mugsun_ux_audit_playbook` to [inspect both clients](#verify), review every screenshot and test on a physical device.
6. **Self-heal loop**. Fix issues, rebuild, replay the failing steps and repeat the checks until the tested flows have no outstanding defects.

In stage 5, run `pnpm run verify:visual --interactive` in the PC checkout and `npm run verify:native` in the App checkout.

The startup and audit playbooks only return plans. The assistant runs the steps and reports outcomes, including any checks blocked by a missing account, device or project.

The technical details below let you review the results or reproduce the steps yourself.

:::

:::: details Install skills in one minute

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

The [skills repository](https://github.com/mugsun/mugsun-skills) provides 20 skills and 10 MCP tools. The second option previews changes, then merges the project's `.mcp.json` and `.claude/hooks.json`.

Keep the checkout and reload your client. If tools are missing, register this [stdio server](https://github.com/mugsun/mugsun-skills/blob/main/mcp/mugsun-mcp-server.mjs) with the workspace as its working directory.

```bash
node mugsun-skills/mcp/mugsun-mcp-server.mjs
```

The assistant reads the project's `mugsun-skills/AGENTS.md` and `mugsun-skills/llms.txt`, then checks available tools with `tools/list`.

Call `mugsun_inspect_workspace` followed by `mugsun_boot_playbook` with the same `workspaceRoot`.

If `ready` is `false`, address `blockers` before executing the plan. With skills alone, follow the manual startup and preview steps below.

::::

::: details Start the local stack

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

### Start the HBuilderX Web preview

For App H5, follow `mugsun_boot_playbook` and start the HBuilderX Web preview. If the CLI is unavailable, launch the Web preview from HBuilderX and use its actual URL.

In terminal C, place your existing `mugsun-app` project alongside the other checkouts. Import it into HBuilderX 5.38+ and add the [HBuilderX CLI](https://hx.dcloud.net.cn/cli/launch-web) to PATH.

```bash
cd mugsun-app
npm run doctor && cli launch web --project "$PWD" --browser Chrome
```

Open the URL printed in terminal C. The default `mock` verifies the UI only, so switch to `mugsun-boot` using the [adapter guide](/en/app/getting-started) for integration.

Point `bootBaseUrl` to `http://localhost:8080`, restart H5 and inspect the network requests. Without the App checkout you can verify PC only, leaving mobile unverified.

</div>

:::

::: details Preview the purchase order module

## Preview the purchase order module {#scaffold}

All full-stack MCP tool names start with `mugsun_`. This example previews the list and form only, so implement approval rules, state transitions and permissions separately.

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
Check migration numbers, permission prefixes, path conflicts and translations. List the changes in the preview.
```

After reviewing the preview, rerun the generator with `dryRun` set to `false` and add `"apply":true`.

Call `mugsun_check_file` for each changed file, passing its path in `filePath`.

For a PC-only task, use this command in the PC checkout and remove `--dry-run` after review. Generate each page only once.

```bash
pnpm run gen:module -- --name purchase-order --domain biz \
  --title 采购单 --en "Purchase orders" --layout crud --dry-run
```

:::

::: details Run local checks

## Run local checks {#checks}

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

Follow the [page development guide](/en/pc/development) to wire up menus and permissions, then rebuild and restart Boot. Prepare separate test accounts for the requester and approver.

Validate the role and current order status on the server. Test that requesters cannot approve their own orders and that repeated clicks create only one approval record.

:::

::: details Generate the mobile pages

## Generate the mobile pages {#app}

Register the [separate 21-tool server](/en/app/ai-factory) with `node tools/mcp-server.mjs` in the App root. The assistant calls the App tools in this order.

```text
Use the App server and follow these steps.
plan_feature {"description":"List, view and edit purchase orders","type":"module","name":"purchase-order"}
get_recipe {"id":"crud"}
get_ui_craft_spec {}
get_tokens {}
inspect_component {"name":"ms-page"}
scaffold_module {"subpkg":"orders","entity":"purchase-order","title":"采购单",
  "titleEn":"Purchase orders","auth":true,"dryRun":true}
Review routes and translations. After review, rerun with dryRun=false.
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

:::

::: details Walk through approval as each user

## Walk through approval as each user {#walkthrough}

Connect both clients to the same test backend with two accounts in one tenant. Use test orders for the following steps.

1. As the requester, create and submit `PO-01` in the app, then find exactly one pending order by that code as the approver on PC.
2. Return it with a reason. As the requester, reopen the details, check the reason, edit the title and resubmit.
3. As the approver, check the new title and approve on PC. Refresh both clients and verify matching status, complete history and a disabled or absent approval button.
4. Test empty lists, load failures and retries. Switch back to the requester and confirm approval actions are hidden.

:::

::: details Inspect PC and App pixel by pixel

## Inspect PC and App pixel by pixel {#verify}

Call `mugsun_ux_audit_playbook` separately with `target: "pc"` and `target: "app"`, passing each client's actual paths in `routes`.

### Inspect the admin console

Keep the PC dev server running and open another terminal in the PC checkout. Substitute the actual menu route without a hash or query.

```bash
pnpm exec playwright install chromium
pnpm run verify:visual --route /biz/purchase-order --dry-run
pnpm run verify:visual --interactive --route /biz/purchase-order --login \
  --out test-results/visual/biz-purchase-order
```

For protected routes, use `--login` and sign in with a test account. Give each route its own `--out` directory so screenshots and reports from one run cannot overwrite another route’s results.

Preview the eight combinations, then open the approval dialog in the interactive run. Check focus, buttons and error messages as described in the [interactive audit](/en/pc/development#visual).

Each language (`zh`, `en`) and theme (`light`, `dark`) combination runs at both 1440×900 and 390×844.

Inspect every PNG and `report.json` in the route’s output directory for wrong pages, blank views and horizontal overflow.

On older checkouts without this script, run the [UI self-check](/en/pc/ui-check) with `pnpm test:ui-check` and record any outstanding interactive checks.

### Inspect the mobile app

Keep H5 running and start the [mobile pixel audit](/en/app/ai-factory#native) in the App checkout.

```bash
npm run verify:native
```

Check Chinese and English in light and dark mode at 390×844 and 354×760. Inspect every screenshot for clipped text, button spacing and content hidden at the bottom.

Enter a return reason on a physical device and check that the keyboard leaves Submit visible, scrolling works and the back gesture behaves as expected. With H5 alone, mark device behavior as unverified.

### Fix and retest

Record the role, route, viewport and steps that reproduce each issue. Fix the issue, rebuild and rerun the audit and approval flow under the same conditions.

Deliver redacted screenshots, observed test results and a list of unverified checks. Keep fixing and retesting any defect you can still reproduce.

:::

## Next steps

<div class="ms-cards">

- [Your first CRUD](/en/boot/tutorial/first-crud) Review backend endpoints and permission codes.
- [App tool catalog](/en/app/ai-factory) Explore page generators and validation tools.

</div>
