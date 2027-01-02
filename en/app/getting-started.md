# Getting started & initialization

The default `mock` adapter lets you run the app without a backend.

Open [Mugsun Start](https://start.mugsun.com), choose a full-stack or backend project and select **Include mobile app**. Download and unzip the project, then open `mobile/`. For a standalone app, choose `mobile-app`.

## Prerequisites

- Node.js 22.15 or newer (for gates, unit tests, scaffolds and the MCP server).
- HBuilderX 5.38 or newer (5.39+ recommended to compile and run Vapor Mode projects).

## Run self-checks

```bash
# Run from the mobile project root
npm run doctor
npm run check:all
```

`npm run check:all` has zero third-party npm dependencies, so `npm install` is not required.

It runs 9 static checks followed by the 30 test files matching `tests/*.test.mjs`.

Open the repository root in HBuilderX and run directly on Web, WeChat Mini Program, iOS or Android.

## Switch backend adapters

Copy `config/env.local.example.ts` to `config/env.local.ts` (already ignored by `.gitignore`).

You can also edit `adapter` and the matching base URL in `config/env.ts`:

- `mock`: Default mode with built-in offline fixtures and streaming mock AI replies.
- `rest`: Standard REST backend configured through `restBaseUrl`.
- `mugsun-boot`: Connects to `mugsun-boot` mobile endpoints via `bootBaseUrl`.

On WeChat Mini Program, `uni.getAccountInfoSync().miniProgram.envVersion` maps environments automatically.

`develop`, `trial` and `release` map to `dev`, `staging` and `prod`.

## Initialize a standalone project

When starting a new app from the template, run `npm run init:app` interactively or pass flags:

```bash
npm run init:app -- \
  --name "My App" \
  --slug my-app \
  --adapter mugsun-boot \
  --prod-url https://api.example.com \
  --appid __UNI__YOURID \
  --mp-appid wxYOURREALAPPID \
  --harmony-bundle com.yourcompany.yourapp \
  --company "Your Company Ltd." \
  --icp "ICP-XXXXXXXX-1A" \
  --email "support@example.com" \
  --clean-demo \
  --dry-run
```

| Flag | Effect |
| --- | --- |
| `--name` / `--slug` | Updates app display name and package slug (`manifest.json` and `package.json`) |
| `--adapter` | Selects backend adapter: `mock`, `rest` or `mugsun-boot` |
| `--prod-url` / `--staging-url` / `--dev-url` | Sets per-environment base URLs (`--base-url` also supported) |
| `--appid` / `--mp-appid` | Writes the uni-app AppID and WeChat Mini Program AppID |
| `--harmony-bundle` | Writes local `harmony-configs/AppScope/app.json5` bundle name |
| `--company` / `--icp` / `--email` | Updates operator, ICP filing and contact email in `config/compliance.ts` |
| `--clean-demo` | Removes template demo data and sample content |
| `--dry-run` | Previews affected files without writing to disk |

Updates are scoped to `PROD_CONFIG`, `STAGING_CONFIG` and `DEV_CONFIG` without overwriting local dev URLs.

## Sync UI library and verify integrity lock

Template pin `1.1.6` (`ms-ui`, `ms-kits` and `ms-webview` at `1.1.6`). Check `uni_modules/ms-ui/package.json` first. A generated archive may bundle an earlier release.

`uni_modules/.ms-ui-sync.json` tracks SHA-256 hashes for 392 files to prevent unintended edits.

```bash
# Check SHA-256 hashes offline (included in check:all)
npm run check:ui

# Preview changes without writing components or the lock file
npm run sync:ui -- --dry-run

# Write components and the lock file, then run npm run check:all
npm run sync:ui -- --verify
```

By default, the script prefers the sibling UI checkout and falls back to GitHub. Use the same source options for the preview and the sync.

Use `--source` for a local directory, `--ref main` to select the remote branch, and `--remote` for a custom remote repository.

`npm run check:ui` runs `node scripts/sync-ui.mjs --check --offline`.

## Multi-platform E2E regression

Regression scripts for Web and native Vapor targets live in `scripts/e2e/`:

```bash
# Web (Chrome) regression (start HBuilderX Web preview first)
node scripts/e2e/web-e2e.mjs --url http://localhost:5173 --out ./unpackage/e2e-web

# Check 12 pages on an Android device or iOS simulator with HBuilderX Vapor devtools
node scripts/e2e/native-vapor-e2e.mjs --platform android --serial <adbSerial> --port <devtoolsPort>
node scripts/e2e/native-vapor-e2e.mjs --platform ios --port <devtoolsPort>
```

## Next steps

<div class="ms-cards">

- [Core & backend integration](/en/app/core-and-backend) Explore common hooks, the offline queue and the `mugsun-boot` contract.
- [Production & store compliance](/en/app/production-compliance) Review compliance config, security helpers and release gates.
- [AI factory & CLI scaffolds](/en/app/ai-factory) Use the 21 MCP tools and the code generators.

</div>
